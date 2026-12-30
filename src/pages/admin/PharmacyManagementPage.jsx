import React, { useState } from 'react';
import { Plus, Building2, ExternalLink, Power } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';

export function PharmacyManagementPage() {
  const {
    tenants,
    activeTenantId,
    setActiveTenantId,
    createPharmacy,
    togglePharmacyActive,
  } = usePharmacy();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    phone: '+91 522 400 1122',
    pharmacyType: 'General Retail Pharmacy',
  });
  const [errors, setErrors] = useState({});

  const handleCreate = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Pharmacy name is required';
    if (!form.slug.trim()) next.slug = 'Website slug is required';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    createPharmacy(form);
    setModalOpen(false);
    setForm({
      name: '',
      slug: '',
      city: 'Lucknow',
      state: 'Uttar Pradesh',
      phone: '+91 522 400 1122',
      pharmacyType: 'General Retail Pharmacy',
    });
    addToast({
      title: 'Demo Pharmacy Created',
      description: `${form.name} added to multi-tenant demo platform.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pharmacy Management (Super Admin)"
        description="Create, activate/deactivate, and switch across multi-tenant demo pharmacies"
        showDemoBadge
        actions={
          <Button icon={Plus} onClick={() => setModalOpen(true)}>
            Create Pharmacy
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tenants.map((t) => {
          const isCurrent = t.id === activeTenantId;
          const isActive = t.active !== false;
          return (
            <Card
              key={t.id}
              className={`flex flex-col justify-between gap-4 ${
                isCurrent ? 'ring-2 ring-primary/40 border-primary' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: t.customization?.accentColor || '#0D9488' }}
                    >
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-navy truncate">{t.profile.name}</h3>
                      <p className="text-xs text-slate-500">
                        {t.profile.city}, {t.profile.state}
                      </p>
                    </div>
                  </div>
                  <DemoBadge />
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600 bg-slate-50 rounded-lg p-3 border border-slate-100">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Slug</span>
                    <span className="font-mono text-navy">/pharmacy/{t.slug}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Type</span>
                    <span className="font-medium text-navy">
                      {t.profile.pharmacyType || 'General Retail Pharmacy'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">SKUs / Licences</span>
                    <span className="font-medium text-navy">
                      {t.medicines.length} / {t.licences.length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-400">Status</span>
                    <Badge variant={isActive ? 'success' : 'neutral'} dot>
                      {isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <Button
                  size="xs"
                  variant={isCurrent ? 'secondary' : 'primary'}
                  onClick={() => {
                    setActiveTenantId(t.id);
                    addToast({
                      title: 'Switched Active Pharmacy',
                      description: `Managing ${t.profile.name}.`,
                    });
                    navigate('/admin');
                  }}
                >
                  {isCurrent ? 'Active Workspace' : 'Open Dashboard'}
                </Button>

                <div className="flex items-center gap-1.5">
                  <Link to={`/pharmacy/${t.slug}`}>
                    <Button variant="ghost" size="xs" icon={ExternalLink}>
                      Site
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="xs"
                    icon={Power}
                    onClick={() => {
                      togglePharmacyActive(t.id);
                      addToast({
                        title: 'Pharmacy Status Updated',
                        description: `${t.profile.name} marked ${isActive ? 'Inactive' : 'Active'}.`,
                        variant: 'info',
                      });
                    }}
                  >
                    {isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Demo Pharmacy"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create Pharmacy</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Pharmacy Name"
            required
            value={form.name}
            onChange={(e) => {
              const name = e.target.value;
              const autoSlug = name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
              setForm((p) => ({ ...p, name, slug: p.slug || autoSlug }));
            }}
            error={errors.name}
            placeholder="e.g. Verma Medical Hall"
          />
          <Input
            label="Website Slug"
            required
            value={form.slug}
            onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
            error={errors.slug}
            placeholder="e.g. verma-medical"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="City"
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            />
            <Input
              label="State"
              value={form.state}
              onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
            />
          </div>
          <Select
            label="Pharmacy Type"
            value={form.pharmacyType}
            onChange={(e) => setForm((p) => ({ ...p, pharmacyType: e.target.value }))}
            options={['General Retail Pharmacy', 'Hospital-Based Pharmacy']}
          />
          <Input
            label="Contact Phone"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          />
        </form>
      </Modal>
    </div>
  );
}
