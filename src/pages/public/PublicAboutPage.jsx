import React from 'react';
import { Building2, ShieldCheck, ThermometerSnowflake, ClipboardCheck, UserCheck } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Card } from '../../components/ui/Card';
import { DemoBadge } from '../../components/ui/Badge';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatDate } from '../../utils/formatters';

export function PublicAboutPage() {
  const { activeTenant } = usePharmacy();
  const pub = activeTenant.publicSnapshot || activeTenant;
  const { profile, pharmacists, medicines, customization } = pub;

  const pillars = [
    {
      icon: UserCheck,
      title: 'Qualified Pharmacist Supervision',
      desc: 'Counter dispensing is overseen by registered pharmacists with active state council credentials.',
    },
    {
      icon: ThermometerSnowflake,
      title: 'Cold-Chain & Storage Discipline',
      desc: 'Dedicated 2°C–8°C chiller monitoring for insulin, vaccines, and temperature-sensitive biologics.',
    },
    {
      icon: ClipboardCheck,
      title: 'Weekly Stock & FEFO Audits',
      desc: 'First-Expired-First-Out shelf rotation and weekly physical stock reconciliations.',
    },
    {
      icon: ShieldCheck,
      title: 'Transparent MRP Billing',
      desc: 'Clear printed MRP, batch numbers, and HSN/GST details on every walk-in counter bill.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">About {profile.name}</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          {profile.tagline} • Serving {profile.city}, {profile.state} since {profile.established}
        </p>
      </div>

      <DemoDisclaimerBanner compact />

      <Card className="p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Building2 className="h-4 w-4" />
              Store Overview
            </div>
            <h2 className="text-xl font-bold text-navy">
              Community Healthcare &amp; Transparent Dispensing
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {customization.aboutText ||
                `${profile.name} is a neighbourhood ${profile.type.toLowerCase()} located at ${profile.address}. This public portal gives patients and families a transparent view of our in-store medicine availability, MRP pricing, registered pharmacist duty hours, and sample compliance records before visiting our counter.`}
            </p>
          </div>
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-center">
              <p className="text-2xl font-bold text-navy tabular-nums">{profile.established}</p>
              <p className="text-xs text-slate-500 mt-0.5">Established</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-center">
              <p className="text-2xl font-bold text-navy tabular-nums">{medicines.length}+</p>
              <p className="text-xs text-slate-500 mt-0.5">Tracked SKUs</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-center">
              <p className="text-2xl font-bold text-navy tabular-nums">{pharmacists.length}</p>
              <p className="text-xs text-slate-500 mt-0.5">Pharmacists</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-center">
              <p className="text-xs font-bold text-primary">{formatDate(profile.lastStockAudit)}</p>
              <p className="text-xs text-slate-500 mt-1">Last Stock Audit</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <Card key={p.title} className="flex items-start gap-4">
              <div className="rounded-xl bg-primary-50 p-3 text-primary shrink-0">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-navy">{p.title}</h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
