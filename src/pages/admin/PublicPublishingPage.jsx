import React from 'react';
import { Link } from 'react-router-dom';
import {
  Globe,
  CheckCircle2,
  Clock,
  Send,
  ExternalLink,
  ShieldAlert,
  Building2,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { ROLE_PERMISSIONS, normalizeDemoRole } from '../../data/rbacConfig';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Input';
import { formatDateTime } from '../../utils/formatters';

export function PublicPublishingPage() {
  const {
    activeTenant,
    currentDemoRole,
    updateProfile,
    submitPublicForApproval,
    publishPublicSnapshot,
  } = usePharmacy();
  const { addToast } = useToast();

  const role = normalizeDemoRole(currentDemoRole);
  const canPublish = ROLE_PERMISSIONS[role]?.canPublishPublicData;
  const { profile, licences, pharmacists, medicines, publicSnapshot } = activeTenant;

  const isHospital = profile.pharmacyType === 'Hospital-Based Pharmacy';
  const showHospitalPrices =
    isHospital && profile.hospitalDisclosureApplicable && profile.hospitalDisclosureApproved;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Public Information &amp; Publishing"
        description="Control Draft, Pending Approval, and Published public data states (DEMO ONLY)"
        showDemoBadge
        actions={
          <Link to={`/pharmacy/${activeTenant.slug}`}>
            <Button variant="secondary" size="sm" icon={ExternalLink}>
              Preview Public Website
            </Button>
          </Link>
        }
      />

      {/* Publishing Status Banner */}
      <Card className="bg-slate-50/80">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              <span className="text-sm font-bold text-navy">
                Public Storefront Version v{publicSnapshot?.version || 1}
              </span>
              <Badge
                variant={
                  publicSnapshot?.status === 'Published'
                    ? 'success'
                    : publicSnapshot?.status === 'Pending Approval'
                    ? 'warning'
                    : 'neutral'
                }
                dot
              >
                {publicSnapshot?.status || 'Published'}
              </Badge>
              {publicSnapshot?.hasUnpublishedDraft && (
                <Badge variant="warning">Unpublished Draft Changes Waiting</Badge>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Last published: {formatDateTime(publicSnapshot?.publishedAt)} • Only{' '}
              <strong>Published</strong> data is visible on{' '}
              <code className="font-mono text-navy">/pharmacy/{activeTenant.slug}</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              icon={Send}
              onClick={() => {
                submitPublicForApproval();
                addToast({
                  title: 'Submitted for Approval',
                  description: 'Public draft marked as Pending Approval.',
                  variant: 'info',
                });
              }}
            >
              Submit Draft for Approval
            </Button>
            <Button
              size="sm"
              icon={CheckCircle2}
              disabled={!canPublish}
              onClick={() => {
                publishPublicSnapshot();
                addToast({
                  title: 'Published to Public Website',
                  description: `Live storefront at /pharmacy/${activeTenant.slug} updated with approved data.`,
                });
              }}
            >
              Publish Approved Data
            </Button>
          </div>
        </div>
        {!canPublish && (
          <p className="mt-3 text-xs text-amber-700 flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            Only Pharmacy Owner or Super Admin can publish public information. Current role: {role}.
          </p>
        )}
      </Card>

      {/* Conditional Hospital Pharmacy Disclosure Config */}
      <Card className="space-y-4">
        <CardHeader
          title="Pharmacy Type &amp; Conditional Price Disclosure"
          subtitle="Configure General Retail vs. Hospital-Based Pharmacy public disclosure rules"
          action={<DemoBadge />}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <Select
            label="Pharmacy Type"
            value={profile.pharmacyType || 'General Retail Pharmacy'}
            onChange={(e) => {
              const val = e.target.value;
              updateProfile({
                pharmacyType: val,
                hospitalDisclosureApplicable:
                  val === 'Hospital-Based Pharmacy' ? profile.hospitalDisclosureApplicable : false,
              });
            }}
            options={['General Retail Pharmacy', 'Hospital-Based Pharmacy']}
          />

          {isHospital && (
            <>
              <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 cursor-pointer text-xs">
                <span className="font-medium text-navy">Disclosure Legally Applicable</span>
                <input
                  type="checkbox"
                  checked={Boolean(profile.hospitalDisclosureApplicable)}
                  onChange={(e) =>
                    updateProfile({ hospitalDisclosureApplicable: e.target.checked })
                  }
                  className="h-4 w-4 accent-primary rounded"
                />
              </label>
              <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 cursor-pointer text-xs">
                <span className="font-medium text-navy">Approved for Public Publication</span>
                <input
                  type="checkbox"
                  checked={Boolean(profile.hospitalDisclosureApproved)}
                  onChange={(e) =>
                    updateProfile({ hospitalDisclosureApproved: e.target.checked })
                  }
                  className="h-4 w-4 accent-primary rounded"
                />
              </label>
            </>
          )}
        </div>

        <p className="text-xs text-slate-500">
          {showHospitalPrices
            ? 'Hospital-Based Pharmacy PTR & PTC disclosure is APPLICABLE and APPROVED — PTR/PTC will be shown publicly after publishing.'
            : 'PTR & PTC remain hidden from the public website (General Retail Pharmacy or Hospital disclosure not approved).'}
        </p>
      </Card>

      {/* Public Visibility Inspection Panel */}
      <Card>
        <CardHeader
          title="Public Visibility Inspection Panel"
          subtitle="Compare current internal draft vs. what is currently published to Public Visitors"
        />
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-navy flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-primary" /> Public Pharmacy Profile
              </span>
              <Badge variant="primary">Sanitized</Badge>
            </div>
            <p className="text-slate-600">Draft Name: {profile.name}</p>
            <p className="text-slate-400">
              Published Name: {publicSnapshot?.profile?.name || profile.name}
            </p>
            <p className="text-[11px] text-emerald-700">PAN / Private notes excluded automatically</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-navy">Public Licences &amp; Pharmacists</span>
              <Badge variant="primary">Sanitized</Badge>
            </div>
            <p className="text-slate-600">
              Licences: {licences.length} draft / {publicSnapshot?.licences?.length || 0} published
            </p>
            <p className="text-slate-600">
              Pharmacists: {pharmacists.length} draft /{' '}
              {publicSnapshot?.pharmacists?.length || 0} published
            </p>
            <p className="text-[11px] text-emerald-700">
              Private phone/email excluded automatically
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-navy">Public Stock &amp; Price Disclosure</span>
              <Badge variant={showHospitalPrices ? 'warning' : 'primary'}>
                {showHospitalPrices ? 'Hospital PTR/PTC' : 'Retail MRP Only'}
              </Badge>
            </div>
            <p className="text-slate-600">
              Medicines: {medicines.length} draft / {publicSnapshot?.medicines?.length || 0}{' '}
              published
            </p>
            <p className="text-[11px] text-emerald-700">
              Purchase rates, suppliers &amp; margins excluded
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
