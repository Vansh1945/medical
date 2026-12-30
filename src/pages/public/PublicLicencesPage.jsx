import React from 'react';
import { FileBadge2, MapPin, Calendar, User, Building2 } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Card } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatDate } from '../../utils/formatters';

export function PublicLicencesPage() {
  const { activeTenant } = usePharmacy();
  const pub = activeTenant.publicSnapshot || activeTenant;
  const { profile, licences } = pub;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">Pharmacy Licence Details</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Sample drug and facility licence records for {profile.name}
        </p>
      </div>

      <DemoDisclaimerBanner />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {licences.map((lic) => (
          <Card key={lic.id} className="space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-primary-50 p-2.5 text-primary shrink-0">
                  <FileBadge2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-navy">{lic.formType}</h2>
                  <p className="font-mono text-sm font-semibold text-primary mt-0.5">
                    {lic.licenceNumber}
                  </p>
                </div>
              </div>
              <Badge variant={lic.status === 'Active' ? 'success' : 'warning'} dot>
                {lic.status} (Demo)
              </Badge>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-start gap-2.5">
                <Building2 className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-xs">Pharmacy Name</span>
                  <span className="font-medium text-navy">{profile.name}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <User className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-xs">Licence Holder</span>
                  <span className="font-medium text-navy">{lic.holderName || profile.name}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-xs">Licensed Premises Address</span>
                  <span className="text-slate-600">{profile.address}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs border border-slate-100">
              <div>
                <span className="text-slate-400 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Issue Date
                </span>
                <span className="font-semibold text-navy mt-0.5 block">
                  {formatDate(lic.issuedDate)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Validity Until
                </span>
                <span className="font-semibold text-navy mt-0.5 block">
                  {formatDate(lic.expiryDate)}
                </span>
              </div>
            </div>

            {lic.notes && <p className="text-xs text-slate-500">{lic.notes}</p>}
          </Card>
        ))}
      </div>
    </div>
  );
}
