import React from 'react';

export const CardSkeleton = () => (
  <div className="p-4 border border-slate-200 rounded-xl bg-white shadow-sm animate-pulse">
    <div className="h-[140px] bg-slate-200 rounded-lg mb-4 w-full"></div>
    <div className="h-6 bg-slate-200 rounded-md w-[60%] mb-3"></div>
    <div className="h-4 bg-slate-200 rounded-md w-[40%] mb-2"></div>
    <div className="h-4 bg-slate-200 rounded-md w-[80%]"></div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-4 mt-4 animate-pulse">
    <div className="h-12 bg-slate-200 rounded-lg w-full"></div>
    {[...Array(rows)].map((_, i) => (
      <div key={i} className="h-10 bg-slate-100 rounded-lg w-full"></div>
    ))}
  </div>
);
