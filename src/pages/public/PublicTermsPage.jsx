import React from 'react';
import { FileText } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Card } from '../../components/ui/Card';
import { DemoBadge } from '../../components/ui/Badge';

export function PublicTermsPage() {
  const { activeTenant } = usePharmacy();
  const { profile } = activeTenant;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">Terms &amp; Conditions</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          {profile.name} — Informational Storefront Terms
        </p>
      </div>

      <Card className="space-y-5 text-sm text-slate-600 leading-relaxed">
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
          <FileText className="h-4 w-4" />
          Demonstration Portal Terms
        </div>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-navy">1. Fictional Demo Data</h2>
          <p>
            All drug licence numbers, pharmacist council registrations, medicine prices, and batch
            quantities displayed on this website are fictional <strong>DEMO DATA</strong> created to
            showcase pharmacy management software capabilities. They do not constitute legal or
            regulatory verification.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-navy">2. No Online Medicine Sales</h2>
          <p>
            This website does not offer e-commerce checkout, online payments, prescription uploads,
            or home delivery. Schedule H and Schedule H1 medicines are dispensed strictly against a
            valid physical prescription presented at the store counter.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-navy">3. Price &amp; Availability Notice</h2>
          <p>
            Displayed MRP and stock availability are indicative demo snapshots. Actual batch MRP
            printed on the physical strip/pack at the counter always prevails.
          </p>
        </section>
      </Card>
    </div>
  );
}
