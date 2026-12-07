import React from 'react';

export const DashboardCard = ({
  title,
  value,
  change = '0%',
  trend = 'up',
  icon,
  onClick,
  cardClassName = 'bg-white border-slate-200/90 text-slate-900',
  titleClassName = 'text-slate-500',
  valueClassName = 'text-slate-900',
  badgeClassName
}) => {
  return (
    <div 
      onClick={onClick}
      className={`p-6 rounded-3xl border shadow-xs hover:shadow-md transition-all duration-300 ${cardClassName} ${onClick ? 'cursor-pointer hover:scale-[1.01]' : ''}`}
    >
      <div className="flex items-center justify-between mb-3">
        <p className={`text-xs font-bold uppercase tracking-wider ${titleClassName}`}>{title}</p>
        {icon && <div className="p-2 rounded-xl bg-white/70 shadow-xs">{icon}</div>}
      </div>
      <div className="flex items-end justify-between">
        <h3 className={`text-2xl md:text-3xl font-black tracking-tight font-mono tabular-nums ${valueClassName}`}>{value}</h3>
        <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full flex items-center space-x-1 ${
          badgeClassName || (
            trend === 'up' 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' 
              : 'bg-red-50 text-red-700 border border-red-200/60'
          )
        }`}>
          <span>{trend === 'up' ? '↑' : '↓'}</span>
          <span>{change}</span>
        </span>
      </div>
    </div>
  );
};

export default DashboardCard;
