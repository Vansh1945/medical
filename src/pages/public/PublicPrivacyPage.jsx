import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Card } from '../../components/ui/Card';
import { DemoBadge } from '../../components/ui/Badge';

export function PublicPrivacyPage() {
  const { activeTenant } = usePharmacy();
  const { profile } = activeTenant;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">Privacy Policy</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          {profile.name} — Frontend Demonstration Portal
        </p>
      </div>

      <Card className="space-y-5 text-sm text-slate-600 leading-relaxed">
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
          <ShieldCheck className="h-4 w-4" />
          Demo Data &amp; Privacy Commitment
        </div>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-navy">1. No Patient or Medical Data Collected</h2>
          <p>
            This portal is strictly a frontend software demonstration. It does not collect, store,
            or transmit patient health records, prescriptions, diagnostic reports, or payment card
            information.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-navy">2. Local Browser Storage Only</h2>
          <p>
            Any edits made inside the Admin Dashboard demonstration (such as sample medicine stock,
            batch updates, or website customization) are saved solely in your own browser’s{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">LocalStorage</code>{' '}
            and are never sent to an external server.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-navy">3. No Online Orders or Tracking</h2>
          <p>
            This public website is informational only. Walk-in dispensing and statutory prescription
            verification happen strictly in person at the pharmacy counter.
          </p>
        </section>
      </Card>
    </div>
  );
}
