import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Pill, ArrowLeft } from 'lucide-react';
import { DemoBadge } from '../components/ui/Badge';

export function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white">
              <Pill className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-navy">MedLedger Pro</span>
            <DemoBadge />
          </Link>
          <Link
            to="/pharmacy/raj-medical"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Storefront
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <Outlet />
      </main>

      <footer className="py-4 text-center text-xs text-slate-400">
        Frontend Authentication Demo • No real credentials or backend APIs used
      </footer>
    </div>
  );
}
