import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import type { Question } from '../../types';
import { CheckCircle, HelpCircle, Filter, Search, Loader2 } from 'lucide-react';

const QuestionApproval = () => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [technology, setTechnology] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['pendingQuestions', page, technology, topic, difficulty],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', (page - 1).toString());
      params.append('size', '10');
      if (technology) params.append('technology', technology);
      if (topic) params.append('topic', topic);
      if (difficulty) params.append('difficulty', difficulty);

      const response = await api.get(`/questions/pending?${params.toString()}`);
      return response.data;
    }
  });

  const pendingQuestions = Array.isArray(data) ? data : (data?.content || data?.data || (data?.id ? [data] : [])) as Question[];
  const totalPages = data?.totalPages || 1;
  const totalElements = data?.totalElements || pendingQuestions.length;

  const approveMutation = useMutation({
    mutationFn: async (questionId: number) => {
      const response = await api.put<Question>(`/questions/${questionId}/approve`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingQuestions'] });
      enqueueSnackbar('Question approved successfully', { variant: 'success' });
    },
    onError: () => enqueueSnackbar('Failed to approve question', { variant: 'error' })
  });

  const handleApprove = (id: number) => {
    approveMutation.mutate(id);
  };

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>;
  if (error) return <div className="p-6 bg-red-50 text-red-600 font-bold rounded-xl text-center">Error loading pending questions.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Pending Approvals</h1>
          <p className="text-slate-500 font-medium">Review and approve AI-generated questions for the platform's question bank.</p>
        </div>
        <div className="px-4 py-2 bg-amber-50 text-amber-700 font-bold rounded-xl border border-amber-200">
          {totalElements} Pending
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm sticky top-24">
            <div className="flex items-center gap-2 mb-6">
              <Filter className="text-primary-600" size={20} />
              <h2 className="text-xl font-bold text-slate-900">Filters</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Technology</label>
                <input type="text" className="input-field py-2.5" placeholder="e.g. Java" value={technology} onChange={(e) => { setTechnology(e.target.value); setPage(1); }} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Topic</label>
                <input type="text" className="input-field py-2.5" placeholder="e.g. Streams" value={topic} onChange={(e) => { setTopic(e.target.value); setPage(1); }} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Difficulty</label>
                <select className="input-field py-2.5 bg-white" value={difficulty} onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}>
                  <option value="">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <button 
                onClick={() => { setTechnology(''); setTopic(''); setDifficulty(''); setPage(1); }}
                className="w-full py-2.5 border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors mt-2"
              >
                Reset Filters
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          {pendingQuestions?.length === 0 ? (
            <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-3xl p-16 flex flex-col items-center justify-center text-center">
              <CheckCircle size={80} className="text-emerald-500 mb-6 opacity-80" />
              <h2 className="text-2xl font-bold text-slate-900 mb-2">All Caught Up!</h2>
              <p className="text-slate-500 font-medium">There are no pending questions waiting for approval right now.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {pendingQuestions?.map((question) => (
                <div key={question.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <div className="p-6 md:p-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                      <div className="flex flex-wrap gap-2">
                        <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-bold rounded-full">{question.technology}</span>
                        <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full">{question.topic}</span>
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                          question.difficulty === 'Hard' ? 'bg-red-50 text-red-700' : 
                          question.difficulty === 'Medium' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {question.difficulty}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleApprove(question.id)}
                        disabled={approveMutation.isPending}
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
                      >
                        Approve
                      </button>
                    </div>

                    <div className="flex items-start gap-4 mb-8">
                      <HelpCircle className="text-primary-600 shrink-0 mt-1" size={28} />
                      <h3 className="text-xl font-bold text-slate-900 leading-relaxed">{question.questionText}</h3>
                    </div>

                    <hr className="border-slate-100 mb-8" />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Answer Options</h4>
                        <div className="space-y-2">
                          {question.options?.map((option, idx) => {
                            const isCorrect = option === question.correctAnswer;
                            return (
                              <div key={idx} className={`p-3 rounded-xl border-2 flex items-center gap-3 ${
                                isCorrect ? 'bg-emerald-50/50 border-emerald-500 text-emerald-900' : 'bg-white border-slate-100 text-slate-700'
                              }`}>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                  isCorrect ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'
                                }`}>
                                  {String.fromCharCode(65 + idx)}
                                </div>
                                <span className={`font-medium flex-grow ${isCorrect ? 'font-bold' : ''}`}>{option}</span>
                                {isCorrect && <CheckCircle size={18} className="text-emerald-500 shrink-0" />}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">AI Explanation</h4>
                        <div className="bg-indigo-50/50 p-6 rounded-2xl h-[calc(100%-2.25rem)] border border-indigo-100">
                          <p className="text-sm font-medium text-slate-600 leading-relaxed">
                            {question.explanation || 'No explanation provided by the generation engine.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 md:px-8 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-500">ID: {question.id}</span>
                    <span className="font-medium text-slate-400 italic">Generated by: {question.createdBy || 'Skill Lens Engine'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <div className="flex gap-2">
                {[...Array(totalPages)].map((_, i) => (
                  <button 
                    key={i} 
                    onClick={() => setPage(i + 1)}
                    className={`w-10 h-10 rounded-xl font-bold transition-colors ${
                      page === i + 1 ? 'bg-primary-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionApproval;
