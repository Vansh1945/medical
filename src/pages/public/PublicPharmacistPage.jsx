import React from 'react';
import { UserCheck, Award, Clock, ShieldCheck } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Card } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatDate } from '../../utils/formatters';

export function PublicPharmacistPage() {
  const { activeTenant } = usePharmacy();
  const pub = activeTenant.publicSnapshot || activeTenant;
  const { profile, pharmacists } = pub;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">Registered Pharmacists</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Qualified pharmacy professionals overseeing dispensing at {profile.name}
        </p>
      </div>

      <DemoDisclaimerBanner compact />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {pharmacists.map((ph) => {
          const initials = ph.name
            .replace(/^Dr\.\s+/i, '')
            .split(' ')
            .map((n) => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          return (
            <Card key={ph.id} className="flex flex-col justify-between gap-4">
              <div>
                {/* Pharmacist Portrait Header */}
                <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                  {ph.photoDataUrl ? (
                    <img
                      src={ph.photoDataUrl}
                      alt={ph.name}
                      className="h-16 w-16 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
                    />
                  ) : (
                    <div
                      className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-navy flex items-center justify-center text-white text-lg font-bold shadow-sm shrink-0"
                      aria-label={`Portrait placeholder for ${ph.name}`}
                    >
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-navy truncate">{ph.name}</h2>
                    </div>
                    <p className="text-xs font-medium text-primary mt-0.5">{ph.role}</p>
                    <div className="mt-1.5">
                      <Badge variant={ph.onDuty ? 'success' : 'neutral'} dot>
                        {ph.onDuty ? 'Currently On Duty' : 'Off Shift'}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Registration & Professional Info */}
                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-400 inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Reg. Number
                    </span>
                    <span className="font-mono font-semibold text-navy">
                      {ph.registrationNumber}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-400">Pharmacy Council</span>
                    <span className="font-medium text-navy text-right">{ph.council}</span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-400">Registration Status</span>
                    <Badge variant="primary">Active (Demo)</Badge>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-400">Valid Until</span>
                    <span className="font-medium text-navy">{formatDate(ph.validUntil)}</span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <p className="text-slate-600 flex items-center gap-1.5">
                      <Award className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span>
                        <strong>Qualification:</strong> {ph.qualification}
                      </span>
                    </p>
                    <p className="text-slate-600 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span>
                        <strong>Duty Shift:</strong> {ph.shift}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <UserCheck className="h-3.5 w-3.5 text-primary" />
                  In-person counter supervision
                </span>
                <DemoBadge />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
