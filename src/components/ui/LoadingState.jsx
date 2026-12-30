import React from 'react';

export function LoadingState({ label = 'Loading pharmacy data...' }) {
  return (
    <div className="space-y-4 py-6" aria-busy="true" aria-label={label}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5">
            <div className="h-3 w-24 rounded bg-slate-200" />
            <div className="mt-4 h-7 w-16 rounded bg-slate-200" />
          </div>
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white p-5">
        <div className="h-4 w-48 rounded bg-slate-200" />
        <div className="mt-4 space-y-3">
          <div className="h-8 w-full rounded bg-slate-100" />
          <div className="h-8 w-full rounded bg-slate-100" />
          <div className="h-8 w-full rounded bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
