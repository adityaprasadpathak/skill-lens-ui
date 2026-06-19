import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import type { Question } from '../../types';
import { Sparkles, Plus, ChevronDown, ChevronUp, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';

const technologies = ['Java', 'Python', 'Go', 'Rust', 'C', 'C++', 'JavaScript', 'TypeScript', 'Spring Boot', 'React', 'SQL'];

const QuestionRow = ({ row, onApprove }: { row: Question, onApprove: (q: Question) => void }) => {
  const [open, setOpen] = useState(false);

  return (
    <React.Fragment>
      <tr className="hover:bg-slate-50 transition-colors border-b border-slate-100 group">
        <td className="py-3 px-4">
          <button onClick={() => setOpen(!open)} className="p-1 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
            {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </td>
        <td className="py-3 px-4 font-bold text-slate-700">#{row.id}</td>
        <td className="py-3 px-4">
          <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-bold rounded-full">{row.technology}</span>
        </td>
        <td className="py-3 px-4 text-sm font-medium text-slate-600">{row.topic}</td>
        <td className="py-3 px-4">
          <span className={`px-3 py-1 text-xs font-bold rounded-full ${
            row.difficulty === 'EASY' ? 'bg-emerald-50 text-emerald-700' : 
            row.difficulty === 'HARD' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
          }`}>
            {row.difficulty}
          </span>
        </td>
        <td className="py-3 px-4">
          {row.approved ? (
            <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg w-max text-xs font-bold">
              <CheckCircle size={14} /> Approved
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2 py-1 rounded-lg w-max text-xs font-bold">
                <AlertTriangle size={14} /> Pending
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); onApprove(row); }}
                className="p-1 text-emerald-600 hover:bg-emerald-100 rounded-md transition-colors"
                title="Approve Question"
              >
                <CheckCircle size={16} />
              </button>
            </div>
          )}
        </td>
      </tr>
      {open && (
        <tr className="bg-slate-50/50">
          <td colSpan={6} className="p-6 border-b border-slate-200">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <p className="font-bold text-lg text-slate-900 mb-6 leading-relaxed">{row.questionText}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {row.options?.map((opt, i) => (
                  <div key={i} className={`p-4 rounded-xl border-2 flex items-center justify-between ${
                    opt === row.correctAnswer ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-100 bg-white'
                  }`}>
                    <span className={`font-medium ${opt === row.correctAnswer ? 'text-emerald-900 font-bold' : 'text-slate-600'}`}>
                      {String.fromCharCode(65 + i)}. {opt}
                    </span>
                    {opt === row.correctAnswer && <CheckCircle className="text-emerald-500" size={20} />}
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Explanation</p>
                <p className="text-sm font-medium text-slate-700">{row.explanation || 'No explanation provided.'}</p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </React.Fragment>
  );
};

const QuestionBank = () => {
  const { user } = useAuthStore();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const orgId = user?.organization?.id || 1;

  const [tech, setTech] = useState('');
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(5);
  const [openManualAdd, setOpenManualAdd] = useState(false);

  const [manualForm, setManualForm] = useState({
    technology: '', topic: '', difficulty: 'MEDIUM', questionText: '', 
    options: ['', '', '', ''], correctAnswer: '', explanation: ''
  });
  
  const [activeTab, setActiveTab] = useState<'approved' | 'pending'>('approved');

  const [filterTech, setFilterTech] = useState('');
  const [filterTopic, setFilterTopic] = useState('');
  const [filterCreatedBy, setFilterCreatedBy] = useState('');

  const { data: users } = useQuery({
    queryKey: ['users', orgId],
    queryFn: async () => {
      try {
        const response = await api.get(`/users/org/${orgId}`);
        return Array.isArray(response.data) ? response.data : [];
      } catch (e) {
        return [];
      }
    }
  });

  const { data: questions, isLoading } = useQuery({
    queryKey: ['questions', orgId, filterTech, filterTopic, filterCreatedBy, activeTab],
    queryFn: async () => {
      try {
        const payload: any = { 
          orgId, 
          limit: 100, 
          offset: 0,
          approved: activeTab === 'approved'
        };
        if (filterTech) payload.technology = filterTech;
        if (filterTopic) payload.topic = filterTopic;
        if (filterCreatedBy) payload.createdBy = Number(filterCreatedBy);

        const response = await api.post(`/questions/search`, payload);
        const data = response.data;
        return Array.isArray(data) ? data : (data.content || []);
      } catch (err) {
        console.warn("Question API might not be ready.", err);
        return [];
      }
    }
  });

  const { data: pendingCount } = useQuery({
    queryKey: ['pendingCount', orgId],
    queryFn: async () => {
      try {
        const response = await api.post(`/questions/search`, { orgId, limit: 1, offset: 0, approved: false });
        return response.data?.totalElements || 0;
      } catch (e) {
        return 0;
      }
    }
  });

  const displayedQuestions = questions || [];

  const generateMutation = useMutation({
    mutationFn: async (payload: any) => {
      const response = await api.post('/questions/generate/async', payload);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['questions', orgId] });
      queryClient.invalidateQueries({ queryKey: ['pendingCount', orgId] });
      enqueueSnackbar(data?.message || `${count} questions generation started asynchronously.`, { variant: 'success' });
      setTech(''); setTopic(''); setCount(5);
    },
    onError: () => enqueueSnackbar('Failed to generate questions.', { variant: 'error' })
  });

  const approveMutation = useMutation({
    mutationFn: async (question: Question) => {
      const response = await api.put(`/questions/${question.id}/approve`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions', orgId] });
      queryClient.invalidateQueries({ queryKey: ['pendingCount', orgId] });
      enqueueSnackbar('Question approved successfully!', { variant: 'success' });
    },
    onError: () => enqueueSnackbar('Failed to approve question.', { variant: 'error' })
  });

  const addMutation = useMutation({
    mutationFn: async (payload: any) => {
      const response = await api.post('/questions', { ...payload, organizationId: orgId, approved: true });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions', orgId] });
      enqueueSnackbar('Question added directly to the bank!', { variant: 'success' });
      setOpenManualAdd(false);
      setManualForm({ technology: '', topic: '', difficulty: 'MEDIUM', questionText: '', options: ['', '', '', ''], correctAnswer: '', explanation: ''});
    },
    onError: () => enqueueSnackbar('Failed to add manual question.', { variant: 'error' })
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Question Bank</h1>
          <p className="text-slate-500 font-medium">Curate and generate questions for your assessments.</p>
        </div>
        <button 
          onClick={() => setOpenManualAdd(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Manual Question
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-br from-primary-50 to-secondary-50 border-b border-slate-200 p-6">
          <div className="flex items-center gap-2 text-primary-700 mb-2">
            <Sparkles size={24} />
            <h2 className="text-xl font-bold">AI Question Generator</h2>
          </div>
          <p className="text-sm font-medium text-slate-600">Generate questions instantly using the backend Ollama AI model.</p>
        </div>
        
        <div className="p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Technology</label>
              <select className="input-field py-3 bg-white" value={tech} onChange={(e) => setTech(e.target.value)}>
                <option value="" disabled>Select Tech</option>
                {technologies.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Topic (e.g. Memory Management)</label>
              <input type="text" className="input-field py-3" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic..." />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Count</label>
              <input type="number" min="1" max="20" className="input-field py-3" value={count} onChange={(e) => setCount(Number(e.target.value))} />
            </div>
            <div className="md:col-span-2">
              <button
                onClick={() => generateMutation.mutate({ technology: tech, topic, count, organizationId: orgId })}
                disabled={generateMutation.isPending || !tech || !topic}
                className="w-full btn-primary h-[50px] flex justify-center items-center disabled:opacity-50"
              >
                {generateMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Generate'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-6">
          <div className="flex items-center gap-2 text-slate-800 font-bold mb-4">
            <Sparkles size={18} className="text-primary-600" /> Filter Questions
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Technology</label>
              <select className="input-field py-2.5 bg-slate-50 hover:bg-white" value={filterTech} onChange={(e) => setFilterTech(e.target.value)}>
                <option value="">All Technologies</option>
                {technologies.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Topic</label>
              <input type="text" className="input-field py-2.5 bg-slate-50 hover:bg-white" value={filterTopic} onChange={(e) => setFilterTopic(e.target.value)} placeholder="Search topic..." />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Created By</label>
              <select className="input-field py-2.5 bg-slate-50 hover:bg-white" value={filterCreatedBy} onChange={(e) => setFilterCreatedBy(e.target.value)}>
                <option value="">Anyone</option>
                {users?.map((u: any) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 border-b border-slate-200 mb-6">
          <button 
            className={`px-4 py-3 font-bold text-sm border-b-2 transition-colors ${activeTab === 'approved' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('approved')}
          >
            Active Questions
          </button>
          <button 
            className={`flex items-center gap-2 px-4 py-3 font-bold text-sm border-b-2 transition-colors ${activeTab === 'pending' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('pending')}
          >
            Pending Approvals
            {pendingCount > 0 && (
              <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-xs">{pendingCount}</span>
            )}
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="w-12 py-4 px-4"></th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ID</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Technology</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Topic</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Difficulty</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedQuestions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <Sparkles size={48} className="mx-auto text-slate-300 mb-4" />
                        <p className="font-semibold text-slate-500">
                          {activeTab === 'pending' ? 'No pending approvals right now.' : 'No approved questions yet.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    displayedQuestions.map((q: Question) => <QuestionRow key={q.id} row={q} onApprove={(question) => approveMutation.mutate(question)} />)
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {openManualAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full my-8">
            <form onSubmit={(e) => { e.preventDefault(); addMutation.mutate(manualForm); }}>
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-900">Add Manual Question</h2>
                <button type="button" onClick={() => setOpenManualAdd(false)} className="text-slate-400 hover:text-slate-600"><Plus className="rotate-45" size={24}/></button>
              </div>
              <div className="p-6 md:p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Technology</label>
                    <select required className="input-field bg-white" value={manualForm.technology} onChange={(e) => setManualForm({...manualForm, technology: e.target.value})}>
                      <option value="" disabled>Select</option>
                      {technologies.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Topic</label>
                    <input required className="input-field" value={manualForm.topic} onChange={(e) => setManualForm({...manualForm, topic: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Difficulty</label>
                    <select required className="input-field bg-white" value={manualForm.difficulty} onChange={(e) => setManualForm({...manualForm, difficulty: e.target.value})}>
                      <option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Question Text</label>
                  <textarea required className="input-field min-h-[100px] resize-y py-3" value={manualForm.questionText} onChange={(e) => setManualForm({...manualForm, questionText: e.target.value})} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Options</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {manualForm.options.map((opt, i) => (
                      <div key={i}>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Option {String.fromCharCode(65 + i)}</label>
                        <input required className="input-field" value={opt} onChange={(e) => {
                          const newOps = [...manualForm.options]; newOps[i] = e.target.value; setManualForm({...manualForm, options: newOps});
                        }} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Correct Answer</label>
                    <select required className="input-field bg-white" value={manualForm.correctAnswer} onChange={(e) => setManualForm({...manualForm, correctAnswer: e.target.value})}>
                      <option value="" disabled>Select the correct option</option>
                      {manualForm.options.map((opt, i) => opt ? <option key={i} value={opt}>{opt}</option> : null)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Explanation (Optional)</label>
                    <input className="input-field" value={manualForm.explanation} onChange={(e) => setManualForm({...manualForm, explanation: e.target.value})} />
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 rounded-b-3xl border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setOpenManualAdd(false)} className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={addMutation.isPending} className="btn-primary flex items-center gap-2 min-w-[140px] justify-center">
                  {addMutation.isPending ? <Loader2 className="animate-spin" size={20}/> : 'Save Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionBank;
