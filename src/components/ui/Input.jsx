import React from 'react';

const baseInput =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary disabled:bg-slate-50 disabled:text-slate-500';

export function Input({ label, error, hint, required, className = '', id, ...props }) {
  const inputId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-medium text-slate-700">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={`${baseInput} ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-slate-200'}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export function Select({ label, error, hint, required, options = [], className = '', id, children, ...props }) {
  const selectId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-xs font-medium text-slate-700">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={`${baseInput} ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-slate-200'}`}
        {...props}
      >
        {children ||
          options.map((opt) => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
      </select>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export function Textarea({ label, error, hint, required, className = '', id, rows = 3, ...props }) {
  const areaId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={areaId} className="mb-1.5 block text-xs font-medium text-slate-700">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        rows={rows}
        className={`${baseInput} ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-slate-200'}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
