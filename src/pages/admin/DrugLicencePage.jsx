import React, { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  FileBadge2,
  FileText,
  Upload,
  BellRing,
  ShieldCheck,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { EmptyState } from '../../components/ui/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { daysUntil, formatDate } from '../../utils/formatters';

const EMPTY_LICENCE = {
  pharmacyName: '',
  formType: 'Form 20 (Retail Drug Licence)',
  licenceNumber: '',
  form20Details: '',
  form21Details: '',
  authority: 'Drugs Control Department (Demo)',
  issuedDate: '2025-01-01',
  expiryDate: '2030-01-01',
  validityNote: '5-year demo retention cycle',
  holderName: '',
  premisesAddress: '',
  status: 'Active',
  documentStatus: 'Pending Upload',
  documentName: '',
  documentDataUrl: '',
  verificationStatus: 'Pending Review (DEMO ONLY)',
  notes: '',
};

export function DrugLicencePage() {
  const { activeTenant, saveLicence, deleteLicence } = usePharmacy();
  const { addToast } = useToast();

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState(EMPTY_LICENCE);
  const [errors, setErrors] = useState({});

  const expiringAlerts = useMemo(() => {
    return activeTenant.licences.filter((lic) => {
      const days = daysUntil(lic.expiryDate);
      return days <= 90 || lic.status !== 'Active';
    });
  }, [activeTenant.licences]);

  const openAdd = () => {
    setForm({
      ...EMPTY_LICENCE,
      pharmacyName: activeTenant.profile.name,
      holderName: activeTenant.profile.name,
      premisesAddress: activeTenant.profile.address,
    });
    setErrors({});
    setFormModalOpen(true);
  };

  const openEdit = (lic) => {
    setForm({
      ...EMPTY_LICENCE,
      ...lic,
      pharmacyName: lic.pharmacyName || activeTenant.profile.name,
      premisesAddress: lic.premisesAddress || activeTenant.profile.address,
    });
    setErrors({});
    setFormModalOpen(true);
  };

  const handleDocUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm((p) => ({
        ...p,
        documentName: file.name,
        documentDataUrl: String(ev.target?.result || ''),
        documentStatus: 'Uploaded',
      }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.pharmacyName.trim()) next.pharmacyName = 'Pharmacy name is required';
    if (!form.licenceNumber.trim()) next.licenceNumber = 'Licence number is required';
    if (!form.holderName.trim()) next.holderName = 'Licence holder name is required';
    if (!form.premisesAddress.trim()) next.premisesAddress = 'Premises address is required';
    if (!form.issuedDate) next.issuedDate = 'Issue date is required';
    if (!form.expiryDate) next.expiryDate = 'Validity date is required';
    if (form.issuedDate && form.expiryDate && form.expiryDate <= form.issuedDate) {
      next.expiryDate = 'Validity date must be after issue date';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;
    saveLicence(form);
    setFormModalOpen(false);
    addToast({
      title: form.id ? 'Demo Licence Updated' : 'Demo Licence Added',
      description: `${form.formType} (${form.licenceNumber}) saved in LocalStorage.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Drug Licence Management"
        description="Manage Form 20, Form 21, premises details, document previews, and expiry reminders (DEMO ONLY)"
        showDemoBadge
        actions={
          <Button icon={Plus} onClick={openAdd}>
            Add Demo Licence
          </Button>
        }
      />

      <DemoDisclaimerBanner />

      {/* Expiry Reminder UI */}
      {expiringAlerts.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-amber-100 p-2 text-amber-700 shrink-0">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-900">
                Expiry Reminder: {expiringAlerts.length} Demo Licence(s) Need Renewal Attention
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                {expiringAlerts
                  .map((l) => `${l.formType} (${formatDate(l.expiryDate)})`)
                  .join(' • ')}
              </p>
            </div>
          </div>
          <DemoBadge />
        </div>
      )}

      {activeTenant.licences.length === 0 ? (
        <EmptyState
          icon={FileBadge2}
          title="No sample licences recorded"
          description="Add a sample Form 20 or Form 21 drug licence record."
          action={
            <Button icon={Plus} onClick={openAdd}>
              Add Demo Licence
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activeTenant.licences.map((lic) => {
            const days = daysUntil(lic.expiryDate);
            const docUploaded = Boolean(lic.documentName || lic.documentDataUrl);
            return (
              <Card key={lic.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-navy">{lic.formType}</h3>
                        <DemoBadge />
                      </div>
                      <p className="font-mono text-sm font-semibold text-primary mt-1">
                        {lic.licenceNumber}
                      </p>
                    </div>
                    <Badge variant={lic.status === 'Active' ? 'success' : 'warning'} dot>
                      {lic.status}
                    </Badge>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p>
                      <span className="text-slate-400">Pharmacy:</span>{' '}
                      <strong className="text-navy">
                        {lic.pharmacyName || activeTenant.profile.name}
                      </strong>
                    </p>
                    <p>
                      <span className="text-slate-400">Holder:</span> {lic.holderName}
                    </p>
                    <p className="truncate">
                      <span className="text-slate-400">Premises:</span>{' '}
                      {lic.premisesAddress || activeTenant.profile.address}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs border border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Issue Date</span>
                      <span className="font-medium text-navy">{formatDate(lic.issuedDate)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Validity Until</span>
                      <span className="font-medium text-navy">
                        {formatDate(lic.expiryDate)}{' '}
                        <span className="text-[11px] text-slate-400">({days}d)</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Document Status</span>
                      <Badge variant={docUploaded ? 'primary' : 'warning'} className="mt-0.5">
                        {docUploaded ? 'Uploaded' : 'Pending Upload'}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Verification (DEMO ONLY)</span>
                      <span className="font-semibold text-navy text-[11px] mt-0.5 block">
                        {lic.verificationStatus || 'Verified (DEMO ONLY)'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      size="xs"
                      icon={Eye}
                      onClick={() => setViewTarget(lic)}
                    >
                      View
                    </Button>
                    <Button
                      variant="secondary"
                      size="xs"
                      icon={FileText}
                      onClick={() => setPreviewDoc(lic)}
                    >
                      Doc Preview
                    </Button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="xs"
                      icon={Pencil}
                      onClick={() => openEdit(lic)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outlineDanger"
                      size="xs"
                      icon={Trash2}
                      onClick={() => setDeleteTarget(lic)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Licence Modal */}
      <Modal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={form.id ? 'Edit Demo Licence Record' : 'Add Demo Licence Record'}
        subtitle="All fields and verification statuses are for frontend demonstration only"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Licence</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Pharmacy Name"
              required
              value={form.pharmacyName}
              onChange={(e) => setForm((p) => ({ ...p, pharmacyName: e.target.value }))}
              error={errors.pharmacyName}
            />
            <Select
              label="Licence Type"
              value={form.formType}
              onChange={(e) => setForm((p) => ({ ...p, formType: e.target.value }))}
              options={[
                'Form 20 (Retail Drug Licence)',
                'Form 21 (Schedule C & C1 Retail)',
                'Combined Form 20 & Form 21',
                'FSSAI State Registration',
                'Cold Chain Calibration Certificate',
              ]}
            />
            <Input
              label="Licence Number (Demo)"
              required
              value={form.licenceNumber}
              onChange={(e) => setForm((p) => ({ ...p, licenceNumber: e.target.value }))}
              error={errors.licenceNumber}
            />
            <Input
              label="Licence Holder Name"
              required
              value={form.holderName}
              onChange={(e) => setForm((p) => ({ ...p, holderName: e.target.value }))}
              error={errors.holderName}
            />
            <Input
              label="Form 20 Details"
              value={form.form20Details}
              onChange={(e) => setForm((p) => ({ ...p, form20Details: e.target.value }))}
              placeholder="Rule 61(1) retail sale details"
            />
            <Input
              label="Form 21 Details"
              value={form.form21Details}
              onChange={(e) => setForm((p) => ({ ...p, form21Details: e.target.value }))}
              placeholder="Schedule C & C(1) biologicals details"
            />
            <Input
              label="Issue Date"
              type="date"
              required
              value={form.issuedDate}
              onChange={(e) => setForm((p) => ({ ...p, issuedDate: e.target.value }))}
              error={errors.issuedDate}
            />
            <Input
              label="Valid Until (Expiry Date)"
              type="date"
              required
              value={form.expiryDate}
              onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
              error={errors.expiryDate}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              options={['Active', 'Renewal Due Soon', 'Expired']}
            />
            <Select
              label="Verification Status (DEMO ONLY)"
              value={form.verificationStatus}
              onChange={(e) => setForm((p) => ({ ...p, verificationStatus: e.target.value }))}
              options={[
                'Verified (DEMO ONLY)',
                'Pending Review (DEMO ONLY)',
                'Needs Re-Verification (DEMO ONLY)',
              ]}
            />
          </div>

          <Input
            label="Licensed Premises Address"
            required
            value={form.premisesAddress}
            onChange={(e) => setForm((p) => ({ ...p, premisesAddress: e.target.value }))}
            error={errors.premisesAddress}
          />

          <Input
            label="Validity Information"
            value={form.validityNote}
            onChange={(e) => setForm((p) => ({ ...p, validityNote: e.target.value }))}
          />

          {/* Document Upload UI */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <label className="block text-xs font-semibold text-navy mb-1.5">
              Document Upload UI (Local Browser Preview Only)
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5 text-primary" />
                Choose Image or PDF
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleDocUpload}
                  className="hidden"
                />
              </label>
              <span className="text-xs text-slate-500">
                {form.documentName ? `Selected: ${form.documentName}` : 'No file uploaded yet'}
              </span>
            </div>
          </div>

          <Textarea
            label="Notes"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          />
        </form>
      </Modal>

      {/* View Licence Detail Modal */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget?.formType || 'Licence Details'}
        subtitle={`Licence No: ${viewTarget?.licenceNumber || ''} • DEMO DATA`}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setViewTarget(null)}>
            Close
          </Button>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="flex items-center justify-between rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs text-amber-900">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="h-4 w-4 text-amber-600" />
                Verification Status: {viewTarget.verificationStatus || 'Verified (DEMO ONLY)'}
              </span>
              <DemoBadge />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
              <div>
                <span className="text-xs text-slate-400 block">Pharmacy Name</span>
                <span className="font-semibold text-navy">
                  {viewTarget.pharmacyName || activeTenant.profile.name}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Licence Holder</span>
                <span className="font-semibold text-navy">{viewTarget.holderName}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Form 20 Details</span>
                <span className="text-slate-700">{viewTarget.form20Details || '—'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Form 21 Details</span>
                <span className="text-slate-700">{viewTarget.form21Details || '—'}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-slate-400 block">Licensed Premises Address</span>
                <span className="text-slate-700">
                  {viewTarget.premisesAddress || activeTenant.profile.address}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Issue Date</span>
                <span className="font-medium text-navy">{formatDate(viewTarget.issuedDate)}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Validity Information</span>
                <span className="font-medium text-navy">
                  {formatDate(viewTarget.expiryDate)} • {viewTarget.validityNote || 'Standard'}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Document Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={`Document Preview — ${previewDoc?.licenceNumber || ''}`}
        subtitle={previewDoc?.documentName || 'Sample Demo Licence Certificate'}
        size="md"
        footer={
          <Button variant="secondary" onClick={() => setPreviewDoc(null)}>
            Close Preview
          </Button>
        }
      >
        {previewDoc && (
          <div className="space-y-4">
            {previewDoc.documentDataUrl && previewDoc.documentDataUrl.startsWith('data:image') ? (
              <img
                src={previewDoc.documentDataUrl}
                alt="Uploaded licence preview"
                className="w-full max-h-96 object-contain rounded-xl border border-slate-200 bg-slate-50"
              />
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center space-y-2">
                <FileText className="h-10 w-10 text-primary mx-auto" />
                <p className="text-sm font-bold text-navy">
                  {previewDoc.documentName || 'Simulated Licence Document (DEMO ONLY)'}
                </p>
                <p className="text-xs text-slate-500">
                  {previewDoc.formType} • {previewDoc.licenceNumber}
                </p>
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-1.5 inline-block">
                  Local browser demo preview — upload any image file in Edit to preview it here.
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteLicence(deleteTarget.id);
          addToast({
            title: 'Licence Removed',
            description: `Removed sample record ${deleteTarget.licenceNumber}.`,
            variant: 'info',
          });
        }}
        title="Delete Demo Licence?"
        description={`Remove sample licence "${deleteTarget?.licenceNumber}" from LocalStorage?`}
        confirmLabel="Delete Licence"
        variant="danger"
      />
    </div>
  );
}
