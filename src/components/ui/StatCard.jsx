import React from 'react';

const TONE_CLASSES = {
  primary: 'bg-primary-50 text-primary',
  navy: 'bg-navy-50 text-navy',
  warning: 'bg-accent-50 text-accent-600',
  danger: 'bg-danger-50 text-danger',
  success: 'bg-emerald-50 text-emerald-600',
};

export function StatCard({ title, value, subtext, icon: Icon, tone = 'primary', trend }) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-card transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-navy tabular-nums tracking-tight">{value}</p>
        </div>
        {Icon && (
          <div className={`rounded-xl p-2.5 shrink-0 ${TONE_CLASSES[tone] || TONE_CLASSES.primary}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(subtext || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate">{subtext}</span>
          {trend && <span className="font-medium text-primary shrink-0">{trend}</span>}
        </div>
      )}
    </div>
  );
}
