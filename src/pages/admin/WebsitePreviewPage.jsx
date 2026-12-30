import React, { useState } from 'react';
import { Monitor, Tablet, Smartphone, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePharmacy } from '../../context/PharmacyContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';

export function WebsitePreviewPage() {
  const { activeTenant } = usePharmacy();
  const [viewport, setViewport] = useState('desktop');

  const widthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
      ? 'max-w-[768px]'
      : 'max-w-full';

  const targetUrl = `/pharmacy/${activeTenant.slug}`;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pharmacy Website Preview"
        description={`Live responsive preview of ${activeTenant.profile.name}'s public portal`}
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
              {[
                { key: 'desktop', icon: Monitor, label: 'Desktop' },
                { key: 'tablet', icon: Tablet, label: 'Tablet' },
                { key: 'mobile', icon: Smartphone, label: 'Mobile' },
              ].map((v) => {
                const Icon = v.icon;
                return (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => setViewport(v.key)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      viewport === v.key
                        ? 'bg-navy text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{v.label}</span>
                  </button>
                );
              })}
            </div>
            <Link to={targetUrl}>
              <Button size="sm" icon={ExternalLink}>
                Open Full Screen
              </Button>
            </Link>
          </div>
        }
      />

      <div className="rounded-2xl border border-slate-200 bg-slate-200/70 p-2.5 sm:p-4 flex justify-center overflow-x-auto">
        <div
          className={`w-full ${widthClass} transition-all duration-200 rounded-xl overflow-hidden border border-slate-300 bg-white shadow-elevated`}
        >
          <div className="h-8 bg-slate-100 border-b border-slate-200 px-3 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 font-mono text-[11px] text-slate-500 truncate">
              {targetUrl}
            </span>
          </div>
          <iframe
            title="Public Pharmacy Website Preview"
            src={targetUrl}
            className="w-full h-[680px] border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
