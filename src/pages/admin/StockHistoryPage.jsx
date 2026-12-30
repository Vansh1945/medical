import React, { useMemo, useState } from 'react';
import { History, Search, Download } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { exportToCSV, formatDateTime } from '../../utils/formatters';

export function StockHistoryPage() {
  const { activeTenant } = usePharmacy();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const rows = useMemo(() => {
    return activeTenant.stockHistory.filter((item) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.medicineName.toLowerCase().includes(q) ||
        item.batchNumber.toLowerCase().includes(q) ||
        item.updatedBy.toLowerCase().includes(q);
      const matchesType = typeFilter === 'ALL' || item.type === typeFilter;
      return matchesQuery && matchesType;
    });
  }, [activeTenant.stockHistory, query, typeFilter]);

  const handleExport = () => {
    exportToCSV(
      `${activeTenant.slug}-stock-history.csv`,
      ['Timestamp', 'Medicine', 'Batch', 'Type', 'Prev Qty', 'New Qty', 'Delta', 'Updated By', 'Notes'],
      rows.map((r) => [
        r.date,
        r.medicineName,
        r.batchNumber,
        r.type,
        r.previousQty,
        r.newQty,
        r.delta,
        r.updatedBy,
        r.notes,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Update History"
        description="Chronological ledger of weekly audits, purchase inwards, and quarantine actions"
        actions={
          <Button variant="secondary" size="sm" icon={Download} onClick={handleExport}>
            Export CSV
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
              placeholder="Search medicine, batch, or staff..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy bg-white"
          >
            <option value="ALL">All Update Types</option>
            <option value="Weekly Audit">Weekly Audit</option>
            <option value="Purchase Inward">Purchase Inward</option>
            <option value="Expiry Quarantine">Expiry Quarantine</option>
          </select>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={History}
            title="No stock history entries found"
            description="Stock adjustments made in Weekly Stock Updates or Expiry Management appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Date &amp; Time</th>
                  <th className="pb-3 font-semibold">Medicine &amp; Batch</th>
                  <th className="pb-3 font-semibold">Event Type</th>
                  <th className="pb-3 font-semibold text-right">Prev → New</th>
                  <th className="pb-3 font-semibold text-right">Delta</th>
                  <th className="pb-3 font-semibold">Updated By</th>
                  <th className="pb-3 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(r.date)}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-navy">{r.medicineName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{r.batchNumber}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <Badge
                        variant={
                          r.type === 'Expiry Quarantine'
                            ? 'danger'
                            : r.type === 'Purchase Inward'
                            ? 'success'
                            : 'navy'
                        }
                      >
                        {r.type}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums text-xs text-slate-600">
                      {r.previousQty} → <strong className="text-navy">{r.newQty}</strong>
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums font-semibold">
                      <span
                        className={
                          r.delta > 0
                            ? 'text-emerald-600'
                            : r.delta < 0
                            ? 'text-amber-600'
                            : 'text-slate-400'
                        }
                      >
                        {r.delta > 0 ? `+${r.delta}` : r.delta}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-xs font-medium text-navy">{r.updatedBy}</td>
                    <td className="py-3 text-xs text-slate-500 max-w-xs truncate">{r.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
