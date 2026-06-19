import React from 'react';

type AppBadgeProps = {
  label: React.ReactNode;
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' | 'default';
  dot?: boolean;
  className?: string;
  icon?: React.ReactNode;
};

export const AppBadge: React.FC<AppBadgeProps> = ({ 
  label, 
  color = 'default', 
  dot = false,
  className = '',
  icon
}) => {
  const getColorClasses = (c: string) => {
    switch (c) {
      case 'primary': return 'bg-primary-100 text-primary-700';
      case 'secondary': return 'bg-secondary-100 text-secondary-700';
      case 'error': return 'bg-red-100 text-red-700';
      case 'info': return 'bg-blue-100 text-blue-700';
      case 'success': return 'bg-emerald-100 text-emerald-700';
      case 'warning': return 'bg-amber-100 text-amber-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold ${getColorClasses(color)} ${className}`}>
      {icon && <span className="mr-1.5">{icon}</span>}
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5" />}
      {label}
    </div>
  );
};
