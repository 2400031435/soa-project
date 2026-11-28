import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend, 
  trendValue, 
  color = 'emerald',
  badgeText
}) {
  const colorStyles = {
    emerald: 'from-emerald-500/10 to-teal-500/5 text-emerald-400 border-emerald-500/20 shadow-glow-emerald',
    amber: 'from-amber-500/10 to-yellow-500/5 text-amber-400 border-amber-500/20 shadow-glow-amber',
    rose: 'from-rose-500/10 to-red-500/5 text-rose-400 border-rose-500/20 shadow-glow-rose',
    blue: 'from-blue-500/10 to-cyan-500/5 text-blue-400 border-blue-500/20',
    purple: 'from-purple-500/10 to-indigo-500/5 text-purple-400 border-purple-500/20',
  };

  const iconStyles = {
    emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    amber: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    rose: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  };

  return (
    <div className={`p-4 rounded-2xl bg-gradient-to-br glass-card border transition-all duration-300 hover:translate-y-[-2px] ${colorStyles[color] || colorStyles.emerald}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold tracking-wide text-gray-300 uppercase font-sans">
          {title}
        </span>
        <div className={`p-2 rounded-xl border ${iconStyles[color] || iconStyles.emerald}`}>
          <Icon className="w-5 h-5 stroke-[2.2]" />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight font-sans">
          {value}
        </h3>
        
        {badgeText && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-gray-200 border border-white/10">
            {badgeText}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-gray-800/60">
        <span className="text-gray-400 text-[11px] truncate max-w-[140px]">
          {subtitle}
        </span>
        {trendValue && (
          <div className={`flex items-center gap-1 font-medium ${trend === 'up' ? 'text-emerald-400' : 'text-rose-400'}`}>
            {trend === 'up' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            <span>{trendValue}</span>
          </div>
        )}
      </div>
    </div>
  );
}
