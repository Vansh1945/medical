import React, { useMemo } from 'react';
import { ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { daysUntil, formatDate } from '../../utils/formatters';

const STATUS_BADGE = {
  Complete: 'success',
  Pending: 'warning',
  'Needs Attention': 'danger',
  'Not Verified': 'neutral',
  Expired: 'danger',
};

export function ComplianceOverviewPage() {
  const { activeTenant } = usePharmacy();
  const { profile, licences, pharmacists, medicines, publicSnapshot, slug } = activeTenant;

  const items = useMemo(() => {
    const primaryLic = licences[0];
    const hasExpiredLic = licences.some((l) => daysUntil(l.expiryDate) < 0);
    const hasExpiringLic = licences.some((l) => l.status !== 'Active' || daysUntil(l.expiryDate) <= 90);
    const activePharmacist = pharmacists.find((p) => p.activeStatus !== 'Inactive') || pharmacists[0];
    const hasPhoto = pharmacists.some((p) => Boolean(p.photoDataUrl));

    return [
      {
        label: 'Pharmacy Name',
        value: profile.name,
        status: profile.name ? 'Complete' : 'Not Verified',
      },
      {
        label: 'Drug Licence Number',
        value: primaryLic?.licenceNumber || 'Not Recorded',
        status: hasExpiredLic
          ? 'Expired'
          : !primaryLic
          ? 'Not Verified'
          : hasExpiringLic
          ? 'Needs Attention'
          : 'Complete',
      },
      {
        label: 'Licence Holder',
        value: primaryLic?.holderName || 'Not Specified',
        status: primaryLic?.holderName ? 'Complete' : 'Pending',
      },
      {
        label: 'Licensed Address',
        value: profile.address,
        status: profile.address ? 'Complete' : 'Needs Attention',
      },
      {
        label: 'Pharmacist Details',
        value: activePharmacist
          ? `${activePharmacist.name} (${activePharmacist.qualification})`
          : 'No active pharmacist',
        status: activePharmacist ? 'Complete' : 'Not Verified',
      },
      {
        label: 'Pharmacist Photograph',
        value: hasPhoto ? 'Uploaded locally' : 'Placeholder initials (Upload pending)',
        status: hasPhoto ? 'Complete' : 'Pending',
      },
      {
        label: 'Pharmacist Registration Number',
        value: activePharmacist?.registrationNumber || 'Not Recorded',
        status: activePharmacist?.registrationNumber ? 'Complete' : 'Not Verified',
      },
      {
        label: 'Public Medicine Stock',
        value: `${publicSnapshot?.medicines?.length || medicines.length} published SKUs`,
        status: publicSnapshot?.hasUnpublishedDraft ? 'Pending' : 'Complete',
      },
      {
        label: 'Last Weekly Stock Update',
        value: formatDate(profile.lastStockAudit),
        status: profile.lastStockAudit ? 'Complete' : 'Pending',
      },
      {
        label: 'QR Code',
        value: `/pharmacy/${slug} QR ready`,
        status: 'Complete',
      },
      {
        label: 'Public Website Availability',
        value: `/pharmacy/${slug} (${publicSnapshot?.status || 'Published'})`,
        status: activeTenant.active !== false ? 'Complete' : 'Needs Attention',
      },
    ];
  }, [activeTenant, profile, licences, pharmacists, medicines, publicSnapshot, slug]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compliance Overview"
        description="Structured readiness view across store identity, licences, pharmacists, and public disclosures (DEMO ONLY)"
        showDemoBadge
      />

      <DemoDisclaimerBanner />

      <Card>
        <CardHeader
          title="Demo Compliance Checklist"
          subtitle="A completed frontend checklist does NOT represent official government verification or legal certification."
          action={<DemoBadge />}
        />

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {items.map((row) => (
            <div
              key={row.label}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {row.label}
                </p>
                <p className="text-sm font-semibold text-navy mt-1 break-words">{row.value}</p>
              </div>
              <Badge variant={STATUS_BADGE[row.status] || 'neutral'} dot className="shrink-0">
                {row.status}
              </Badge>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0" />
            DEMO ONLY — Sample data for frontend software demonstration.
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            Synced with LocalStorage
          </span>
        </div>
      </Card>
    </div>
  );
}
