import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Layers } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { EmptyState } from '../../components/ui/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate, formatINR, getExpiryStatus } from '../../utils/formatters';

export function BatchManagementPage() {
  const { activeTenant, saveBatch, deleteBatch } = usePharmacy();
  const { addToast } = useToast();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    medicineId: activeTenant.medicines[0]?.id || '',
    batchNumber: '',
    mfgDate: '2026-06-01',
    expiryDate: '2028-05-31',
    mrp: '',
    purchaseRate: '',
    ptr: '',
    quantity: 50,
    supplier: '',
    status: 'Active',
  });

  const rows = useMemo(() => {
    return activeTenant.batches
      .map((b) => {
        const med = activeTenant.medicines.find((m) => m.id === b.medicineId);
        return {
          ...b,
          brandName: med?.brandName || 'Unknown Medicine',
          mrp: b.mrp ?? med?.mrp ?? 0,
          ptr: b.ptr ?? med?.ptr ?? 0,
          expiry: getExpiryStatus(b.expiryDate),
        };
      })
      .filter((b) => {
        const q = query.trim().toLowerCase();
        const matchesQuery =
          !q ||
          b.batchNumber.toLowerCase().includes(q) ||
          b.brandName.toLowerCase().includes(q) ||
          (b.supplier || '').toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
        return matchesQuery && matchesStatus;
      });
  }, [activeTenant.batches, activeTenant.medicines, query, statusFilter]);

  const openAdd = () => {
    const firstMed = activeTenant.medicines[0];
    setForm({
      medicineId: firstMed?.id || '',
      batchNumber: '',
      mfgDate: '2026-06-01',
      expiryDate: '2028-05-31',
      mrp: firstMed?.mrp || 100,
      purchaseRate: firstMed?.ptr || 70,
      ptr: firstMed?.ptr || 75,
      quantity: 30,
      supplier: '',
      status: 'Active',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (batch) => {
    setForm({
      ...batch,
      mrp: batch.mrp ?? '',
      ptr: batch.ptr ?? '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.medicineId) next.medicineId = 'Select a medicine';
    if (!form.batchNumber.trim()) next.batchNumber = 'Batch number is required';
    if (!form.expiryDate) next.expiryDate = 'Expiry date is required';
    if (form.mfgDate && form.expiryDate && form.expiryDate <= form.mfgDate) {
      next.expiryDate = 'Expiry date must be after manufacturing date';
    }
    if (Number(form.quantity) < 0) next.quantity = 'Quantity cannot be negative';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;
    saveBatch({
      ...form,
      quantity: Number(form.quantity),
      mrp: Number(form.mrp || 0),
      purchaseRate: Number(form.purchaseRate || 0),
      ptr: Number(form.ptr || 0),
    });
    setModalOpen(false);
    addToast({
      title: form.id ? 'Batch Updated' : 'Batch Added',
      description: `Batch ${form.batchNumber} saved to LocalStorage.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Batch Management"
        description="Track batch numbers, expiry dates, MRP, Purchase Price, PTR, and stock quantities"
        actions={
          <Button icon={Plus} onClick={openAdd}>
            Add Batch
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
              placeholder="Search batch number, medicine, or supplier..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Quarantined">Quarantined</option>
          </select>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No batches found"
            description="Try adjusting your search or add a new medicine batch."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Batch No.</th>
                  <th className="pb-3 font-semibold">Medicine</th>
                  <th className="pb-3 font-semibold">Expiry Date</th>
                  <th className="pb-3 font-semibold text-right">MRP</th>
                  <th className="pb-3 font-semibold text-right">Purchase Price</th>
                  <th className="pb-3 font-semibold text-right">PTR</th>
                  <th className="pb-3 font-semibold text-right">Qty</th>
                  <th className="pb-3 font-semibold text-right">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80">
                    <td className="py-3 pr-3 font-mono font-semibold text-navy">
                      {b.batchNumber}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="font-medium text-navy block">{b.brandName}</span>
                      <span className="text-[11px] text-slate-400">{b.supplier || '—'}</span>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="text-xs text-navy block">{formatDate(b.expiryDate)}</span>
                      <span className="text-[11px] text-slate-400">{b.expiry.label}</span>
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums font-medium text-navy">
                      {formatINR(b.mrp)}
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums text-slate-600">
                      {formatINR(b.purchaseRate)}
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums text-slate-600">
                      {formatINR(b.ptr)}
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums font-semibold text-navy">
                      {b.quantity}
                    </td>
                    <td className="py-3 pr-3 text-right">
                      <Badge variant={b.status === 'Active' ? 'success' : 'warning'} dot>
                        {b.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="xs" icon={Pencil} onClick={() => openEdit(b)} />
                        <Button
                          variant="ghost"
                          size="xs"
                          icon={Trash2}
                          className="text-danger hover:bg-danger-50"
                          onClick={() => setDeleteTarget(b)}
                        />
                      </div>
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
        title={form.id ? 'Edit Batch' : 'Add New Batch'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Batch</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Select
            label="Medicine"
            required
            value={form.medicineId}
            onChange={(e) => setForm((p) => ({ ...p, medicineId: e.target.value }))}
            error={errors.medicineId}
            options={activeTenant.medicines.map((m) => ({
              value: m.id,
              label: `${m.brandName} (${m.packSize})`,
            }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Batch Number"
              required
              value={form.batchNumber}
              onChange={(e) => setForm((p) => ({ ...p, batchNumber: e.target.value }))}
              error={errors.batchNumber}
              placeholder="e.g. DL65-2609A"
            />
            <Select
              label="Batch Status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              options={['Active', 'Quarantined']}
            />
            <Input
              label="Manufacturing Date"
              type="date"
              value={form.mfgDate}
              onChange={(e) => setForm((p) => ({ ...p, mfgDate: e.target.value }))}
            />
            <Input
              label="Expiry Date"
              type="date"
              required
              value={form.expiryDate}
              onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
              error={errors.expiryDate}
            />
            <Input
              label="MRP (₹)"
              type="number"
              step="0.01"
              value={form.mrp}
              onChange={(e) => setForm((p) => ({ ...p, mrp: e.target.value }))}
            />
            <Input
              label="Purchase Price (₹)"
              type="number"
              step="0.01"
              value={form.purchaseRate}
              onChange={(e) => setForm((p) => ({ ...p, purchaseRate: e.target.value }))}
            />
            <Input
              label="PTR — Authorized Only (₹)"
              type="number"
              step="0.01"
              value={form.ptr}
              onChange={(e) => setForm((p) => ({ ...p, ptr: e.target.value }))}
            />
            <Input
              label="Stock Quantity"
              type="number"
              required
              value={form.quantity}
              onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
              error={errors.quantity}
            />
          </div>
          <Input
            label="Distributor / Supplier"
            value={form.supplier}
            onChange={(e) => setForm((p) => ({ ...p, supplier: e.target.value }))}
            placeholder="e.g. Sri Venkateshwara Pharma Distributors"
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteBatch(deleteTarget.id);
          addToast({
            title: 'Batch Deleted',
            description: `Batch ${deleteTarget.batchNumber} removed from LocalStorage.`,
            variant: 'info',
          });
        }}
        title="Delete Batch?"
        description={`Remove batch "${deleteTarget?.batchNumber}" (${deleteTarget?.brandName}) from LocalStorage?`}
        confirmLabel="Delete Batch"
        variant="danger"
      />
    </div>
  );
}
