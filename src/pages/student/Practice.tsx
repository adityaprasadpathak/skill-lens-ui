import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import type { Question } from '../../types';
import { Dumbbell, Loader2, CheckCircle, XCircle } from 'lucide-react';

const TECHNOLOGIES = ['Java', 'Python', 'Go', 'JavaScript', 'React', 'Spring Boot', 'SQL', 'Docker'];

const Practice = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [tech, setTech] = useState('');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleGenerate = async () => {
    if (!tech || !topic) return;
    setLoading(true);
    setSubmitted(false);
    setAnswers({});
    try {
      const response = await api.post<Question[]>('/questions/generate', { technology: tech, topic, count: 5 });
      setQuestions(response.data || []);
    } catch (error) {
      console.error('Failed to generate practice questions', error);
      enqueueSnackbar('Failed to generate practice questions', { variant: 'error' });
    }
    setLoading(false);
  };

  const handleAnswer = (qId: number, answer: string) => {
    setAnswers(prev => ({ ...prev, [qId]: answer }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-primary-100 text-primary-600 rounded-xl">
          <Dumbbell size={32} />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Practice Weak Areas</h1>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <p className="text-slate-500 mb-6">
          Select a technology and a specific topic you want to improve on. Our AI will instantly generate a mini practice quiz for you.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Technology</label>
            <select 
              className="input-field py-3 bg-white"
              value={tech}
              onChange={(e) => setTech(e.target.value)}
            >
              <option value="" disabled>Select Tech</option>
              {TECHNOLOGIES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-6">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Topic (e.g., Arrays, Pointers)</label>
            <input
              type="text"
              className="input-field py-3"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic..."
            />
          </div>
          <div className="md:col-span-2">
            <button
              onClick={handleGenerate}
              disabled={loading || !tech || !topic}
              className="w-full btn-primary h-[50px] flex justify-center items-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'Start'}
            </button>
          </div>
        </div>
      </div>

      {questions.length > 0 && (
        <div className="space-y-6 mt-8">
          <h2 className="text-xl font-bold text-slate-900">Practice Quiz ({questions.length} Questions)</h2>
          
          {questions.map((q, idx) => (
            <div key={q.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">
                <span className="text-slate-400 mr-2">{idx + 1}.</span>
                {q.questionText}
              </h3>
              
              <div className="space-y-3">
                {q.options.map((option, oIdx) => {
                  const isSelected = answers[q.id] === option;
                  const isCorrect = submitted && option === q.correctAnswer;
                  const isWrong = submitted && isSelected && option !== q.correctAnswer;

                  let borderClass = 'border-slate-200 hover:border-primary-300 hover:bg-primary-50';
                  if (isSelected) borderClass = 'border-primary-500 bg-primary-50 ring-1 ring-primary-500';
                  if (isCorrect) borderClass = 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500';
                  if (isWrong) borderClass = 'border-red-500 bg-red-50 ring-1 ring-red-500';

                  return (
                    <label 
                      key={oIdx} 
                      className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${borderClass} ${submitted ? 'cursor-default pointer-events-none' : ''}`}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        value={option}
                        checked={isSelected}
                        onChange={() => handleAnswer(q.id, option)}
                        disabled={submitted}
                        className="w-4 h-4 text-primary-600 bg-white border-slate-300 focus:ring-primary-500 disabled:opacity-50"
                      />
                      <span className="ml-3 text-sm font-medium text-slate-700 flex-grow">{option}</span>
                      
                      {isCorrect && <CheckCircle size={20} className="text-emerald-500 flex-shrink-0" />}
                      {isWrong && <XCircle size={20} className="text-red-500 flex-shrink-0" />}
                    </label>
                  );
                })}
              </div>
              
              {submitted && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                  <p className="text-sm font-bold text-blue-900 mb-1">Explanation:</p>
                  <p className="text-sm text-blue-800">{q.explanation}</p>
                </div>
              )}
            </div>
          ))}

          {!submitted && (
            <button 
              onClick={() => setSubmitted(true)}
              className="w-full md:w-auto px-8 py-3 btn-primary text-lg"
            >
              Submit Practice
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Practice;
