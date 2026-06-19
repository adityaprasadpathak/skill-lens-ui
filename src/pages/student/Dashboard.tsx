import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useAuthStore } from '../../store/useAuthStore';
import { AppCard } from '../../components/common/AppCard';
import { AppStatCard } from '../../components/common/AppStatCard';
import { AppBadge } from '../../components/common/AppBadge';
import { Flame, Trophy, Target, TrendingUp, Sparkles, CheckCircle, AlertTriangle, Play } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';

interface StudentDashboardData {
  kpis: {
    overallAccuracy: number;
    assessmentsTaken: number;
    globalRank: number;
    skillImprovement: number;
  };
  radarData: { subject: string; score: number; fullMark: number }[];
  weakTopics: { topic: string; score: number }[];
  strongTopics: { topic: string; score: number }[];
  recentAssessments: { id: number; title: string; score: number; date: string; status: string }[];
  recommendedNextStep: { topic: string; xpReward: number; title: string };
  streak: number;
  xp: number;
}

const Dashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['studentDashboard', user?.id],
    queryFn: async () => {
      const response = await api.get<StudentDashboardData>(`/analytics/student/${user?.id}/dashboard`);
      return response.data;
    },
    enabled: !!user?.id
  });

  if (isLoading) return <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  if (error || !dashboardData) return <div className="p-4 text-red-600">Error loading student dashboard data. Please ensure the backend API is connected.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Profile Header Hero */}
      <AppCard className="bg-gradient-to-br from-primary-600 to-indigo-900 text-white p-6 md:p-10">
        <div className="flex flex-col md:flex-row items-center gap-6 justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-white/20 border-4 border-white/50 flex items-center justify-center text-3xl font-extrabold shadow-lg">
              {user?.name?.charAt(0) || 'S'}
            </div>
            <div>
              <h1 className="text-3xl font-extrabold mb-1">
                Welcome back, {user?.name?.split(' ')[0]}! 👋
              </h1>
              <p className="text-white/90 font-medium text-lg">
                You are currently in the Top {Math.max(1, Math.round(dashboardData.kpis.globalRank / 10))}% of all developers. Keep it up!
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="bg-white/10 px-4 py-3 rounded-xl flex items-center gap-2 backdrop-blur-sm border border-white/10">
              <Flame className="text-amber-400" />
              <span className="font-bold text-lg">{dashboardData.streak} Day Streak</span>
            </div>
            <div className="bg-white/10 px-4 py-3 rounded-xl flex items-center gap-2 backdrop-blur-sm border border-white/10">
              <Sparkles className="text-yellow-400" />
              <span className="font-bold text-lg">{dashboardData.xp} XP</span>
            </div>
          </div>
        </div>
      </AppCard>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <AppStatCard title="Overall Accuracy" value={`${dashboardData.kpis.overallAccuracy}%`} icon={<Target size={24} />} trend={5} trendLabel="vs last month" color="primary" />
        <AppStatCard title="Assessments Taken" value={dashboardData.kpis.assessmentsTaken.toString()} icon={<CheckCircle size={24} />} trend={12} trendLabel="this month" color="success" />
        <AppStatCard title="Global Rank" value={`#${dashboardData.kpis.globalRank}`} icon={<Trophy size={24} />} trend={-8} trendLabel="rank improvement" color="warning" />
        <AppStatCard title="Skill Improvement" value={`+${dashboardData.kpis.skillImprovement}%`} icon={<TrendingUp size={24} />} trend={2} trendLabel="vs last week" color="info" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Chart */}
        <div className="lg:col-span-5">
          <AppCard className="h-full p-6 flex flex-col">
            <h2 className="text-xl font-bold text-slate-900 mb-1">Skill Radar</h2>
            <p className="text-sm text-slate-500 mb-6">Your proficiency across different technical domains.</p>
            <div className="flex-grow min-h-[300px] -mx-4">
              {dashboardData.radarData?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={dashboardData.radarData}>
                    <PolarGrid stroke="rgba(0,0,0,0.1)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Tooltip />
                    <Radar name="Proficiency" dataKey="score" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-slate-500 text-center mt-20">No skill data available.</p>
              )}
            </div>
          </AppCard>
        </div>

        {/* Weak/Strong Topics */}
        <div className="lg:col-span-3">
          <AppCard className="h-full p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Action Items</h2>
            
            <h3 className="text-xs font-bold text-red-600 uppercase tracking-widest mb-3">Needs Attention</h3>
            <div className="space-y-4 mb-8">
              {dashboardData.weakTopics?.map((topic, i) => (
                <div key={i}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-slate-700">{topic.topic}</span>
                    <span className="text-sm font-bold text-red-600">{topic.score}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div className="bg-red-500 h-1.5 rounded-full" style={{ width: `${topic.score}%` }}></div>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-3">Your Strengths</h3>
            <div className="flex flex-wrap gap-2">
              {dashboardData.strongTopics?.map((topic, i) => (
                <AppBadge key={i} label={`${topic.topic} (${topic.score}%)`} color="success" />
              ))}
            </div>
          </AppCard>
        </div>

        {/* Recent & Recommended */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Recommended Practice */}
          {dashboardData.recommendedNextStep && (
            <AppCard className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white p-6 border-none shadow-emerald-500/20">
              <h2 className="text-lg font-bold mb-2">Recommended Next Step</h2>
              <p className="text-emerald-50 text-sm mb-4">
                Based on your recent performance, we recommend practicing {dashboardData.recommendedNextStep.topic} to boost your overall score.
              </p>
              <button 
                onClick={() => navigate('/student/practice')}
                className="w-full bg-white text-emerald-700 hover:bg-emerald-50 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <Play size={18} fill="currentColor" />
                Start Practice ({dashboardData.recommendedNextStep.xpReward} XP)
              </button>
            </AppCard>
          )}

          {/* Recent Assessments */}
          <AppCard className="flex-grow p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Assessments</h2>
            <div className="space-y-4">
              {dashboardData.recentAssessments?.map((item, idx) => (
                <div key={item.id} className="pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-semibold text-slate-900 text-sm truncate max-w-[180px]">{item.title}</p>
                    <span className={`font-bold text-sm ${item.score >= 80 ? 'text-emerald-600' : item.score >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                      {item.score}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span>{item.date}</span>
                    <span>{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={() => navigate('/student/results')} 
              className="w-full mt-4 text-sm font-semibold text-primary-600 hover:bg-primary-50 py-2 rounded-lg transition-colors"
            >
              View All History
            </button>
          </AppCard>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
