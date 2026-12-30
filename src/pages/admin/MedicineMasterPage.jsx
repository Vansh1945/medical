import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, BookOpen } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { EmptyState } from '../../components/ui/EmptyState';

const EMPTY_MED = {
  brandName: '',
  genericName: '',
  manufacturer: '',
  category: 'Analgesic & Antipyretic',
  schedule: 'OTC',
  packSize: 'Strip of 10 Tablets',
  hsnCode: '30049099',
  gstPercent: 12,
  mrp: '',
  ptr: '',
  nppaCapped: false,
  reorderLevel: 20,
  rackLocation: 'Rack A-01',
};

export function MedicineMasterPage() {
  const { activeTenant, saveMedicine } = usePharmacy();
  const { addToast } = useToast();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_MED);
  const [errors, setErrors] = useState({});

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(activeTenant.medicines.map((m) => m.category)))],
    [activeTenant.medicines]
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeTenant.medicines.filter((m) => {
      const matchesQuery =
        !q ||
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.hsnCode.includes(q);
      const matchesCat = categoryFilter === 'ALL' || m.category === categoryFilter;
      return matchesQuery && matchesCat;
    });
  }, [activeTenant.medicines, query, categoryFilter]);

  const openAdd = () => {
    setForm(EMPTY_MED);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (med) => {
    setForm(med);
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.brandName.trim()) next.brandName = 'Brand name is required';
    if (!form.genericName.trim()) next.genericName = 'Generic salt is required';
    if (!form.manufacturer.trim()) next.manufacturer = 'Manufacturer is required';
    if (!form.hsnCode.trim()) next.hsnCode = 'HSN code is required';
    if (!form.mrp || Number(form.mrp) <= 0) next.mrp = 'Valid MRP is required';
    if (!form.ptr || Number(form.ptr) <= 0) next.ptr = 'Valid PTR is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;
    saveMedicine({
      ...form,
      mrp: Number(form.mrp),
      ptr: Number(form.ptr),
      gstPercent: Number(form.gstPercent),
      reorderLevel: Number(form.reorderLevel),
    });
    setModalOpen(false);
    addToast({
      title: form.id ? 'Master Entry Updated' : 'Medicine Added to Master',
      description: `${form.brandName} saved in Medicine Master.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Master"
        description="Standardized drug dictionary with generic salts, HSN codes, GST slabs, and reorder thresholds"
        actions={
          <Button icon={Plus} onClick={openAdd}>
            New Master Entry
          </Button>
        }
      />

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search brand, salt, manufacturer, or HSN..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy bg-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No master records found"
            description="Add a new medicine entry or adjust your search filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Brand &amp; Generic Salt</th>
                  <th className="pb-3 font-semibold">Manufacturer</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Schedule</th>
                  <th className="pb-3 font-semibold">HSN / GST</th>
                  <th className="pb-3 font-semibold text-right">Reorder Level</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-navy">{m.brandName}</p>
                      <p className="text-xs text-slate-500">{m.genericName}</p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600">{m.manufacturer}</td>
                    <td className="py-3 pr-3 text-xs text-slate-600">{m.category}</td>
                    <td className="py-3 pr-3">
                      <Badge
                        variant={
                          m.schedule === 'OTC'
                            ? 'primary'
                            : m.schedule === 'Schedule H1'
                            ? 'danger'
                            : 'navy'
                        }
                      >
                        {m.schedule}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3 text-xs font-mono text-slate-600">
                      {m.hsnCode} • {m.gstPercent}%
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums font-medium text-navy">
                      {m.reorderLevel} units
                    </td>
                    <td className="py-3 text-right">
                      <Button variant="ghost" size="xs" icon={Pencil} onClick={() => openEdit(m)}>
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Medicine Master' : 'Add Medicine Master Entry'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Master Entry</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Brand Name"
              required
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              error={errors.brandName}
            />
            <Input
              label="Generic Composition"
              required
              value={form.genericName}
              onChange={(e) => setForm((p) => ({ ...p, genericName: e.target.value }))}
              error={errors.genericName}
            />
            <Input
              label="Manufacturer"
              required
              value={form.manufacturer}
              onChange={(e) => setForm((p) => ({ ...p, manufacturer: e.target.value }))}
              error={errors.manufacturer}
            />
            <Input
              label="Therapeutic Category"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            />
            <Select
              label="Schedule"
              value={form.schedule}
              onChange={(e) => setForm((p) => ({ ...p, schedule: e.target.value }))}
              options={['OTC', 'Schedule H', 'Schedule H1', 'Schedule G']}
            />
            <Input
              label="Pack Size"
              value={form.packSize}
              onChange={(e) => setForm((p) => ({ ...p, packSize: e.target.value }))}
            />
            <Input
              label="HSN Code"
              required
              value={form.hsnCode}
              onChange={(e) => setForm((p) => ({ ...p, hsnCode: e.target.value }))}
              error={errors.hsnCode}
            />
            <Input
              label="GST %"
              type="number"
              value={form.gstPercent}
              onChange={(e) => setForm((p) => ({ ...p, gstPercent: e.target.value }))}
            />
            <Input
              label="MRP (₹)"
              type="number"
              step="0.01"
              required
              value={form.mrp}
              onChange={(e) => setForm((p) => ({ ...p, mrp: e.target.value }))}
              error={errors.mrp}
            />
            <Input
              label="PTR (₹)"
              type="number"
              step="0.01"
              required
              value={form.ptr}
              onChange={(e) => setForm((p) => ({ ...p, ptr: e.target.value }))}
              error={errors.ptr}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
