import React from 'react';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';

type AppCardProps = {
  animate?: boolean;
  hoverScale?: boolean;
  className?: string;
} & HTMLMotionProps<"div">;

export const AppCard: React.FC<AppCardProps> = ({ 
  children, 
  animate = false, 
  hoverScale = false, 
  className = '',
  ...props 
}) => {
  const baseClasses = `bg-white rounded-2xl shadow-sm border border-slate-200/60 ${className}`;
  
  if (!animate && !hoverScale) {
    return <div className={baseClasses} {...props as any}>{children}</div>;
  }

  return (
    <motion.div
      {...props}
      initial={animate ? { opacity: 0, y: 20 } : undefined}
      animate={animate ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      whileHover={hoverScale ? { y: -4, boxShadow: '0 12px 30px rgba(0,0,0,0.08)' } : undefined}
      className={baseClasses}
    >
      {children}
    </motion.div>
  );
};
