import React from 'react';

const VARIANTS = {
  primary:
    'bg-primary text-white hover:bg-primary-700 focus-visible:ring-primary shadow-sm border border-transparent',
  navy:
    'bg-navy text-white hover:bg-navy-700 focus-visible:ring-navy shadow-sm border border-transparent',
  secondary:
    'bg-white text-navy border border-slate-200 hover:bg-slate-50 hover:border-slate-300 focus-visible:ring-slate-300 shadow-sm',
  ghost:
    'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-navy border border-transparent',
  danger:
    'bg-danger text-white hover:bg-danger-700 focus-visible:ring-danger shadow-sm border border-transparent',
  outlineDanger:
    'bg-white text-danger border border-red-200 hover:bg-danger-50 focus-visible:ring-danger',
};

const SIZES = {
  xs: 'min-h-[32px] sm:min-h-[28px] px-2.5 text-xs rounded-md',
  sm: 'min-h-[36px] sm:min-h-[32px] px-3 text-xs rounded-lg',
  md: 'min-h-[40px] sm:min-h-[36px] px-4 text-sm rounded-lg',
  lg: 'min-h-[44px] px-5 text-sm rounded-xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  iconRight: IconRight,
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4 shrink-0" />}
      {children}
      {IconRight && <IconRight className="h-4 w-4 shrink-0" />}
    </button>
  );
}
