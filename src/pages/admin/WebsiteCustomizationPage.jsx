import React, { useEffect, useState } from 'react';
import { Save, MonitorSmartphone, Upload, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';

const COLOR_PRESETS = [
  { label: 'Medical Teal', value: '#0D9488' },
  { label: 'Deep Navy', value: '#102A43' },
  { label: 'Clinical Emerald', value: '#059669' },
  { label: 'Cobalt Trust', value: '#2563EB' },
];

export function WebsiteCustomizationPage() {
  const { activeTenant, updateProfile, updateCustomization } = usePharmacy();
  const { addToast } = useToast();

  const [profileForm, setProfileForm] = useState(activeTenant.profile);
  const [customForm, setCustomForm] = useState(activeTenant.customization);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setProfileForm(activeTenant.profile);
    setCustomForm(activeTenant.customization);
    setErrors({});
  }, [activeTenant.id, activeTenant.profile, activeTenant.customization]);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCustomForm((p) => ({ ...p, logoDataUrl: String(ev.target?.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const next = {};
    if (!profileForm.name?.trim()) next.name = 'Pharmacy name is required';
    if (!profileForm.phone?.trim()) next.phone = 'Contact phone is required';
    if (!customForm.heroHeadline?.trim()) next.heroHeadline = 'Hero headline is required';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    updateProfile({
      name: profileForm.name,
      phone: profileForm.phone,
      emergencyPhone: profileForm.emergencyPhone,
      email: profileForm.email,
      address: profileForm.address,
      timings: profileForm.timings,
    });
    updateCustomization(customForm);
    addToast({
      title: 'Website Settings Saved (Demo)',
      description: `Updated ${profileForm.name} public portal at /pharmacy/${activeTenant.slug}.`,
    });
  };

  const toggleField = (field) => {
    setCustomForm((p) => ({ ...p, [field]: !p[field] }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website Customization"
        description={`Customize ${activeTenant.profile.name}'s public website (/pharmacy/${activeTenant.slug})`}
        showDemoBadge
        actions={
          <Link to="/admin/preview">
            <Button variant="secondary" size="sm" icon={MonitorSmartphone}>
              Preview Public Website
            </Button>
          </Link>
        }
      />

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          <Card className="space-y-4">
            <CardHeader
              title="Store Branding, Logo &amp; Hero"
              subtitle="Changes apply immediately to this pharmacy's public URL"
            />
            <Input
              label="Pharmacy Name"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              error={errors.name}
            />

            {/* Logo Upload */}
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-navy mb-2">Upload Store Logo (Local Preview)</p>
              <div className="flex flex-wrap items-center gap-3">
                {customForm.logoDataUrl && (
                  <img
                    src={customForm.logoDataUrl}
                    alt="Store Logo Preview"
                    className="h-12 w-12 rounded-xl object-cover border border-slate-200 bg-white"
                  />
                )}
                <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5 text-primary" />
                  Upload Logo Image
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                {customForm.logoDataUrl && (
                  <Button
                    variant="ghost"
                    size="xs"
                    icon={Trash2}
                    onClick={() => setCustomForm((p) => ({ ...p, logoDataUrl: '' }))}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>

            <Input
              label="Hero Headline"
              required
              value={customForm.heroHeadline}
              onChange={(e) => setCustomForm((p) => ({ ...p, heroHeadline: e.target.value }))}
              error={errors.heroHeadline}
            />
            <Textarea
              label="Hero Subheadline"
              rows={2}
              value={customForm.heroSubheadline}
              onChange={(e) => setCustomForm((p) => ({ ...p, heroSubheadline: e.target.value }))}
            />
            <Textarea
              label="About Pharmacy Section"
              rows={3}
              value={customForm.aboutText || ''}
              onChange={(e) => setCustomForm((p) => ({ ...p, aboutText: e.target.value }))}
              placeholder="Describe your pharmacy's history, storage standards, and community focus..."
            />
          </Card>

          <Card className="space-y-4">
            <CardHeader
              title="Public Contact Details"
              subtitle="Displayed in the storefront header, footer, and Contact/Location pages"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone Number"
                required
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                error={errors.phone}
              />
              <Input
                label="Emergency / On-Call Phone"
                value={profileForm.emergencyPhone}
                onChange={(e) => setProfileForm((p) => ({ ...p, emergencyPhone: e.target.value }))}
              />
              <Input
                label="Contact Email"
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
              />
              <Input
                label="Opening Hours"
                value={profileForm.timings}
                onChange={(e) => setProfileForm((p) => ({ ...p, timings: e.target.value }))}
              />
            </div>
            <Textarea
              label="Store Address"
              rows={2}
              value={profileForm.address}
              onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
            />
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <Card className="space-y-5">
            <CardHeader
              title="Primary Color &amp; Visible Sections"
              subtitle="Tailor the storefront theme and visible modules"
            />

            <div>
              <p className="text-xs font-medium text-slate-700 mb-2">Primary Brand Color</p>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setCustomForm((p) => ({ ...p, accentColor: preset.value }))}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
                      customForm.accentColor === preset.value
                        ? 'border-navy bg-slate-50 ring-1 ring-navy'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full shrink-0"
                      style={{ backgroundColor: preset.value }}
                    />
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-700">Announcement Banner</p>
              <label className="flex items-center justify-between cursor-pointer text-xs text-navy">
                <span>Enable Top Announcement</span>
                <input
                  type="checkbox"
                  checked={customForm.announcementEnabled}
                  onChange={() => toggleField('announcementEnabled')}
                  className="h-4 w-4 accent-primary rounded"
                />
              </label>
              {customForm.announcementEnabled && (
                <Textarea
                  rows={2}
                  value={customForm.announcementText}
                  onChange={(e) =>
                    setCustomForm((p) => ({ ...p, announcementText: e.target.value }))
                  }
                />
              )}
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-700">Public Sections Visibility</p>
              {[
                { key: 'showInventory', label: 'Medicine Stock & Search' },
                { key: 'showPricing', label: 'Display MRP on Medicine Cards' },
                { key: 'showLicences', label: 'Sample Drug Licences' },
                { key: 'showPharmacists', label: 'Registered Pharmacists' },
                { key: 'showTimings', label: 'Store Timings' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2 cursor-pointer"
                >
                  <span className="text-xs font-medium text-navy">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(customForm[item.key])}
                    onChange={() => toggleField(item.key)}
                    className="h-4 w-4 accent-primary rounded"
                  />
                </label>
              ))}
            </div>

            <Button type="submit" icon={Save} className="w-full">
              Save Demo Settings
            </Button>
          </Card>
        </div>
      </form>
    </div>
  );
}
