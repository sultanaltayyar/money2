
import React from 'react';

interface SummaryCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  variant?: 'default' | 'success' | 'warning' | 'primary';
  icon?: React.ReactNode;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ label, value, subValue, variant = 'default', icon }) => {
  const themes = {
    default: {
      card: 'bg-white border-slate-100 text-slate-800',
      label: 'text-slate-500',
      icon: 'bg-slate-50 text-slate-400',
      gradient: 'from-slate-50/50 via-white to-slate-50/30'
    },
    success: {
      card: 'text-emerald-900 border-emerald-100 shadow-emerald-100/20',
      label: 'text-emerald-600',
      icon: 'bg-white/40 text-emerald-600',
      gradient: 'from-emerald-400/20 via-emerald-50 to-emerald-100/30'
    },
    warning: {
      card: 'text-amber-900 border-amber-100 shadow-amber-100/20',
      label: 'text-amber-600',
      icon: 'bg-white/40 text-amber-600',
      gradient: 'from-amber-400/20 via-amber-50 to-amber-100/30'
    },
    primary: {
      card: 'text-white border-indigo-400 shadow-indigo-200/40',
      label: 'text-indigo-100',
      icon: 'bg-white/20 text-white',
      gradient: 'from-indigo-600 via-indigo-500 to-indigo-700'
    }
  };

  const currentTheme = themes[variant];

  return (
    <div className={`relative group overflow-hidden p-6 rounded-[2rem] border transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 ${currentTheme.card} ${variant === 'primary' ? '' : 'bg-white'}`}>
      {/* Dynamic Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${currentTheme.gradient} opacity-100 z-0`}></div>
      
      {/* Animated Glow Effect */}
      <div className={`absolute -right-12 -top-12 w-32 h-32 rounded-full blur-3xl transition-transform duration-1000 group-hover:scale-150 opacity-20 z-0 ${variant === 'primary' ? 'bg-white' : 'bg-indigo-300'}`}></div>

      <div className="relative z-10 flex justify-between items-start">
        <div className="space-y-3">
          <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${currentTheme.label}`}>
            {label}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-black tracking-tighter leading-none">
              {value.toLocaleString()}
            </span>
            {subValue && <span className="text-xs font-bold opacity-60">{subValue}</span>}
          </div>
        </div>
        {icon && (
          <div className={`p-4 rounded-2xl backdrop-blur-md shadow-sm transform transition-all group-hover:rotate-6 group-hover:scale-110 duration-300 ${currentTheme.icon}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryCard;
