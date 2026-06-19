import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FileText, TrendingUp, Users, Loader2, AlertCircle } from 'lucide-react';

interface UserRanking {
  name: string;
  score: number;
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
  { name: 'Sun', tests: 10 },
];

const StatCard = ({ title, value, icon, colorClass, borderClass }: any) => (
  <div className={`bg-white rounded-2xl shadow-sm border-t-4 ${borderClass} p-6 flex justify-between items-start`}>
    <div>
      <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{title}</p>
      <h3 className="text-3xl font-extrabold text-slate-900">{value}</h3>
    </div>
    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${colorClass}`}>
      {icon}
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

const InstructorDashboard = () => {
  const { user } = useAuthStore();
  const orgId = user?.organization?.id || 1;

  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ['instructorAnalytics', orgId],
    queryFn: async () => {
      const response = await api.get<AnalyticsResponse>(`/analytics/org/${orgId}/dashboard`);
      return typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
    }
  });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>;
  if (error) return <div className="p-6 bg-red-50 text-red-600 font-bold rounded-xl flex items-center gap-3"><AlertCircle /> Error loading analytics dashboard.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Instructor Dashboard</h1>
        <p className="text-slate-500 font-medium">Monitor student progress and assessment activity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Assessments Taken" 
          value={analytics?.totalTestsTaken || 0} 
          icon={<FileText size={24} />} 
          borderClass="border-blue-500"
          colorClass="bg-blue-50 text-blue-600"
        />
        <StatCard 
          title="Average Student Score" 
          value={`${Math.round(analytics?.averageScore || 0)}%`} 
          icon={<TrendingUp size={24} />} 
          borderClass="border-emerald-500"
          colorClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard 
          title="Active Students" 
          value={analytics?.topStudents?.length || 0} 
          icon={<Users size={24} />} 
          borderClass="border-amber-500"
          colorClass="bg-amber-50 text-amber-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-8">Assessment Activity (Last 7 Days)</h2>
          <div className="h-[300px] -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="tests" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Top Performing Students</h2>
          {analytics?.topStudents && analytics.topStudents.length > 0 ? (
            <div className="space-y-4">
              {analytics.topStudents.slice(0, 5).map((student, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold">
                      {student.name.charAt(0)}
                    </div>
                    <p className="font-bold text-slate-900 text-sm">{student.name}</p>
                  </div>
                  <div className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-sm rounded-full">
                    {student.score}%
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

export default InstructorDashboard;
