import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import { AppDataGrid } from '../../components/common/AppDataGrid';
import type { AppDataGridColumn } from '../../components/common/AppDataGrid';
import type { Question } from '../../types';
import { ArrowLeft, Plus, Trash2, Loader2, Search, CheckCircle } from 'lucide-react';

const InstructorAssessmentDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<number[]>([]);

  const { data: assessment, isLoading: loadingAssessment } = useQuery({
    queryKey: ['assessment', id],
    queryFn: async () => {
      const response = await api.get(`/assessments/${id}`);
      return typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
    }
  });

  const { data: bankQuestions, isLoading: loadingBank } = useQuery({
    queryKey: ['questions', 'bank', assessment?.technology],
    queryFn: async () => {
      if (!assessment?.technology) return [];
      const response = await api.get<Question[]>(`/questions?technology=${assessment.technology}&page=0&size=100`);
      const data = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
      return data.content || data;
    },
    enabled: openAddDialog && !!assessment?.technology
  });

  const removeMutation = useMutation({
    mutationFn: async (questionId: number) => {
      const response = await api.delete(`/assessments/${id}/questions/${questionId}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessment', id] });
      enqueueSnackbar('Question removed', { variant: 'success' });
    },
    onError: () => enqueueSnackbar('Failed to remove question', { variant: 'error' })
  });

  const addMutation = useMutation({
    mutationFn: async (questionIds: number[]) => {
      const promises = questionIds.map(qId => api.post(`/assessments/${id}/questions/${qId}`));
      await Promise.all(promises);
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessment', id] });
      enqueueSnackbar('Questions added successfully', { variant: 'success' });
      setOpenAddDialog(false);
      setSelectedQuestionIds([]);
    },
    onError: () => enqueueSnackbar('Failed to add questions', { variant: 'error' })
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessment) return;
    
    const assignedQuestions = assessment.questions || [];
    if (assignedQuestions.length + selectedQuestionIds.length > assessment.totalQuestions) {
      enqueueSnackbar(`Cannot exceed total question limit (${assessment.totalQuestions}). Please remove questions first.`, { variant: 'warning' });
      return;
    }

    addMutation.mutate(selectedQuestionIds);
  };

  const columns: AppDataGridColumn[] = [
    { 
      field: 'questionText', 
      headerName: 'Question', 
      flex: 1, 
      minWidth: 300,
      renderCell: (params) => (
        <span className="font-medium text-slate-700 truncate max-w-full block">
          {params.value}
        </span>
      )
    },
    { 
      field: 'topic', 
      headerName: 'Topic', 
      width: 150,
      renderCell: (params) => (
        <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-md">
          {params.value}
        </span>
      )
    },
    { 
      field: 'difficulty', 
      headerName: 'Difficulty', 
      width: 120,
      renderCell: (params) => (
        <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
          params.value === 'HARD' ? 'bg-red-50 text-red-600' : 
          params.value === 'MODERATE' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
        }`}>
          {params.value}
        </span>
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      renderCell: (params) => (
        <button 
          onClick={() => removeMutation.mutate(params.row.id)}
          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Remove Question"
        >
          <Trash2 size={18} />
        </button>
      )
    }
  ];

  if (loadingAssessment) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>;
  if (!assessment) return <div className="p-6 text-center text-red-600 font-bold">Assessment not found.</div>;

  const assignedQuestions = assessment?.questions || [];
  const availableBankQuestions = bankQuestions?.filter((bq: Question) => !assignedQuestions.some((aq: Question) => aq.id === bq.id)) || [];

  const currentCount = assignedQuestions.length;
  const maxCount = assessment.totalQuestions;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <button 
        onClick={() => navigate('/instructor/dashboard')}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold mb-4 transition-colors w-max"
      >
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">{assessment?.name || 'Assessment Details'}</h1>
          <div className="flex items-center gap-4">
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full border border-indigo-100">
              Tech: {assessment.technology || 'Mixed'}
            </span>
            <span className={`text-sm font-bold ${currentCount < maxCount ? 'text-amber-600' : 'text-emerald-600'}`}>
              Questions: {currentCount} / {maxCount}
            </span>
          </div>
        </div>
        <button 
          onClick={() => setOpenAddDialog(true)}
          disabled={currentCount >= maxCount}
          className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={20} /> Add Questions
        </button>
      </div>

      <AppDataGrid rows={assignedQuestions} columns={columns} height={600} />

      {openAddDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full my-8">
            <form onSubmit={handleAddSubmit}>
              <div className="p-6 md:p-8 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900">Add Questions from Bank</h2>
                <p className="text-sm font-medium text-slate-500 mt-1">Select questions to add. You can add up to {maxCount - currentCount} more questions to reach the limit.</p>
              </div>
              <div className="p-6 md:p-8 bg-slate-50/50">
                {loadingBank ? (
                  <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary-600" size={32} /></div>
                ) : (
                  <div className="max-h-[400px] overflow-y-auto space-y-3 pr-2">
                    {availableBankQuestions.length === 0 ? (
                      <p className="p-4 text-center text-slate-500 font-medium">No more eligible questions found in the bank.</p>
                    ) : (
                      availableBankQuestions.map((q: Question) => {
                        const isSelected = selectedQuestionIds.includes(q.id);
                        return (
                          <div 
                            key={q.id}
                            onClick={() => {
                              if (isSelected) {
                                setSelectedQuestionIds(prev => prev.filter(id => id !== q.id));
                              } else {
                                if (selectedQuestionIds.length + currentCount >= maxCount) {
                                  enqueueSnackbar(`You can only add ${maxCount - currentCount} more questions.`, { variant: 'warning' });
                                } else {
                                  setSelectedQuestionIds(prev => [...prev, q.id]);
                                }
                              }
                            }}
                            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex gap-4 ${
                              isSelected ? 'border-primary-500 bg-primary-50' : 'border-slate-200 bg-white hover:border-primary-300'
                            }`}
                          >
                            <div className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                              isSelected ? 'bg-primary-600 border-primary-600' : 'border-slate-300'
                            }`}>
                              {isSelected && <CheckCircle size={14} className="text-white" />}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 mb-2">{q.questionText}</p>
                              <div className="flex gap-2">
                                <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded uppercase tracking-wider">
                                  {q.topic}
                                </span>
                                <span className={`px-2.5 py-1 text-[10px] font-bold rounded uppercase tracking-wider ${
                                  q.difficulty === 'HARD' ? 'bg-red-50 text-red-600' : 
                                  q.difficulty === 'MODERATE' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                                }`}>
                                  {q.difficulty}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
              <div className="p-6 bg-white rounded-b-3xl border-t border-slate-100 flex items-center justify-between">
                <p className={`font-bold ${selectedQuestionIds.length + currentCount > maxCount ? 'text-red-600' : 'text-slate-700'}`}>
                  Selected: {selectedQuestionIds.length} <span className="text-slate-400 font-medium">(Total will be {selectedQuestionIds.length + currentCount}/{maxCount})</span>
                </p>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setOpenAddDialog(false)} className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                  <button 
                    type="submit" 
                    disabled={addMutation.isPending || selectedQuestionIds.length === 0 || selectedQuestionIds.length + currentCount > maxCount} 
                    className="btn-primary flex justify-center items-center gap-2 min-w-[140px]"
                  >
                    {addMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Add Selected'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorAssessmentDetails;
