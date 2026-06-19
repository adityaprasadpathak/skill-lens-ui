import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import { AppCard } from '../../components/common/AppCard';
import { AppBadge } from '../../components/common/AppBadge';
import { AppDataGrid } from '../../components/common/AppDataGrid';
import type { AppDataGridColumn } from '../../components/common/AppDataGrid';
import { useNavigate } from 'react-router-dom';
import { Trophy, Activity, TrendingUp, ShieldCheck, RefreshCw, AlertTriangle, Loader2 } from 'lucide-react';

interface AttemptHistory {
  attemptId: number;
  assessmentName: string;
  percentage: number;
  passed: boolean;
}

interface StudentHistoryResponse {
  studentId: number;
  studentName: string;
  attempts: AttemptHistory[];
  globalWeakTopics: string[];
}

const Results = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const studentId = user?.id || 1;

  const { data: history, isLoading, error } = useQuery({
    queryKey: ['studentHistory', studentId],
    queryFn: async () => {
      const response = await api.get<StudentHistoryResponse>(`/results/student/${studentId}`);
      return typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
    }
  });

  const latestResult = history?.attempts && history.attempts.length > 0 
    ? history.attempts[history.attempts.length - 1] 
    : null;

  const columns: AppDataGridColumn[] = [
    { field: 'attemptId', headerName: 'Attempt ID', width: 120, valueFormatter: (value: any) => `#${value}` },
    { field: 'assessmentName', headerName: 'Assessment Name', flex: 1, minWidth: 200 },
    { 
      field: 'percentage', 
      headerName: 'Percentage', 
      width: 250,
      renderCell: (params) => (
        <div className="flex items-center gap-3 w-full pr-4">
          <div className="flex-grow bg-slate-100 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${params.row.passed ? 'bg-emerald-500' : 'bg-red-500'}`} 
              style={{ width: `${params.value}%` }}
            ></div>
          </div>
          <span className="font-bold text-sm min-w-[36px]">{Math.round(params.value)}%</span>
        </div>
      )
    },
    { 
      field: 'passed', 
      headerName: 'Status', 
      width: 150,
      renderCell: (params) => (
        <AppBadge 
          label={params.value ? 'Passed' : 'Failed'} 
          color={params.value ? 'success' : 'error'} 
        />
      )
    }
  ];

  if (isLoading) return <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-primary-600" size={48}/></div>;
  if (error || !history) return <div className="p-6 text-center text-red-600 font-bold">Error loading your results. Please try again.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">{history.studentName}'s Performance</h1>
          <p className="text-slate-500 font-medium mt-1">Review your recent assessment history and global weak topics.</p>
        </div>
        <button 
          onClick={() => navigate('/student/practice')} 
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCw size={18} />
          Practice More
        </button>
      </div>

      {latestResult && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
          {/* Score Hero */}
          <div className="md:col-span-5">
            <AppCard className={`h-full p-8 md:p-10 flex flex-col items-center justify-center text-center text-white ${
              latestResult.passed 
                ? 'bg-gradient-to-br from-emerald-500 to-emerald-700' 
                : 'bg-gradient-to-br from-red-500 to-rose-700'
            }`}>
              {latestResult.passed ? <Trophy size={80} className="mb-4 opacity-90" /> : <AlertTriangle size={80} className="mb-4 opacity-90" />}
              <h2 className="font-semibold text-white/90 uppercase tracking-[0.1em] mb-2 text-sm">
                Latest: {latestResult.assessmentName}
              </h2>
              <div className="text-6xl font-extrabold mb-6">
                {Math.round(latestResult.percentage)}<span className="text-3xl">%</span>
              </div>
              <div className="bg-white/20 px-6 py-2 rounded-full backdrop-blur-sm">
                <span className="font-bold text-lg">
                  {latestResult.passed ? 'Excellent Job! You Passed. 🎉' : 'Needs Improvement. Keep Trying! 💪'}
                </span>
              </div>
            </AppCard>
          </div>

          {/* AI Insights & Weak Topics */}
          <div className="md:col-span-7 flex flex-col gap-6">
            <AppCard className="p-6 bg-blue-50/50 border-blue-100">
              <div className="flex items-center gap-2 mb-3 text-blue-600">
                <Activity size={24} />
                <h3 className="font-extrabold text-lg">AI Recommendation</h3>
              </div>
              <p className="text-slate-600 leading-relaxed font-medium">
                Based on your history, you should review your global weak topics listed below before attempting your next assessment. Focus heavily on these concepts!
              </p>
            </AppCard>

            <AppCard className="flex-grow p-6">
              <div className="flex items-center gap-2 mb-4 text-red-500">
                <TrendingUp size={24} />
                <h3 className="font-bold text-lg text-slate-900">Global Weak Topics</h3>
              </div>
              
              {history.globalWeakTopics?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {history.globalWeakTopics.map((topic: string, idx: number) => (
                    <span 
                      key={idx} 
                      className="px-4 py-2 rounded-xl border-2 border-red-100 text-red-600 font-bold text-sm bg-red-50/50"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center bg-emerald-50 rounded-xl border border-emerald-100 flex flex-col items-center">
                  <ShieldCheck size={48} className="text-emerald-500 mb-2" />
                  <p className="font-bold text-emerald-700">No global weak topics identified yet!</p>
                </div>
              )}
            </AppCard>
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold text-slate-900 mb-4">Assessment History</h2>
      <AppDataGrid 
        rows={history.attempts || []} 
        columns={columns} 
        height={400}
        getRowId={(row) => row.attemptId}
      />
    </div>
  );
};

export default Results;
