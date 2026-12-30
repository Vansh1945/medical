import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const SEGMENT_LABELS = {
  admin: 'Admin Dashboard',
  pharmacies: 'Pharmacy Management',
  profile: 'Pharmacy Profile',
  licences: 'Drug Licences',
  pharmacists: 'Pharmacist Management',
  compliance: 'Compliance Overview',
  'medicine-master': 'Medicine Master',
  inventory: 'Inventory Management',
  batches: 'Batch Management',
  expiry: 'Expiry Management',
  'weekly-updates': 'Weekly Stock Updates',
  'stock-history': 'Stock Update History',
  pricing: 'Price Management',
  'public-publishing': 'Public Publishing',
  'qr-codes': 'QR Code',
  reports: 'Reports',
  users: 'User Management',
  leads: 'Lead Management',
  'audit-logs': 'Audit Logs',
  customization: 'Website Settings',
  preview: 'Website Preview',
};

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1 hover:text-navy transition-colors"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      {segments.map((seg, idx) => {
        const path = `/${segments.slice(0, idx + 1).join('/')}`;
        const label = SEGMENT_LABELS[seg] || seg;
        const isLast = idx === segments.length - 1;
        return (
          <React.Fragment key={path}>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            {isLast ? (
              <span className="font-semibold text-navy">{label}</span>
            ) : (
              <Link to={path} className="hover:text-navy transition-colors">
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
