import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import type { Question } from '../../types';
import { Clock, AlertTriangle, ArrowLeft, ArrowRight, CheckCircle, Loader2 } from 'lucide-react';

const AssessmentScreen = () => {
  const { id, attemptId } = useParams();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);

  // Tab switch tracking
  const tabSwitchWarningTriggered = useRef(false);

  const { data: assessment, isLoading, error } = useQuery({
    queryKey: ['assessment', id],
    queryFn: async () => {
      const [assessmentRes, questionsRes] = await Promise.all([
        api.get(`/assessments/${id}`),
        api.get(`/assessments/${id}/questions?page=0&size=200`)
      ]);
      const assessmentData = typeof assessmentRes.data === 'string' ? JSON.parse(assessmentRes.data) : assessmentRes.data;
      const questionsData = typeof questionsRes.data === 'string' ? JSON.parse(questionsRes.data) : questionsRes.data;
      const questionsArray = Array.isArray(questionsData) ? questionsData : (questionsData.content || []);
      return { ...assessmentData, questions: questionsArray };
    },
    enabled: !!id
  });

  useEffect(() => {
    if (assessment?.durationMinutes && timeLeft === null) {
      setTimeLeft(assessment.durationMinutes * 60);
    }
  }, [assessment, timeLeft]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev && prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit(true);
          return 0;
        }
        return prev ? prev - 1 : 0;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        api.post(`/assessments/attempt/${attemptId}/tab-switch`).catch(console.error);
        if (!tabSwitchWarningTriggered.current) {
          enqueueSnackbar('Warning: Tab switching is strictly monitored!', { variant: 'warning' });
          tabSwitchWarningTriggered.current = true;
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [attemptId, enqueueSnackbar]);

  const handleAnswer = async (questionId: number, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
    try {
      await api.post('/assessments/answer', {
        attemptId: Number(attemptId),
        questionId: questionId,
        selectedAnswer: answer,
        markedForReview: false
      });
    } catch (err) {
      console.error(err);
      enqueueSnackbar('Failed to sync answer to server.', { variant: 'error' });
    }
  };

  const handleFinalSubmit = async (autoSubmit = false) => {
    setIsSubmitting(true);
    try {
      await api.post(`/results/submit/${attemptId}`);
      enqueueSnackbar(autoSubmit ? 'Time expired. Test auto-submitted!' : 'Assessment submitted successfully!', { variant: 'success' });
      navigate('/student/results');
    } catch (err) {
      console.error(err);
      enqueueSnackbar('Failed to submit assessment.', { variant: 'error' });
      setIsSubmitting(false);
      setShowConfirm(false);
    }
  };

  if (isLoading) return <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-primary-600" size={48} /></div>;
  if (error || !assessment) return <div className="p-6 text-center text-red-600 font-bold">Error loading test questions.</div>;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const questions: Question[] = assessment.questions || [];
  const activeQuestion = questions[currentIdx];

  return (
    <div className="max-w-4xl mx-auto mt-4 pb-20">
      {/* Sticky Header with Timer */}
      <div className="sticky top-20 z-40 bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-slate-100 mb-8 p-4 px-6 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{assessment.name}</h2>
          <p className="text-sm text-slate-500 font-medium">
            Answered: <span className="font-bold text-slate-700">{Object.keys(answers).length}</span> / {questions.length}
          </p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-white font-bold transition-colors ${timeLeft && timeLeft < 300 ? 'bg-red-500 animate-pulse' : 'bg-primary-600'}`}>
          <Clock size={20} />
          <span className="text-xl">{timeLeft !== null ? formatTime(timeLeft) : '--:--'}</span>
        </div>
      </div>

      {/* Question One-by-One Interface */}
      {activeQuestion ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 md:p-10">
            <h3 className="text-lg font-semibold text-slate-900 mb-6">
              <span className="text-primary-600 font-extrabold mr-2">Question {currentIdx + 1} of {questions.length}</span>
            </h3>
            
            <p className="text-xl font-medium text-slate-800 mb-8 leading-relaxed">
              {activeQuestion.questionText}
            </p>
            
            <div className="space-y-3">
              {activeQuestion.options.map((opt, oIdx) => {
                const isSelected = answers[activeQuestion.id] === opt;
                return (
                  <label 
                    key={oIdx} 
                    className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      isSelected 
                        ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500' 
                        : 'border-slate-200 hover:border-primary-300 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${activeQuestion.id}`}
                      value={opt}
                      checked={isSelected}
                      onChange={() => handleAnswer(activeQuestion.id, opt)}
                      className="w-5 h-5 text-primary-600 bg-white border-slate-300 focus:ring-primary-500"
                    />
                    <span className="ml-4 text-lg font-medium text-slate-700">{opt}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center p-10 text-slate-500">No questions found.</div>
      )}

      {/* Navigation & Submit Section */}
      <div className="mt-8 flex justify-between items-center">
        <button 
          onClick={() => setCurrentIdx(prev => prev - 1)}
          disabled={currentIdx === 0}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl shadow-sm hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <ArrowLeft size={20} />
          Previous
        </button>
        
        {currentIdx < questions.length - 1 ? (
          <button 
            onClick={() => setCurrentIdx(prev => prev + 1)}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-sm transition-all"
          >
            Next
            <ArrowRight size={20} />
          </button>
        ) : (
          <button 
            onClick={() => setShowConfirm(true)}
            className="flex items-center gap-2 px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-lg rounded-xl shadow-lg shadow-emerald-500/30 transition-all"
          >
            <CheckCircle size={24} />
            Submit Assessment
          </button>
        )}
      </div>

      {/* Confirm Dialog Overlay */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b border-slate-100 flex items-center gap-3">
              <AlertTriangle className="text-amber-500" size={28} />
              <h2 className="text-xl font-bold text-slate-900">Confirm Submission</h2>
            </div>
            <div className="p-6">
              <p className="text-slate-700 font-medium mb-2">
                Are you sure you want to submit your assessment? You cannot undo this action.
              </p>
              <p className="text-slate-500 text-sm">
                You have answered <strong className="text-slate-900">{Object.keys(answers).length}</strong> out of <strong className="text-slate-900">{questions.length}</strong> questions.
              </p>
            </div>
            <div className="p-4 bg-slate-50 flex justify-end gap-3 border-t border-slate-100">
              <button 
                onClick={() => setShowConfirm(false)}
                disabled={isSubmitting}
                className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Review Questions
              </button>
              <button 
                onClick={() => handleFinalSubmit(false)}
                disabled={isSubmitting}
                className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-colors min-w-[140px]"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : 'Yes, Submit Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentScreen;
