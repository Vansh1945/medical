import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, Menu, KeyRound, LogOut } from 'lucide-react';
import { DemoBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { useToast } from '../../context/ToastContext';

export function HeaderNav({ activeTenant, currentDemoRole, onOpenMobileMenu }) {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleDemoLogout = () => {
    addToast({
      title: 'Demo Session Ended',
      description: 'Returned to DEMO ACCESS role selection.',
      variant: 'info',
    });
    navigate('/auth/login');
  };
  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-navy truncate">
              {activeTenant.profile.name}
            </p>
            <DemoBadge className="hidden sm:inline-flex" />
          </div>
          <p className="text-xs text-slate-500 truncate">
            {activeTenant.profile.city}, {activeTenant.profile.state} • Last Audit:{' '}
            {activeTenant.profile.lastStockAudit}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {currentDemoRole && (
          <Link
            to="/auth/login"
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-slate-200 transition-colors"
            title="Active Demo Role — click to switch"
          >
            <KeyRound className="h-3.5 w-3.5 text-primary" />
            {currentDemoRole}
          </Link>
        )}
        <Link to={`/pharmacy/${activeTenant.slug}`}>
          <Button variant="secondary" size="sm" icon={ExternalLink}>
            <span className="hidden sm:inline">Public Website</span>
            <span className="sm:hidden">Public</span>
          </Button>
        </Link>
        <Button variant="ghost" size="sm" icon={LogOut} onClick={handleDemoLogout}>
          <span className="hidden sm:inline">Demo Logout</span>
        </Button>
      </div>
    </header>
  );
}
