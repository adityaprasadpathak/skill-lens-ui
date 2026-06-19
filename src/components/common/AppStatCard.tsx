import React from 'react';
import { AppCard } from './AppCard';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface AppStatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number; // percentage
  trendLabel?: string;
  color?: 'primary' | 'secondary' | 'warning' | 'error' | 'info' | 'success';
  delay?: number;
  className?: string;
}

export const AppStatCard: React.FC<AppStatCardProps> = ({
  title,
  value,
  icon,
  trend,
  trendLabel,
  color = 'primary',
  delay = 0,
  className = ''
}) => {
  
  const getColorClasses = (c: string) => {
    switch (c) {
      case 'primary': return 'text-primary-600 bg-primary-50';
      case 'secondary': return 'text-secondary-600 bg-secondary-50';
      case 'success': return 'text-emerald-600 bg-emerald-50';
      case 'warning': return 'text-amber-600 bg-amber-50';
      case 'error': return 'text-red-600 bg-red-50';
      case 'info': return 'text-blue-600 bg-blue-50';
      default: return 'text-primary-600 bg-primary-50';
    }
  };

  return (
    <AppCard 
      animate 
      hoverScale 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: 'easeOut' }}
      className={`p-6 h-full flex flex-col justify-between ${className}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl flex items-center justify-center ${getColorClasses(color)}`}>
          {icon}
        </div>
        {trend !== undefined && (
          <div className={`flex items-center px-2 py-1 rounded-lg text-xs font-bold ${trend >= 0 ? 'text-emerald-700 bg-emerald-100' : 'text-red-700 bg-red-100'}`}>
            {trend >= 0 ? <TrendingUp size={14} className="mr-1" /> : <TrendingDown size={14} className="mr-1" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div>
        <h3 className="text-3xl font-extrabold text-slate-900 mb-1">{value}</h3>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</p>
        {trendLabel && (
          <p className="text-xs text-slate-400 mt-2">{trendLabel}</p>
        )}
      </div>
    </AppCard>
  );
};
