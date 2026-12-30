import React, { useState } from 'react';
import {
  Plus,
  UserCheck,
  Pencil,
  Eye,
  Upload,
  Lock,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatDate } from '../../utils/formatters';

const EMPTY_PHARMACIST = {
  name: '',
  qualification: 'B.Pharm',
  registrationNumber: '',
  council: 'Karnataka State Pharmacy Council (Demo)',
  registrationStatus: 'Active',
  appointmentStatus: 'Full-Time Shift',
  joiningDate: '2025-01-15',
  validUntil: '2028-12-31',
  shift: 'Morning (8:00 AM – 3:30 PM)',
  phone: '',
  email: '',
  emergencyContact: '',
  role: 'Registered Pharmacist',
  verificationStatus: 'Pending Review (DEMO ONLY)',
  activeStatus: 'Active',
  onDuty: true,
  photoDataUrl: '',
  regDocName: '',
  regDocDataUrl: '',
};

export function PharmacistPage() {
  const { activeTenant, savePharmacist, togglePharmacistDuty } = usePharmacy();
  const { addToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [profileTarget, setProfileTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_PHARMACIST);
  const [errors, setErrors] = useState({});

  const openAdd = () => {
    setForm(EMPTY_PHARMACIST);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (ph) => {
    setForm({ ...EMPTY_PHARMACIST, ...ph });
    setErrors({});
    setModalOpen(true);
  };

  const handleFileUpload = (fieldName, urlField) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm((p) => ({
        ...p,
        ...(fieldName ? { [fieldName]: file.name } : {}),
        [urlField]: String(ev.target?.result || ''),
      }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required';
    if (!form.registrationNumber.trim()) {
      next.registrationNumber = 'Registration number is required';
    }
    if (!form.phone.trim()) next.phone = 'Private contact phone is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;
    savePharmacist(form);
    setModalOpen(false);
    addToast({
      title: form.id ? 'Pharmacist Updated' : 'Pharmacist Added',
      description: `${form.name} (${form.registrationNumber}) saved in LocalStorage.`,
    });
  };

  const handleToggleActiveStatus = (ph) => {
    const nextStatus = ph.activeStatus === 'Inactive' ? 'Active' : 'Inactive';
    savePharmacist({ ...ph, activeStatus: nextStatus });
    addToast({
      title: 'Status Updated',
      description: `${ph.name} marked ${nextStatus}.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pharmacist Management"
        description="Manage registered pharmacists, photographs, registration documents, and private contact info (Admin Only)"
        showDemoBadge
        actions={
          <Button icon={Plus} onClick={openAdd}>
            Add Pharmacist
          </Button>
        }
      />

      <DemoDisclaimerBanner compact />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeTenant.pharmacists.map((ph) => {
          const initials = ph.name
            .replace(/^Dr\.\s+/i, '')
            .split(' ')
            .map((n) => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
          const isActive = ph.activeStatus !== 'Inactive';

          return (
            <Card key={ph.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {ph.photoDataUrl ? (
                      <img
                        src={ph.photoDataUrl}
                        alt={ph.name}
                        className="h-12 w-12 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-full bg-primary-50 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {initials}
                      </div>
                    )}
                    <div>
                      <h3 className="text-sm font-bold text-navy">{ph.name}</h3>
                      <p className="text-xs text-slate-500">{ph.appointmentStatus || ph.role}</p>
                    </div>
                  </div>
                  <DemoBadge />
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600 bg-slate-50 rounded-lg p-3 border border-slate-100">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Reg. Number</span>
                    <span className="font-mono font-semibold text-navy">
                      {ph.registrationNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Council</span>
                    <span className="font-medium text-navy text-right max-w-[170px] truncate">
                      {ph.council}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Joining Date</span>
                    <span className="font-medium text-navy">
                      {formatDate(ph.joiningDate || '2023-01-01')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Verification</span>
                    <span className="font-semibold text-primary text-[11px]">
                      {ph.verificationStatus || 'Verified (DEMO ONLY)'}
                    </span>
                  </div>

                  {/* Private Contact Info (Admin Only) */}
                  <div className="pt-2 mt-1 border-t border-slate-200/70">
                    <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                      <Lock className="h-3 w-3" /> Private Contact (Not Public)
                    </p>
                    <p className="text-navy font-medium mt-0.5">{ph.phone}</p>
                    {ph.email && <p className="text-slate-500 truncate">{ph.email}</p>}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleActiveStatus(ph)}
                    className="text-xs"
                  >
                    <Badge variant={isActive ? 'success' : 'neutral'} dot>
                      {isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      togglePharmacistDuty(ph.id);
                      addToast({
                        title: 'Duty Status Updated',
                        description: `${ph.name} is now ${ph.onDuty ? 'Off Shift' : 'On Duty'}.`,
                      });
                    }}
                    className="text-xs"
                  >
                    <Badge variant={ph.onDuty ? 'primary' : 'neutral'}>
                      {ph.onDuty ? 'On Duty' : 'Off Shift'}
                    </Badge>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <Button
                    variant="secondary"
                    size="xs"
                    icon={Eye}
                    onClick={() => setProfileTarget(ph)}
                  >
                    View Profile
                  </Button>
                  <Button variant="ghost" size="xs" icon={Pencil} onClick={() => openEdit(ph)}>
                    Edit
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add / Edit Pharmacist Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Pharmacist' : 'Add Registered Pharmacist'}
        subtitle="Private contact details remain strictly inside the Admin Dashboard"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button icon={UserCheck} onClick={handleSave}>
              Save Pharmacist
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              error={errors.name}
            />
            <Input
              label="Registration Number (Demo)"
              required
              value={form.registrationNumber}
              onChange={(e) => setForm((p) => ({ ...p, registrationNumber: e.target.value }))}
              error={errors.registrationNumber}
            />
            <Input
              label="Pharmacy Council"
              value={form.council}
              onChange={(e) => setForm((p) => ({ ...p, council: e.target.value }))}
            />
            <Select
              label="Registration Status"
              value={form.registrationStatus}
              onChange={(e) => setForm((p) => ({ ...p, registrationStatus: e.target.value }))}
              options={['Active', 'Renewal Due', 'Suspended (Demo)']}
            />
            <Select
              label="Appointment Status"
              value={form.appointmentStatus}
              onChange={(e) => setForm((p) => ({ ...p, appointmentStatus: e.target.value }))}
              options={['Full-Time In-Charge', 'Full-Time Shift', 'Part-Time / Relief']}
            />
            <Input
              label="Joining Date"
              type="date"
              value={form.joiningDate}
              onChange={(e) => setForm((p) => ({ ...p, joiningDate: e.target.value }))}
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
            <Select
              label="Active / Inactive Status"
              value={form.activeStatus}
              onChange={(e) => setForm((p) => ({ ...p, activeStatus: e.target.value }))}
              options={['Active', 'Inactive']}
            />
            <Input
              label="Private Phone (Admin Only)"
              required
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              error={errors.phone}
            />
            <Input
              label="Private Email (Admin Only)"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>

          {/* Local Photo & Document Upload */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5">
              <p className="text-xs font-semibold text-navy mb-2">Upload Photograph (Local Preview)</p>
              <div className="flex items-center gap-3">
                {form.photoDataUrl && (
                  <img
                    src={form.photoDataUrl}
                    alt="Preview"
                    className="h-10 w-10 rounded-full object-cover border"
                  />
                )}
                <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5 text-primary" />
                  Select Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload(null, 'photoDataUrl')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5">
              <p className="text-xs font-semibold text-navy mb-2">
                Upload Registration Document (Local)
              </p>
              <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5 text-primary" />
                Select Certificate
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload('regDocName', 'regDocDataUrl')}
                  className="hidden"
                />
              </label>
              {form.regDocName && (
                <p className="mt-1.5 text-[11px] text-slate-500 truncate">{form.regDocName}</p>
              )}
            </div>
          </div>
        </form>
      </Modal>

      {/* View Pharmacist Profile Modal */}
      <Modal
        open={Boolean(profileTarget)}
        onClose={() => setProfileTarget(null)}
        title={profileTarget?.name || 'Pharmacist Profile'}
        subtitle={`${profileTarget?.registrationNumber || ''} • ${profileTarget?.council || ''}`}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setProfileTarget(null)}>
            Close
          </Button>
        }
      >
        {profileTarget && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="flex items-center justify-between rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs text-amber-900">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="h-4 w-4 text-amber-600" />
                Verification: {profileTarget.verificationStatus || 'Verified (DEMO ONLY)'}
              </span>
              <DemoBadge />
            </div>

            <div className="flex flex-col sm:flex-row items-start gap-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
              {profileTarget.photoDataUrl ? (
                <img
                  src={profileTarget.photoDataUrl}
                  alt={profileTarget.name}
                  className="h-20 w-20 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary to-navy flex items-center justify-center text-white text-xl font-bold shrink-0">
                  {profileTarget.name
                    .replace(/^Dr\.\s+/i, '')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 text-xs">
                <div>
                  <span className="text-slate-400 block">Appointment Status</span>
                  <span className="font-semibold text-navy">
                    {profileTarget.appointmentStatus || profileTarget.role}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Joining Date</span>
                  <span className="font-semibold text-navy">
                    {formatDate(profileTarget.joiningDate || '2023-01-01')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Registration Status</span>
                  <span className="font-semibold text-navy">
                    {profileTarget.registrationStatus || 'Active'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Shift</span>
                  <span className="font-semibold text-navy">{profileTarget.shift}</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 text-xs space-y-1">
              <p className="inline-flex items-center gap-1.5 font-semibold text-amber-800">
                <Lock className="h-3.5 w-3.5" /> Private Contact Information (Admin Only)
              </p>
              <p className="text-navy">Phone: {profileTarget.phone}</p>
              {profileTarget.email && <p className="text-navy">Email: {profileTarget.email}</p>}
              {profileTarget.emergencyContact && (
                <p className="text-slate-600">Emergency: {profileTarget.emergencyContact}</p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-4 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <span className="font-medium text-navy">
                  {profileTarget.regDocName || 'Registration Certificate (Demo Placeholder)'}
                </span>
              </div>
              <Badge variant={profileTarget.regDocName ? 'primary' : 'neutral'}>
                {profileTarget.regDocName ? 'Uploaded' : 'Not Uploaded'}
              </Badge>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
