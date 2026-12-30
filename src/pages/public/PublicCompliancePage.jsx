import React from 'react';
import { FileBadge2, UserCheck, Building2, Clock, Phone } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatDate } from '../../utils/formatters';

export function PublicCompliancePage() {
  const { activeTenant } = usePharmacy();
  const { profile, licences, pharmacists } = activeTenant;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold text-navy">Licences &amp; Pharmacist Duty Roster</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Transparency overview for {profile.name} ({profile.city}, {profile.state})
        </p>
      </div>

      <DemoDisclaimerBanner />

      {/* Store Identity */}
      <Card>
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-primary-50 p-2.5 text-primary shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 text-sm">
            <div>
              <p className="text-xs text-slate-400 uppercase font-semibold">Pharmacy Name</p>
              <p className="font-semibold text-navy mt-0.5">{profile.name}</p>
              <p className="text-xs text-slate-500 mt-1">{profile.address}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-semibold">Tax &amp; Store IDs (Demo)</p>
              <p className="font-mono text-xs text-navy mt-1">GSTIN: {profile.gstin}</p>
              <p className="font-mono text-xs text-slate-500 mt-0.5">PAN: {profile.pan}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-semibold">Store Hours</p>
              <p className="text-xs text-navy mt-1 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" /> {profile.timings}
              </p>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-primary" /> {profile.phone}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Drug Licences */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy flex items-center gap-2">
            <FileBadge2 className="h-5 w-5 text-primary" />
            Sample Drug &amp; Facility Licences
          </h2>
          <DemoBadge />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {licences.map((lic) => (
            <Card key={lic.id} className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-navy">{lic.formType}</h3>
                  <p className="font-mono text-xs text-primary-700 mt-0.5">{lic.licenceNumber}</p>
                </div>
                <Badge variant={lic.status === 'Active' ? 'success' : 'warning'}>
                  {lic.status} (Demo)
                </Badge>
              </div>
              <p className="text-xs text-slate-600">{lic.notes}</p>
              <div className="pt-2 border-t border-slate-100 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                <span>Authority: {lic.authority}</span>
                <span>Valid till: {formatDate(lic.expiryDate)}</span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Pharmacists */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-primary" />
            Registered Pharmacists
          </h2>
          <DemoBadge />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pharmacists.map((ph) => (
            <Card key={ph.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-navy">{ph.name}</h3>
                  <p className="text-xs text-slate-500">{ph.role}</p>
                </div>
                <Badge variant={ph.onDuty ? 'success' : 'neutral'} dot>
                  {ph.onDuty ? 'On Duty' : 'Off Shift'}
                </Badge>
              </div>
              <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                <p>Qualification: {ph.qualification}</p>
                <p>
                  Council Reg: <span className="font-mono text-navy">{ph.registrationNumber}</span>
                </p>
                <p className="text-slate-400">{ph.council}</p>
                <p className="text-slate-500">Shift: {ph.shift}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
