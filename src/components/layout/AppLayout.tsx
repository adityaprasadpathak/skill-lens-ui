import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAppStore } from '../../store/useAppStore';
import { AnimatePresence } from 'framer-motion';
import { PageTransition } from '../common/PageTransition';

const AppLayout = () => {
  const { sidebarOpen } = useAppStore();
  const location = useLocation();

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 font-sans">
      <Header />
      <Sidebar />
      
      <main className={`flex-grow p-4 pt-24 md:p-8 md:pt-28 transition-all duration-300 ease-in-out ${sidebarOpen ? 'sm:ml-[260px]' : 'ml-0'}`}>
        <div className="max-w-7xl mx-auto h-full">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
