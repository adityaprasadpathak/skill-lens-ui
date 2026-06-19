import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import { AppDataGrid } from '../../components/common/AppDataGrid';
import type { AppDataGridColumn } from '../../components/common/AppDataGrid';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, Settings, Trash2, Loader2, AlertCircle } from 'lucide-react';

const TECHNOLOGIES = ['Java', 'Python', 'Go', 'Rust', 'C', 'C++', 'JavaScript', 'TypeScript', 'React', 'Spring Boot', 'SQL'];
const DIFFICULTIES = ['EASY', 'MODERATE', 'HARD'];

const InstructorAssessments = () => {
  const { user } = useAuthStore();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const instructorId = user?.id || 1;

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    durationMinutes: 60,
    totalQuestions: 20,
    passingScore: 60,
    technology: '',
    topics: [] as string[],
    difficulty: [] as string[]
  });

  const { data: assessments, isLoading, error } = useQuery({
    queryKey: ['assessments', 'instructor', instructorId],
    queryFn: async () => {
      const url = user?.role === 'SUPER_ADMIN' ? '/assessments?page=0&size=200' : '/assessments/my';
      const response = await api.get(url);
      const data = response.data;
      const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
      return parsedData.content || parsedData;
    }
  });

  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      const response = await api.post('/assessments', { ...payload, createdBy: instructorId });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments', 'instructor', instructorId] });
      enqueueSnackbar('Assessment created with questions!', { variant: 'success' });
      setOpenAddDialog(false);
      setFormData({ name: '', durationMinutes: 60, totalQuestions: 20, passingScore: 60, technology: '', topics: [], difficulty: [] });
    },
    onError: () => enqueueSnackbar('Failed to create assessment', { variant: 'error' })
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/assessments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments', 'instructor', instructorId] });
      enqueueSnackbar('Assessment deleted successfully!', { variant: 'success' });
      setOpenDeleteDialog(false);
      setAssessmentToDelete(null);
    },
    onError: () => {
      enqueueSnackbar('Failed to delete assessment. It may have existing attempts.', { variant: 'error' });
      setOpenDeleteDialog(false);
      setAssessmentToDelete(null);
    }
  });

  const handleDifficultyToggle = (diff: string) => {
    setFormData(prev => ({
      ...prev,
      difficulty: prev.difficulty.includes(diff) 
        ? prev.difficulty.filter(d => d !== diff) 
        : [...prev.difficulty, diff]
    }));
  };

  const columns: AppDataGridColumn[] = [
    { 
      field: 'name', 
      headerName: 'Assessment Name', 
      flex: 1, 
      minWidth: 200,
      renderCell: (params) => (
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => navigate(`/instructor/assessments/${params.row.id}`)}
        >
          <div className="p-2 bg-slate-100 text-slate-500 rounded-lg group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
            <FileText size={18} />
          </div>
          <span className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
            {params.row?.name || 'Generated Assessment'}
          </span>
        </div>
      )
    },
    { 
      field: 'technology', 
      headerName: 'Technology', 
      width: 150,
      renderCell: (params) => (
        <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-bold rounded-full">
          {params.value}
        </span>
      )
    },
    { field: 'totalQuestions', headerName: 'Questions', width: 120 },
    { field: 'durationMinutes', headerName: 'Duration (m)', width: 120 },
    { 
      field: 'actions', 
      headerName: 'Actions', 
      width: 200,
      renderCell: (params) => (
        <div className="flex gap-2">
          <button 
            onClick={() => navigate(`/instructor/assessments/${params.row.id}`)}
            className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-slate-200 text-slate-600 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 font-bold text-xs rounded-lg transition-colors"
          >
            <Settings size={14} /> Manage
          </button>
          {user?.role === 'SUPER_ADMIN' && (
            <button 
              onClick={() => { setAssessmentToDelete(params.row.id); setOpenDeleteDialog(true); }}
              className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-slate-200 text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700 font-bold text-xs rounded-lg transition-colors"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      )
    }
  ];

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>;
  if (error) return <div className="p-6 bg-red-50 text-red-600 font-bold rounded-xl flex items-center gap-3"><AlertCircle /> Error loading your assessments.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">My Assessments</h1>
          <p className="text-slate-500 font-medium">Manage your created assessments and curate questions.</p>
        </div>
        <button 
          onClick={() => setOpenAddDialog(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Create Assessment
        </button>
      </div>

      <AppDataGrid rows={assessments || []} columns={columns} height={600} />

      {openAddDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full my-8">
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(formData); }}>
              <div className="p-6 md:p-8 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900">Create New Assessment</h2>
                <p className="text-sm font-medium text-slate-500 mt-1">Enter a name and choose criteria to auto-populate the assessment.</p>
              </div>
              
              <div className="p-6 md:p-8 space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Assessment Name</label>
                  <input required className="input-field py-3" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Mid-term evaluation" />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Technology (Mandatory)</label>
                  <select required className="input-field py-3 bg-white" value={formData.technology} onChange={(e) => setFormData({...formData, technology: e.target.value})}>
                    <option value="" disabled>Select Tech</option>
                    {TECHNOLOGIES.map(tech => <option key={tech} value={tech}>{tech}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Topics (Optional - comma separated)</label>
                  <input className="input-field py-3" value={formData.topics.join(', ')} onChange={(e) => setFormData({...formData, topics: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} placeholder="e.g. Streams, Concurrency" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Difficulty Mix (Optional)</label>
                  <div className="flex gap-2">
                    {DIFFICULTIES.map((diff) => {
                      const isSelected = formData.difficulty.includes(diff);
                      return (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => handleDifficultyToggle(diff)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                            isSelected 
                              ? 'bg-primary-50 border-primary-500 text-primary-700' 
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {diff}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Total Questions</label>
                    <input required type="number" min="1" className="input-field py-3" value={formData.totalQuestions} onChange={(e) => setFormData({...formData, totalQuestions: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Duration (min)</label>
                    <input required type="number" min="1" className="input-field py-3" value={formData.durationMinutes} onChange={(e) => setFormData({...formData, durationMinutes: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Passing Score (%)</label>
                    <input required type="number" min="1" max="100" className="input-field py-3" value={formData.passingScore} onChange={(e) => setFormData({...formData, passingScore: Number(e.target.value)})} />
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 rounded-b-3xl border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setOpenAddDialog(false)} className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={createMutation.isPending || !formData.technology} className="btn-primary flex items-center justify-center min-w-[160px]">
                  {createMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Generate & Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {openDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                <Trash2 size={20} />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Confirm Deletion</h2>
            </div>
            <div className="p-6">
              <p className="text-slate-600 font-medium">Are you sure you want to permanently delete this assessment? This action cannot be undone.</p>
            </div>
            <div className="p-6 bg-slate-50 flex justify-end gap-3 border-t border-slate-100">
              <button onClick={() => setOpenDeleteDialog(false)} className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
              <button 
                onClick={() => assessmentToDelete && deleteMutation.mutate(assessmentToDelete)}
                disabled={deleteMutation.isPending}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
              >
                {deleteMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorAssessments;
