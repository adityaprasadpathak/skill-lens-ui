import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FileText, TrendingUp, Users, Loader2, AlertCircle } from 'lucide-react';

interface UserRanking {
  name: string;
  score: number;
  organizationName: string;
}

interface AnalyticsResponse {
  totalTestsTaken: number;
  averageScore: number;
  topStudents: UserRanking[];
}

const mockChartData = [
  { name: 'Mon', tests: 12 },
  { name: 'Tue', tests: 19 },
  { name: 'Wed', tests: 15 },
  { name: 'Thu', tests: 25 },
  { name: 'Fri', tests: 22 },
  { name: 'Sat', tests: 30 },
  { name: 'Sun', tests: 18 },
];

const StatCard = ({ title, value, icon, gradient, delay }: any) => (
  <div 
    className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-xl animate-in fade-in slide-in-from-bottom-4 ${gradient}`}
    style={{ animationDelay: `${delay}s`, animationFillMode: 'both' }}
  >
    <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/20 blur-2xl rounded-full"></div>
    <div className="relative z-10 flex justify-between items-start">
      <div>
        <p className="text-white/80 font-bold text-xs uppercase tracking-wider mb-2">{title}</p>
        <h3 className="text-4xl font-extrabold">{value}</h3>
      </div>
      <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
        {icon}
      </div>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-xl shadow-xl border border-slate-100">
        <p className="text-sm font-bold text-slate-500 mb-1">{label}</p>
        <p className="text-base font-extrabold text-primary-600">
          {payload[0].value} Tests Taken
        </p>
      </div>
    );
  }
  return null;
};

const OrgDashboard = () => {
  const { user } = useAuthStore();
  const orgId = user?.organization?.id || 1;

  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ['orgAnalytics', orgId],
    queryFn: async () => {
      const response = await api.get<AnalyticsResponse>(`/analytics/org/${orgId}/dashboard`);
      return response.data;
    }
  });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>;
  if (error) return <div className="p-6 bg-red-50 text-red-600 font-bold rounded-xl flex items-center gap-3"><AlertCircle /> Error loading analytics dashboard.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Organization Overview</h1>
        <p className="text-slate-500 font-medium">Track your organization's learning progress and assessment metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Assessments Taken" 
          value={analytics?.totalTestsTaken || 0} 
          icon={<FileText size={28} />} 
          gradient="bg-gradient-to-br from-primary-600 to-indigo-900"
          delay={0}
        />
        <StatCard 
          title="Average Org Score" 
          value={`${Math.round(analytics?.averageScore || 0)}%`} 
          icon={<TrendingUp size={28} />} 
          gradient="bg-gradient-to-br from-emerald-500 to-emerald-800"
          delay={0.1}
        />
        <StatCard 
          title="Active Students" 
          value={analytics?.topStudents?.length || 0} 
          icon={<Users size={28} />} 
          gradient="bg-gradient-to-br from-amber-500 to-amber-700"
          delay={0.2}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-bold text-slate-900">Assessment Activity</h2>
            <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg">
              <TrendingUp size={16} />
              <span className="text-sm font-bold">+12% this week</span>
            </div>
          </div>
          <div className="h-[320px] -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTests" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="tests" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorTests)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Top Performers</h2>
          {analytics?.topStudents && analytics.topStudents.length > 0 ? (
            <div className="space-y-4">
              {analytics.topStudents.slice(0, 5).map((student, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-extrabold text-lg ${
                      idx === 0 ? 'bg-amber-400 text-white shadow-lg shadow-amber-400/30' :
                      idx === 1 ? 'bg-slate-300 text-white shadow-lg shadow-slate-300/30' :
                      idx === 2 ? 'bg-amber-700 text-white shadow-lg shadow-amber-700/30' :
                      'bg-primary-50 text-primary-600'
                    }`}>
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{student.name}</p>
                      <p className="text-xs font-semibold text-slate-500">Score: {student.score}%</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm">
                    {idx + 1}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500 font-medium">
              No student data available yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrgDashboard;
