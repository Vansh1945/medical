import React from 'react';

const VARIANT_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  primary: 'bg-primary-50 text-primary-700 border-primary-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-accent-50 text-accent-600 border-amber-200',
  danger: 'bg-danger-50 text-danger-700 border-red-200',
  navy: 'bg-navy-50 text-navy-800 border-navy-100',
};

export function Badge({ children, variant = 'neutral', className = '', dot = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            variant === 'success'
              ? 'bg-emerald-500'
              : variant === 'danger'
              ? 'bg-danger'
              : variant === 'warning'
              ? 'bg-accent'
              : variant === 'primary'
              ? 'bg-primary'
              : 'bg-slate-400'
          }`}
        />
      )}
      {children}
    </span>
  );
}

export function DemoBadge({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-800 ${className}`}
      title="Sample demonstration record — not legally verified"
    >
      DEMO DATA
    </span>
  );
}
