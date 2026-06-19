import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAuthStore } from '../../store/useAuthStore';
import { FileText, TrendingUp, Building2, Code, Trophy, Loader2, AlertCircle } from 'lucide-react';

interface UserRanking {
  name: string;
  score: number;
  organizationName: string;
}

interface SystemAnalyticsResponse {
  totalTestsTaken?: number;
  averageScore?: number;
  totalOrganizations?: number;
  totalQuestionsGenerated?: number;
  topStudents?: UserRanking[];
}

const mockChartData = [
  { name: 'Mon', tests: 120 },
  { name: 'Tue', tests: 190 },
  { name: 'Wed', tests: 150 },
  { name: 'Thu', tests: 250 },
  { name: 'Fri', tests: 220 },
  { name: 'Sat', tests: 300 },
  { name: 'Sun', tests: 100 },
];

const StatCard = ({ title, value, icon, gradient, trend }: any) => (
  <div className={`relative overflow-hidden rounded-3xl p-6 text-white shadow-xl ${gradient}`}>
    <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/20 blur-2xl rounded-full"></div>
    <div className="relative z-10">
      <div className="flex justify-between items-start mb-4">
        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
          {icon}
        </div>
        <div className="px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold border border-white/30 flex items-center gap-1">
          <TrendingUp size={12} /> +{trend}%
        </div>
      </div>
      <div>
        <h3 className="text-4xl font-extrabold mb-1">{value}</h3>
        <p className="text-white/80 font-bold text-sm">{title}</p>
      </div>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl">
        <p className="text-sm font-bold text-slate-300 mb-1">{label}</p>
        <p className="text-base font-extrabold">
          {payload[0].value} Tests Taken
        </p>
      </div>
    );
  }
  return null;
};

const SystemAnalytics = () => {
  const { user } = useAuthStore();

  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ['systemAnalytics'],
    queryFn: async () => {
      const response = await api.get<SystemAnalyticsResponse>('/analytics/system');
      const data = response.data;
      return typeof data === 'string' ? JSON.parse(data) : data;
    }
  });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>;
  if (error) return <div className="p-6 bg-red-50 text-red-600 font-bold rounded-xl flex items-center gap-3"><AlertCircle /> Error loading system analytics dashboard.</div>;

  const totalTests = analytics?.totalTestsTaken || 12450;
  const avgScore = analytics?.averageScore || 78;
  const totalOrgs = analytics?.totalOrganizations || 142;
  const totalQs = analytics?.totalQuestionsGenerated || 45000;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Welcome back, {user?.name?.split(' ')[0] || 'Admin'}</h1>
        <p className="text-slate-500 font-medium">Here's what's happening across the global Skill Lens platform today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Platform Tests" 
          value={totalTests.toLocaleString()} 
          icon={<FileText size={24} />} 
          gradient="bg-gradient-to-br from-blue-500 to-blue-700"
          trend={12.5}
        />
        <StatCard 
          title="Global Average Score" 
          value={`${Math.round(avgScore)}%`} 
          icon={<TrendingUp size={24} />} 
          gradient="bg-gradient-to-br from-emerald-500 to-emerald-700"
          trend={2.4}
        />
        <StatCard 
          title="Active Organizations" 
          value={totalOrgs.toLocaleString()} 
          icon={<Building2 size={24} />} 
          gradient="bg-gradient-to-br from-amber-500 to-amber-700"
          trend={8.1}
        />
        <StatCard 
          title="AI Questions Generated" 
          value={totalQs.toLocaleString()} 
          icon={<Code size={24} />} 
          gradient="bg-gradient-to-br from-purple-500 to-purple-700"
          trend={45.2}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Assessment Volume Trend</h2>
            <p className="text-sm font-medium text-slate-500">Weekly tests taken across all organizations</p>
          </div>
          <div className="h-[350px] -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontWeight: 600 }} dx={-10} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="tests" radius={[6, 6, 0, 0]}>
                  {mockChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === mockChartData.length - 1 ? '#4f46e5' : '#c7d2fe'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Trophy size={20} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Global Top Talent</h2>
          </div>
          <div className="p-6 flex-grow">
            {analytics?.topStudents && analytics.topStudents.length > 0 ? (
              <div className="space-y-4">
                {analytics.topStudents.slice(0, 5).map((student, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm shrink-0">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm leading-tight mb-0.5">{student.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{student.organizationName}</p>
                      </div>
                    </div>
                    <div className="px-3 py-1 bg-emerald-500 text-white font-bold text-sm rounded-lg shadow-sm">
                      {student.score}%
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-60 py-8">
                <Trophy size={48} className="text-slate-300 mb-4" />
                <p className="font-bold text-slate-700 mb-1">No Data Available</p>
                <p className="text-sm font-medium text-slate-500 text-center">Leaderboard will populate as tests are taken.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemAnalytics;
