import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import { FileText, Clock, HelpCircle, Target, AlertTriangle, Lock, ShieldAlert, Loader2 } from 'lucide-react';

const AssessmentStart = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuthStore();
  const [isStarting, setIsStarting] = useState(false);

  const { data: assessment, isLoading, error } = useQuery({
    queryKey: ['assessment', id],
    queryFn: async () => {
      const response = await api.get(`/assessments/${id}`);
      const data = response.data;
      return typeof data === 'string' ? JSON.parse(data) : data;
    },
    enabled: !!id
  });

  const handleStart = async () => {
    setIsStarting(true);
    try {
      const response = await api.post(`/assessments/${id}/start?studentId=${user?.id}`);
      const attempt = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
      navigate(`/student/assessments/${id}/attempt/${attempt.id}`);
    } catch (err: any) {
      console.error(err);
      enqueueSnackbar(err.response?.data?.message || 'Failed to start assessment.', { variant: 'error' });
      setIsStarting(false);
    }
  };

  if (isLoading) return <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-primary-600" size={48}/></div>;
  if (error || !assessment) return <div className="p-6 text-center text-red-600 font-bold">Failed to load assessment details.</div>;

  return (
    <div className="max-w-4xl mx-auto mt-8">
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="p-8 md:p-12">
          <div className="flex items-center gap-4 mb-4 text-primary-600">
            <FileText size={40} />
            <h1 className="text-3xl font-extrabold text-slate-900">{assessment.name}</h1>
          </div>
          <p className="text-slate-500 font-medium mb-8 text-lg">
            Technology: <strong className="text-slate-900">{assessment.technology}</strong>
          </p>

          <div className="flex flex-wrap gap-8 mb-8">
            <div className="flex items-center gap-2 text-slate-700">
              <Clock className="text-slate-400" />
              <span className="font-bold">{assessment.durationMinutes} Minutes</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <HelpCircle className="text-slate-400" />
              <span className="font-bold">{assessment.totalQuestions} Questions</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Target className="text-slate-400" />
              <span className="font-bold">{assessment.passingScore}% Passing Score</span>
            </div>
          </div>

          <div className="h-px bg-slate-200 w-full mb-8"></div>

          <div className="flex items-center gap-2 text-red-600 font-bold text-xl mb-4">
            <ShieldAlert size={24} />
            <h2>Terms & Conditions</h2>
          </div>

          <div className="bg-red-50/50 border border-red-100 rounded-2xl p-6 mb-10 space-y-6">
            <div className="flex gap-4">
              <Lock className="text-red-500 shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-slate-900 mb-1">Strict Proctoring Environment</h3>
                <p className="text-sm text-slate-600">Switching tabs or minimizing the browser will be automatically logged and may result in disqualification.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock className="text-red-500 shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-slate-900 mb-1">Time Limits</h3>
                <p className="text-sm text-slate-600">The test will automatically submit when the timer expires.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <AlertTriangle className="text-red-500 shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-slate-900 mb-1">No Resubmissions</h3>
                <p className="text-sm text-slate-600">Once you start, this attempt will be permanently recorded. You cannot pause the timer.</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button 
              onClick={() => navigate('/student/assessments')} 
              disabled={isStarting}
              className="px-6 py-3 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleStart} 
              disabled={isStarting}
              className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg shadow-primary-500/30 transition-all flex justify-center items-center min-w-[180px]"
            >
              {isStarting ? <Loader2 className="animate-spin" size={20} /> : 'Accept & Start Test'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentStart;
