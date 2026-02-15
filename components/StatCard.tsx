
import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: 'up' | 'down';
  trendValue?: string;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, color = 'bg-slate-800' }) => {
  return (
    <div className={`${color} rounded-xl p-5 border border-slate-700/50 shadow-lg hover:shadow-xl transition-all`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">{label}</span>
        <div className="text-slate-500 opacity-80">
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-white tracking-tight">
        {value}
      </div>
    </div>
  );
};
