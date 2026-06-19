import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Sun, Moon, Bell, User, LogOut } from 'lucide-react';

const Header = () => {
  const { toggleSidebar, sidebarOpen, toggleTheme, themeMode } = useAppStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className={`fixed top-0 right-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 transition-all duration-300 ease-in-out flex items-center justify-between px-4 sm:px-6 w-full ${sidebarOpen ? 'sm:w-[calc(100%-260px)]' : 'w-full'}`}>
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="sm:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <Menu size={24} />
        </button>

        {/* Global Search */}
        <div className="hidden md:flex items-center relative">
          <Search size={18} className="absolute left-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search across your organization..."
            className="w-80 pl-10 pr-4 py-2 bg-slate-100 hover:bg-slate-200 focus:bg-white border border-transparent focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 rounded-lg text-sm transition-all outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button onClick={toggleTheme} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors relative">
          {themeMode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors relative">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-600 text-white font-bold border-2 border-white shadow-sm hover:ring-2 hover:ring-primary-500/30 transition-all"
          >
            {user?.name ? user.name.charAt(0).toUpperCase() : <User size={20} />}
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)}></div>
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 z-50 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-2 border-b border-slate-100 mb-1">
                  <p className="font-bold text-sm text-slate-900">{user?.name || 'User'}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
                >
                  <User size={16} /> Profile & Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                >
                  <LogOut size={16} /> Log Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
