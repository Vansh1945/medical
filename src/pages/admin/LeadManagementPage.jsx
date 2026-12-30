import React, { useState } from 'react';
import { Plus, Users, Phone, Building2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';

const INITIAL_LEADS = [
  {
    id: 'lead-1',
    storeName: 'Navjeevan Medical & General Store',
    ownerName: 'Ramesh Agarwal',
    city: 'Jaipur, Rajasthan',
    phone: '+91 98290 11234',
    stage: 'Demo Scheduled',
    notes: 'Interested in multi-branch inventory & expiry alerts.',
  },
  {
    id: 'lead-2',
    storeName: 'Apollo Neighbourhood Care (Franchise)',
    ownerName: 'Meenakshi Sundaram',
    city: 'Chennai, Tamil Nadu',
    phone: '+91 98401 55678',
    stage: 'New Inquiry',
    notes: 'Requested QR counter standee & Form 20/21 showcase.',
  },
  {
    id: 'lead-3',
    storeName: 'LifeLine Chemist & Druggist',
    ownerName: 'Harpreet Singh',
    city: 'Chandigarh',
    phone: '+91 98140 77890',
    stage: 'Qualified',
    notes: 'Wants weekly stock reconciliation workflow for 3 staff.',
  },
];

export function LeadManagementPage() {
  const { addToast } = useToast();
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    storeName: '',
    ownerName: '',
    city: '',
    phone: '',
    stage: 'New Inquiry',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const handleSave = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.storeName.trim()) next.storeName = 'Store name is required';
    if (!form.ownerName.trim()) next.ownerName = 'Owner name is required';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLeads((prev) => [{ ...form, id: `lead-${Date.now()}` }, ...prev]);
    setModalOpen(false);
    setForm({ storeName: '', ownerName: '', city: '', phone: '', stage: 'New Inquiry', notes: '' });
    addToast({ title: 'Demo Lead Added', description: `${form.storeName} added to Super Admin pipeline.` });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lead Management (Super Admin)"
        description="Track prospective medical store onboarding inquiries for MedLedger Pro (DEMO DATA)"
        showDemoBadge
        actions={
          <Button icon={Plus} onClick={() => setModalOpen(true)}>
            Add Demo Lead
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {leads.map((lead) => (
          <Card key={lead.id} className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary shrink-0" />
                <h3 className="text-sm font-bold text-navy">{lead.storeName}</h3>
              </div>
              <Badge
                variant={
                  lead.stage === 'Qualified'
                    ? 'success'
                    : lead.stage === 'Demo Scheduled'
                    ? 'primary'
                    : 'warning'
                }
              >
                {lead.stage}
              </Badge>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <p className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-400" /> {lead.ownerName} • {lead.city}
              </p>
              <p className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" /> {lead.phone}
              </p>
            </div>
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">{lead.notes}</p>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Demo Pharmacy Lead"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Lead</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Pharmacy / Store Name"
            required
            value={form.storeName}
            onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
            error={errors.storeName}
          />
          <Input
            label="Owner Name"
            required
            value={form.ownerName}
            onChange={(e) => setForm((p) => ({ ...p, ownerName: e.target.value }))}
            error={errors.ownerName}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="City, State"
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>
          <Select
            label="Pipeline Stage"
            value={form.stage}
            onChange={(e) => setForm((p) => ({ ...p, stage: e.target.value }))}
            options={['New Inquiry', 'Demo Scheduled', 'Qualified']}
          />
          <Input
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          />
        </form>
      </Modal>
    </div>
  );
}
