import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import type { User } from '../../types';
import { Plus, FileText, Send, Sparkles, Loader2, AlertTriangle, UserPlus, CheckCircle } from 'lucide-react';

export interface Assessment {
  id: number;
  name: string;
  durationMinutes: number;
  totalQuestions: number;
  passingScore: number;
  negativeMarking: boolean;
  technology: string;
  topics?: string[];
  difficulty?: string[];
  questionIds?: number[];
}

const TECHNOLOGIES = ['Java', 'Python', 'Go', 'Rust', 'C', 'C++', 'JavaScript', 'TypeScript', 'React', 'Spring Boot', 'SQL', 'Docker', 'Kubernetes'];

const AssessmentManagement = () => {
  const { user } = useAuthStore();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const orgId = user?.organization?.id || 1;

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openInviteDialog, setOpenInviteDialog] = useState(false);
  const [viewingAssessment, setViewingAssessment] = useState<Assessment | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    name: '', durationMinutes: 60, totalQuestions: 30, passingScore: 60, negativeMarking: false, technology: '', topics: [] as string[], difficulty: [] as string[], organizationId: orgId
  });

  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);

  const { data: assessments, isLoading: loadingAssessments } = useQuery({
    queryKey: ['assessments', orgId],
    queryFn: async () => {
      try {
        const response = await api.get(`/assessments/org/${orgId}`);
        return Array.isArray(response.data) ? response.data : (response.data.content || []);
      } catch (err) {
        return [];
      }
    }
  });

  const { data: students, isLoading: loadingStudents } = useQuery({
    queryKey: ['users', orgId],
    queryFn: async () => {
      try {
        const response = await api.get<User[]>(`/users/org/${orgId}`);
        return response.data.filter(u => u.role === 'STUDENT');
      } catch (err) {
        return [];
      }
    }
  });

  const currentQuestionId = viewingAssessment?.questionIds?.[currentQuestionIndex];
  
  const { data: currentQuestion, isLoading: loadingQuestion } = useQuery({
    queryKey: ['question', currentQuestionId],
    queryFn: async () => {
      if (!currentQuestionId) return null;
      const response = await api.get(`/questions/${currentQuestionId}`);
      return response.data;
    },
    enabled: !!currentQuestionId
  });

  const createMutation = useMutation({
    mutationFn: async (newAssessment: any) => {
      const response = await api.post<Assessment>('/assessments', newAssessment);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments', orgId] });
      enqueueSnackbar('Assessment blueprint created successfully!', { variant: 'success' });
      setOpenAddDialog(false);
      setFormData({ name: '', durationMinutes: 60, totalQuestions: 30, passingScore: 60, negativeMarking: false, technology: '', topics: [], difficulty: [], organizationId: orgId });
    },
    onError: () => enqueueSnackbar('Failed to create assessment', { variant: 'error' })
  });

  const inviteMutation = useMutation({
    mutationFn: async ({ assessmentId, studentIds }: { assessmentId: number, studentIds: number[] }) => {
      const response = await api.post(`/assessments/${assessmentId}/invite`, { studentIds });
      return response.data;
    },
    onSuccess: () => {
      enqueueSnackbar('Invites dispatched to students!', { variant: 'success' });
      setOpenInviteDialog(false);
      setSelectedStudentIds([]);
    },
    onError: () => enqueueSnackbar('Failed to invite students', { variant: 'error' })
  });

  const handleDifficultyToggle = (diff: string) => {
    setFormData(prev => ({
      ...prev,
      difficulty: prev.difficulty.includes(diff) 
        ? prev.difficulty.filter(d => d !== diff)
        : [...prev.difficulty, diff]
    }));
  };

  const handleStudentSelect = (studentId: number) => {
    setSelectedStudentIds(prev => 
      prev.includes(studentId) ? prev.filter(id => id !== studentId) : [...prev, studentId]
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Assessment Library</h1>
          <p className="text-slate-500 font-medium">Design technical evaluations and dispatch invitations.</p>
        </div>
        <button 
          onClick={() => setOpenAddDialog(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Create Assessment
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loadingAssessments ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Assessment Name</th>
                  <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Technology</th>
                  <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Duration</th>
                  <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Threshold</th>
                  <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Dispatch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!assessments || assessments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center">
                      <FileText size={48} className="mx-auto text-slate-300 mb-4" />
                      <p className="font-bold text-slate-900 mb-1">No assessments configured</p>
                      <p className="text-sm font-medium text-slate-500">Start by designing an assessment blueprint.</p>
                    </td>
                  </tr>
                ) : (
                  assessments.map((assessment: Assessment) => (
                    <tr key={assessment.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center">
                            <FileText size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{assessment.name}</p>
                            <p className="text-xs font-medium text-slate-500">{assessment.totalQuestions} Questions</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1.5">
                          {assessment.technology ? (
                            <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-md">
                              {assessment.technology}
                            </span>
                          ) : (
                            <span className="text-sm font-medium text-slate-400">Global</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-bold text-slate-700">{assessment.durationMinutes} min</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`font-bold ${assessment.passingScore >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {assessment.passingScore}%
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => {
                              setViewingAssessment(assessment);
                              setCurrentQuestionIndex(0);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border-2 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold rounded-xl transition-all text-xs"
                          >
                            <FileText size={16} /> View
                          </button>
                          <button 
                            onClick={() => {
                              setSelectedAssessmentId(assessment.id);
                              setSelectedStudentIds([]);
                              setOpenInviteDialog(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border-2 border-slate-200 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 text-slate-700 font-bold rounded-xl transition-all text-xs"
                          >
                            <Send size={16} /> Invite
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Assessment Dialog */}
      {openAddDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full my-8">
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(formData); }}>
              <div className="p-6 md:p-8 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-50 text-primary-600 rounded-xl">
                    <Sparkles size={24} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Design Assessment</h2>
                </div>
              </div>
              <div className="p-6 md:p-8 space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Blueprint Name</label>
                  <input required className="input-field py-3" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Senior Frontend Evaluation" />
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
                    {['EASY', 'MODERATE', 'HARD'].map((diff) => {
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
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Duration (min)</label>
                    <input required type="number" min="1" className="input-field py-3" value={formData.durationMinutes} onChange={(e) => setFormData({...formData, durationMinutes: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Total Questions</label>
                    <input required type="number" min="1" className="input-field py-3" value={formData.totalQuestions} onChange={(e) => setFormData({...formData, totalQuestions: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Passing Score (%)</label>
                    <input required type="number" min="1" max="100" className="input-field py-3" value={formData.passingScore} onChange={(e) => setFormData({...formData, passingScore: Number(e.target.value)})} />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
                  <input 
                    type="checkbox" 
                    id="negativeMarking" 
                    className="mt-1 w-5 h-5 text-primary-600 rounded border-slate-300 focus:ring-primary-500"
                    checked={formData.negativeMarking}
                    onChange={(e) => setFormData({...formData, negativeMarking: e.target.checked})}
                  />
                  <div>
                    <label htmlFor="negativeMarking" className="font-bold text-slate-900 cursor-pointer block mb-1">Enable Negative Marking Strategy</label>
                    <p className="text-xs font-medium text-slate-500">Penalizes random guessing by deducting 25% of marks for incorrect answers.</p>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 rounded-b-3xl border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setOpenAddDialog(false)} className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={createMutation.isPending || !formData.technology} className="btn-primary flex justify-center items-center gap-2 min-w-[180px]">
                  {createMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Finalize Blueprint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invite Students Dialog */}
      {openInviteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full">
            <form onSubmit={(e) => { e.preventDefault(); inviteMutation.mutate({ assessmentId: selectedAssessmentId!, studentIds: selectedStudentIds }); }}>
              <div className="p-6 md:p-8 border-b border-slate-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                    <Send size={24} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Dispatch Invitations</h2>
                </div>
                <p className="text-sm font-medium text-slate-500 ml-12">
                  Select target students. They will receive an email and a dashboard notification.
                </p>
              </div>
              <div className="p-6 md:p-8">
                {loadingStudents ? (
                  <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary-600" size={32} /></div>
                ) : students?.length === 0 ? (
                  <div className="p-4 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl flex items-center gap-3">
                    <AlertTriangle size={20} />
                    <span className="font-bold text-sm">No students enrolled in your organization yet.</span>
                  </div>
                ) : (
                  <div className="max-h-64 overflow-y-auto pr-2 space-y-2">
                    {students?.map((student) => {
                      const isSelected = selectedStudentIds.includes(student.id);
                      return (
                        <div 
                          key={student.id}
                          onClick={() => handleStudentSelect(student.id)}
                          className={`flex items-center p-3 rounded-xl border-2 cursor-pointer transition-all ${
                            isSelected ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-300'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded border mr-3 flex items-center justify-center ${
                            isSelected ? 'bg-indigo-500 border-indigo-500' : 'border-slate-300'
                          }`}>
                            {isSelected && <CheckCircle size={14} className="text-white" />}
                          </div>
                          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm mr-3">
                            {student.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{student.name}</p>
                            <p className="text-xs font-medium text-slate-500">{student.email}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="p-6 bg-slate-50 rounded-b-3xl border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setOpenInviteDialog(false)} className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={inviteMutation.isPending || selectedStudentIds.length === 0} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 min-w-[120px]">
                  {inviteMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Dispatch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* View Questions Dialog */}
      {viewingAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full my-8">
            <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Assessment Questions</h2>
                <p className="text-sm font-medium text-slate-500 mt-1">{viewingAssessment.name}</p>
              </div>
              <div className="text-sm font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                {currentQuestionIndex + 1} / {viewingAssessment.questionIds?.length || 0}
              </div>
            </div>
            
            <div className="p-6 md:p-8 min-h-[400px]">
              {!viewingAssessment.questionIds || viewingAssessment.questionIds.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <AlertTriangle size={48} className="text-amber-400 mb-4" />
                  <p className="text-lg font-bold text-slate-900 mb-2">No Questions Found</p>
                  <p className="text-slate-500 font-medium">This assessment doesn't have any questions associated with it.</p>
                </div>
              ) : loadingQuestion ? (
                <div className="flex justify-center items-center h-full py-16"><Loader2 className="animate-spin text-primary-600" size={48} /></div>
              ) : currentQuestion ? (
                <div className="animate-in fade-in duration-300">
                  <div className="flex gap-2 mb-4">
                    <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-bold rounded-full">{currentQuestion.technology}</span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full">{currentQuestion.topic}</span>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      currentQuestion.difficulty === 'EASY' ? 'bg-emerald-50 text-emerald-700' : 
                      currentQuestion.difficulty === 'HARD' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {currentQuestion.difficulty}
                    </span>
                  </div>
                  <p className="font-bold text-lg text-slate-900 mb-6 leading-relaxed">{currentQuestion.questionText}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentQuestion.options?.map((opt: string, i: number) => (
                      <div key={i} className={`p-4 rounded-xl border-2 flex items-center justify-between ${
                        opt === currentQuestion.correctAnswer ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-100 bg-white'
                      }`}>
                        <span className={`font-medium ${opt === currentQuestion.correctAnswer ? 'text-emerald-900 font-bold' : 'text-slate-600'}`}>
                          {String.fromCharCode(65 + i)}. {opt}
                        </span>
                        {opt === currentQuestion.correctAnswer && <CheckCircle className="text-emerald-500" size={20} />}
                      </div>
                    ))}
                  </div>
                  {currentQuestion.explanation && (
                    <div className="mt-6 pt-6 border-t border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Explanation</p>
                      <p className="text-sm font-medium text-slate-700">{currentQuestion.explanation}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-red-500 py-16">
                  <AlertTriangle size={48} className="mb-4 mx-auto" />
                  <p className="font-bold">Failed to load question details.</p>
                </div>
              )}
            </div>
            
            <div className="p-6 bg-slate-50 rounded-b-3xl border-t border-slate-100 flex justify-between items-center">
              <button 
                onClick={() => setViewingAssessment(null)} 
                className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Close
              </button>
              
              {viewingAssessment.questionIds && viewingAssessment.questionIds.length > 0 && (
                <div className="flex gap-3">
                  <button 
                    onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                    disabled={currentQuestionIndex === 0}
                    className="px-6 py-2.5 font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-50 rounded-xl transition-colors"
                  >
                    Previous
                  </button>
                  <button 
                    onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                    disabled={currentQuestionIndex === viewingAssessment.questionIds!.length - 1}
                    className="px-6 py-2.5 font-bold text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 rounded-xl transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentManagement;
