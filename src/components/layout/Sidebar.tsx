import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import {
  LayoutDashboard,
  FileText,
  Library,
  BarChart2,
  Users,
  Building,
  History,
  CreditCard,
  Settings,
  CheckCircle,
  Activity,
  UserCheck,
  Dumbbell
} from 'lucide-react';

const Sidebar = () => {
  const { sidebarOpen } = useAppStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const getMenuLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case 'STUDENT':
        return [
          { text: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/student/dashboard' },
          { text: 'Assessments', icon: <FileText size={20} />, path: '/student/assessments' },
          { text: 'Results', icon: <BarChart2 size={20} />, path: '/student/results' },
          { text: 'Practice Weak Areas', icon: <Dumbbell size={20} />, path: '/student/practice' },
        ];
      case 'INSTRUCTOR':
        return [
          { text: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/instructor/dashboard' },
          { text: 'Students', icon: <Users size={20} />, path: '/instructor/students' },
          { text: 'Assessments', icon: <FileText size={20} />, path: '/instructor/assessments' },
        ];
      case 'ORG_ADMIN':
        return [
          { text: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/org/dashboard' },
          { text: 'Assessments', icon: <FileText size={20} />, path: '/org/assessments' },
          { text: 'Question Bank', icon: <Library size={20} />, path: '/org/questions' },
          { text: 'Instructors', icon: <UserCheck size={20} />, path: '/org/instructors' },
        ];
      case 'SUPER_ADMIN':
        return [
          { text: 'Organizations', icon: <Building size={20} />, path: '/admin/organizations' },
          { text: 'Users', icon: <Users size={20} />, path: '/admin/users' },
          { text: 'Assessments', icon: <FileText size={20} />, path: '/admin/assessments' },
          { text: 'Question Approval', icon: <CheckCircle size={20} />, path: '/admin/questions/approval' },
          { text: 'System Config', icon: <Settings size={20} />, path: '/admin/config' },
          { text: 'Analytics', icon: <Activity size={20} />, path: '/admin/analytics' },
          { text: 'Audit Logs', icon: <History size={20} />, path: '/admin/audit-logs' },
        ];
      default:
        return [];
    }
  };

  const menuLinks = getMenuLinks();

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen bg-white border-r border-slate-200 transition-all duration-300 ease-in-out ${
        sidebarOpen ? 'w-[260px] translate-x-0' : 'w-0 -translate-x-full'
      } overflow-y-auto`}
    >
      <div className="h-16 flex items-center px-6 border-b border-slate-200 sticky top-0 bg-white z-10">
        <div className="w-8 h-8 rounded bg-gradient-to-br from-primary-600 to-secondary-500 flex items-center justify-center text-white font-bold">
          S
        </div>
        <span className="ml-3 font-bold text-lg text-slate-900 tracking-tight">SkillLens</span>
      </div>

      <div className="py-4">
        <ul className="space-y-1">
          {menuLinks.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <li key={item.text} className="px-3">
                <button
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className={`mr-3 ${isActive ? 'text-white' : 'text-slate-400'}`}>
                    {item.icon}
                  </span>
                  {item.text}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;
