import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, TrendingUp, CheckCircle, BrainCircuit } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 overflow-hidden relative text-slate-900 font-sans">
      {/* Background Gradient Mesh */}
      <div className="absolute inset-0 z-0 overflow-hidden" style={{ background: 'radial-gradient(circle at 15% 50%, rgba(79, 70, 229, 0.08), transparent 25%), radial-gradient(circle at 85% 30%, rgba(6, 182, 212, 0.08), transparent 25%)' }}>
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[10%] left-[-10%] w-[50vw] h-[50vw] rounded-full blur-[60px]"
          style={{ background: 'radial-gradient(circle, rgba(79, 70, 229, 0.1) 0%, transparent 70%)' }}
        />
        <motion.div
          animate={{ scale: [1, 1.5, 1], rotate: [0, -90, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full blur-[80px]"
          style={{ background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%)' }}
        />
      </div>

      {/* Sticky Navigation Bar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md border-b border-slate-200 py-4' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-secondary-500 flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
              <Sparkles size={20} />
            </div>
            <span className="font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-500">
              SkillLens
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Assessments', 'Analytics', 'Pricing'].map((item) => (
              <a key={item} href="#" className="text-sm font-semibold text-slate-600 hover:text-primary-600 transition-colors">
                {item}
              </a>
            ))}
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/login')} className="hidden sm:block text-sm font-bold text-slate-700 hover:text-primary-600 transition-colors">
              Login
            </button>
            <button onClick={() => navigate('/register')} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-full shadow-lg shadow-slate-900/20 transition-all active:scale-95">
              Start Free Trial
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 pt-40 pb-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Text Column */}
          <div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 border border-primary-100 text-primary-700 mb-8 shadow-sm">
                <BrainCircuit size={16} />
                <span className="text-xs font-bold tracking-widest uppercase">AI-Powered Assessment Platform</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-8 text-slate-900">
                Measure Skills. <br />
                <span className="text-slate-400">Discover Talent.</span> <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-500">
                  Build High-Performing Teams.
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-slate-600 font-medium leading-relaxed mb-10 max-w-xl">
                AI-powered assessments that help organizations evaluate technical, analytical, and professional skills with absolute precision and confidence.
              </p>
              
              <div className="flex flex-wrap items-center gap-4">
                <button onClick={() => navigate('/register')} className="px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white text-lg font-bold rounded-xl shadow-xl shadow-primary-500/30 transition-all active:scale-95">
                  Start Free Trial
                </button>
                <button className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-200 text-lg font-bold rounded-xl shadow-sm transition-all active:scale-95">
                  Book Demo
                </button>
              </div>
            </motion.div>
          </div>

          {/* Right Visual Column */}
          <div className="relative perspective-[1000px]">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, rotateY: 10 }} 
              animate={{ opacity: 1, scale: 1, rotateY: 0 }} 
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative z-10"
            >
              {/* Main Mockup Card */}
              <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-3xl shadow-2xl shadow-slate-200/50 overflow-hidden">
                <div className="border-b border-slate-100 p-4 flex items-center gap-2 bg-white/50">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                </div>
                
                <div className="p-8">
                  <h3 className="font-bold text-xl mb-6 text-slate-800">Organization Analytics</h3>
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="p-4 rounded-2xl bg-primary-50 border border-primary-100">
                      <span className="text-xs font-bold text-primary-600/70 block mb-2 uppercase tracking-wide">Total Assessments</span>
                      <div className="flex justify-between items-end">
                        <span className="text-3xl font-extrabold text-primary-900">1,248</span>
                        <span className="flex items-center text-emerald-600 font-bold text-sm"><TrendingUp size={16} className="mr-1" /> +14%</span>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-secondary-50 border border-secondary-100">
                      <span className="text-xs font-bold text-secondary-600/70 block mb-2 uppercase tracking-wide">Average Score</span>
                      <div className="flex justify-between items-end">
                        <span className="text-3xl font-extrabold text-secondary-900">76%</span>
                        <span className="flex items-center text-emerald-600 font-bold text-sm"><TrendingUp size={16} className="mr-1" /> +5%</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-sm mb-4 text-slate-800 uppercase tracking-wide">Top Candidates</h4>
                    {[
                      { name: 'Sarah Jenkins', role: 'Senior Frontend Engineer', score: 98, color: 'bg-primary-600' },
                      { name: 'David Chen', role: 'Backend Developer', score: 95, color: 'bg-secondary-500' }
                    ].map((c, i) => (
                      <div key={i} className="flex items-center p-3 mb-2 rounded-xl border border-slate-100 bg-white">
                        <div className={`w-10 h-10 rounded-full ${c.color} flex items-center justify-center text-white font-bold mr-4`}>
                          {c.name.charAt(0)}
                        </div>
                        <div className="flex-grow">
                          <p className="font-bold text-sm text-slate-900">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.role}</p>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">
                          {c.score}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating Element 1 */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-10 -right-10 z-20"
              >
                <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl p-4 shadow-xl shadow-emerald-500/20 text-white w-64">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles size={16} />
                    <span className="font-bold text-sm">AI Skill Gap Detected</span>
                  </div>
                  <p className="text-xs font-medium text-emerald-50">Recommend advanced React training based on assessment.</p>
                </div>
              </motion.div>

              {/* Floating Element 2 */}
              <motion.div
                animate={{ y: [0, 15, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-10 -left-10 z-20"
              >
                <div className="bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-slate-100 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center">
                    <CheckCircle size={24} />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900">Proctored Assessment</p>
                    <p className="text-xs text-slate-500 font-medium">Identity Verified Successfully</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
