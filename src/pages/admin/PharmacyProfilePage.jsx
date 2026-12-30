import React, { useEffect, useState } from 'react';
import { Save, Building2 } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Input, Textarea } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export function PharmacyProfilePage() {
  const { activeTenant, updateProfile } = usePharmacy();
  const { addToast } = useToast();
  const [form, setForm] = useState(activeTenant.profile);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(activeTenant.profile);
    setErrors({});
  }, [activeTenant.id, activeTenant.profile]);

  const validate = () => {
    const next = {};
    if (!form.name?.trim()) next.name = 'Pharmacy name is required';
    if (!form.address?.trim()) next.address = 'Store address is required';
    if (!form.phone?.trim()) next.phone = 'Contact phone is required';
    if (!form.gstin?.trim() || form.gstin.trim().length < 15) {
      next.gstin = 'Enter a valid 15-character demo GSTIN';
    }
    if (!form.email?.includes('@')) next.email = 'Enter a valid email address';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    updateProfile(form);
    addToast({
      title: 'Pharmacy Profile Saved',
      description: 'Store details updated in LocalStorage and reflected on the public website.',
    });
  };

  const onChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pharmacy Profile"
        description="Manage store identity, address, tax identifiers, and operating hours"
        showDemoBadge
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardHeader
            title="Store Identity &amp; Contact"
            subtitle="Displayed on both the admin workspace and public pharmacy storefront"
          />
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Pharmacy Name"
              required
              value={form.name}
              onChange={onChange('name')}
              error={errors.name}
            />
            <Input
              label="Tagline"
              value={form.tagline}
              onChange={onChange('tagline')}
            />
            <Input
              label="Store Category / Type"
              value={form.type}
              onChange={onChange('type')}
            />
            <Input
              label="Established Year"
              value={form.established}
              onChange={onChange('established')}
            />
            <Input
              label="Primary Phone"
              required
              value={form.phone}
              onChange={onChange('phone')}
              error={errors.phone}
            />
            <Input
              label="Emergency / On-Call Phone"
              value={form.emergencyPhone}
              onChange={onChange('emergencyPhone')}
            />
            <Input
              label="Contact Email"
              type="email"
              required
              value={form.email}
              onChange={onChange('email')}
              error={errors.email}
            />
            <Input
              label="Store Operating Hours"
              value={form.timings}
              onChange={onChange('timings')}
            />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Address &amp; Tax Identifiers (Demo)"
            subtitle="Used for invoice headers and compliance display"
          />
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Textarea
              label="Full Store Address"
              required
              className="md:col-span-3"
              value={form.address}
              onChange={onChange('address')}
              error={errors.address}
            />
            <Input label="City" value={form.city} onChange={onChange('city')} />
            <Input label="State" value={form.state} onChange={onChange('state')} />
            <Input label="PIN Code" value={form.pincode} onChange={onChange('pincode')} />
            <Input
              label="GSTIN (Demo)"
              required
              value={form.gstin}
              onChange={onChange('gstin')}
              error={errors.gstin}
            />
            <Input label="PAN (Demo)" value={form.pan} onChange={onChange('pan')} />
            <Input
              label="Night Service Note"
              value={form.nightService}
              onChange={onChange('nightService')}
            />
          </div>
        </Card>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Building2 className="h-4 w-4 text-primary" />
            Changes are persisted locally in browser storage for this tenant.
          </div>
          <Button type="submit" icon={Save}>
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
