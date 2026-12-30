import React, { useMemo, useState } from 'react';
import { Pencil, Search } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { formatINR } from '../../utils/formatters';

export function PriceInfoPage() {
  const { activeTenant, saveMedicine } = usePharmacy();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [mrp, setMrp] = useState('');
  const [ptr, setPtr] = useState('');
  const [gstPercent, setGstPercent] = useState('12');
  const [error, setError] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeTenant.medicines.filter(
      (m) =>
        !q ||
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.hsnCode.includes(q)
    );
  }, [activeTenant.medicines, query]);

  const openEdit = (med) => {
    setEditing(med);
    setMrp(String(med.mrp));
    setPtr(String(med.ptr));
    setGstPercent(String(med.gstPercent));
    setError('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    const numMrp = Number(mrp);
    const numPtr = Number(ptr);
    if (!numMrp || numMrp <= 0 || !numPtr || numPtr <= 0) {
      setError('MRP and PTR must be positive numbers.');
      return;
    }
    if (numPtr > numMrp) {
      setError('PTR cannot be greater than MRP.');
      return;
    }
    saveMedicine({
      ...editing,
      mrp: numMrp,
      ptr: numPtr,
      gstPercent: Number(gstPercent),
    });
    addToast({
      title: 'Price Information Updated',
      description: `Updated MRP (${formatINR(numMrp)}) for ${editing.brandName}.`,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Price Information &amp; Margins"
        description="MRP, PTR (Price to Retailer), GST slab, HSN codes, and NPPA ceiling indicators (Demo)"
        showDemoBadge
      />

      <Card>
        <div className="mb-5 relative max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search medicine or HSN code..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                <th className="pb-3 font-semibold">Medicine</th>
                <th className="pb-3 font-semibold">HSN</th>
                <th className="pb-3 font-semibold text-right">GST %</th>
                <th className="pb-3 font-semibold text-right">PTR (₹)</th>
                <th className="pb-3 font-semibold text-right">MRP (₹)</th>
                <th className="pb-3 font-semibold text-right">Margin %</th>
                <th className="pb-3 font-semibold text-center">NPPA Cap (Demo)</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((m) => {
                const marginPct = m.mrp > 0 ? (((m.mrp - m.ptr) / m.mrp) * 100).toFixed(1) : '0.0';
                return (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-navy">{m.brandName}</p>
                      <p className="text-[11px] text-slate-400">{m.packSize}</p>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-slate-600">{m.hsnCode}</td>
                    <td className="py-3 pr-3 text-right tabular-nums text-slate-600">
                      {m.gstPercent}%
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums text-slate-600">
                      {formatINR(m.ptr)}
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums font-bold text-navy">
                      {formatINR(m.mrp)}
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums font-medium text-primary">
                      {marginPct}%
                    </td>
                    <td className="py-3 pr-3 text-center">
                      <Badge variant={m.nppaCapped ? 'primary' : 'neutral'}>
                        {m.nppaCapped ? 'Scheduled Cap' : 'Non-Scheduled'}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <Button variant="ghost" size="xs" icon={Pencil} onClick={() => openEdit(m)}>
                        Update
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Update Price — ${editing?.brandName || ''}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Price</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="MRP (₹)"
            type="number"
            step="0.01"
            required
            value={mrp}
            onChange={(e) => setMrp(e.target.value)}
          />
          <Input
            label="PTR — Price to Retailer (₹)"
            type="number"
            step="0.01"
            required
            value={ptr}
            onChange={(e) => setPtr(e.target.value)}
          />
          <Input
            label="GST Slab (%)"
            type="number"
            value={gstPercent}
            onChange={(e) => setGstPercent(e.target.value)}
          />
          {error && <p className="text-xs text-danger">{error}</p>}
        </form>
      </Modal>
    </div>
  );
}
