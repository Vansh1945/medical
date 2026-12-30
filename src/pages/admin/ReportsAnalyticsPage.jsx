import React, { useMemo, useState } from 'react';
import { Download, Printer, Calendar } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { exportToCSV, formatDate, formatDateTime, formatINR, getExpiryStatus } from '../../utils/formatters';

const REPORT_TABS = [
  { key: 'inventory', label: 'Inventory Report' },
  { key: 'low_stock', label: 'Low Stock Report' },
  { key: 'expiry', label: 'Expiry Report' },
  { key: 'weekly', label: 'Weekly Stock Update Report' },
  { key: 'category', label: 'Medicine Category Report' },
  { key: 'history', label: 'Stock History Report' },
];

export function ReportsAnalyticsPage() {
  const { activeTenant } = usePharmacy();
  const { addToast } = useToast();
  const { medicines, batches, stockHistory, weeklySubmissions = [] } = activeTenant;

  const [activeReport, setActiveReport] = useState('inventory');
  const [fromDate, setFromDate] = useState('2026-12-01');
  const [toDate, setToDate] = useState('2028-12-31');

  const inDateRange = (dateStr) => {
    if (!dateStr) return true;
    const d = dateStr.slice(0, 10);
    return (!fromDate || d >= fromDate) && (!toDate || d <= toDate);
  };

  const inventoryRows = useMemo(() => {
    return medicines.map((m) => {
      const qty = batches
        .filter((b) => b.medicineId === m.id && b.status === 'Active')
        .reduce((s, b) => s + b.quantity, 0);
      return {
        ...m,
        qty,
        mrpValue: qty * m.mrp,
      };
    });
  }, [medicines, batches]);

  const lowStockRows = useMemo(
    () => inventoryRows.filter((m) => m.qty <= m.reorderLevel),
    [inventoryRows]
  );

  const expiryRows = useMemo(() => {
    return batches
      .filter((b) => inDateRange(b.expiryDate))
      .map((b) => {
        const med = medicines.find((m) => m.id === b.medicineId);
        return {
          ...b,
          brandName: med?.brandName || 'Unknown',
          mrpValue: b.quantity * (med?.mrp || 0),
          expiry: getExpiryStatus(b.expiryDate),
        };
      })
      .sort((a, b) => a.expiry.days - b.expiry.days);
  }, [batches, medicines, fromDate, toDate]);

  const weeklyRows = useMemo(
    () => weeklySubmissions.filter((w) => inDateRange(w.submittedAt)),
    [weeklySubmissions, fromDate, toDate]
  );

  const categoryRows = useMemo(() => {
    const map = {};
    inventoryRows.forEach((m) => {
      const cat = m.category;
      if (!map[cat]) map[cat] = { category: cat, skuCount: 0, totalUnits: 0, mrpValue: 0 };
      map[cat].skuCount += 1;
      map[cat].totalUnits += m.qty;
      map[cat].mrpValue += m.mrpValue;
    });
    return Object.values(map);
  }, [inventoryRows]);

  const historyRows = useMemo(
    () => stockHistory.filter((h) => inDateRange(h.date)),
    [stockHistory, fromDate, toDate]
  );

  const handleExportCSV = () => {
    if (activeReport === 'inventory') {
      exportToCSV(
        `${activeTenant.slug}-inventory-report.csv`,
        ['Brand Name', 'Generic', 'Manufacturer', 'Category', 'Active Qty', 'MRP', 'Stock Value'],
        inventoryRows.map((r) => [r.brandName, r.genericName, r.manufacturer, r.category, r.qty, r.mrp, r.mrpValue.toFixed(2)])
      );
    } else if (activeReport === 'low_stock') {
      exportToCSV(
        `${activeTenant.slug}-low-stock-report.csv`,
        ['Brand Name', 'Rack', 'Current Qty', 'Reorder Level', 'Deficit'],
        lowStockRows.map((r) => [r.brandName, r.rackLocation, r.qty, r.reorderLevel, Math.max(0, r.reorderLevel - r.qty)])
      );
    } else if (activeReport === 'expiry') {
      exportToCSV(
        `${activeTenant.slug}-expiry-report.csv`,
        ['Medicine', 'Batch', 'Expiry Date', 'Qty', 'Status', 'Value at Risk'],
        expiryRows.map((r) => [r.brandName, r.batchNumber, r.expiryDate, r.quantity, r.expiry.label, r.mrpValue.toFixed(2)])
      );
    } else if (activeReport === 'weekly') {
      exportToCSV(
        `${activeTenant.slug}-weekly-updates-report.csv`,
        ['Week', 'Status', 'Submitted By', 'Submitted At', 'Reviewed By', 'Decided By'],
        weeklyRows.map((r) => [r.weekLabel, r.status, r.submittedBy, r.submittedAt, r.reviewedBy || '', r.decidedBy || ''])
      );
    } else if (activeReport === 'category') {
      exportToCSV(
        `${activeTenant.slug}-category-report.csv`,
        ['Category', 'SKUs', 'Total Units', 'MRP Value'],
        categoryRows.map((r) => [r.category, r.skuCount, r.totalUnits, r.mrpValue.toFixed(2)])
      );
    } else {
      exportToCSV(
        `${activeTenant.slug}-stock-history-report.csv`,
        ['Date', 'Medicine', 'Batch', 'Type', 'Prev Qty', 'New Qty', 'Delta', 'Updated By'],
        historyRows.map((r) => [r.date, r.medicineName, r.batchNumber, r.type, r.previousQty, r.newQty, r.delta, r.updatedBy])
      );
    }
    addToast({ title: 'Report Exported', description: `Downloaded ${activeReport} CSV.` });
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="Reports &amp; Analytics"
          description="Generate, filter, export (CSV), and print operational pharmacy reports (DEMO DATA)"
          showDemoBadge
          actions={
            <>
              <Button variant="secondary" size="sm" icon={Printer} onClick={() => window.print()}>
                Print Report
              </Button>
              <Button size="sm" icon={Download} onClick={handleExportCSV}>
                Export CSV
              </Button>
            </>
          }
        />
      </div>

      {/* Report Tabs + Date Filters */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {REPORT_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveReport(t.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeReport === t.key
                  ? 'bg-navy text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs print:hidden">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500">
            <Calendar className="h-3.5 w-3.5 text-primary" /> Date Filter:
          </span>
          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-navy"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-navy"
          />
        </div>

        {/* Report Content */}
        <div className="overflow-x-auto pt-2">
          {activeReport === 'inventory' && (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="pb-2.5 font-semibold">Medicine</th>
                  <th className="pb-2.5 font-semibold">Category</th>
                  <th className="pb-2.5 font-semibold text-right">Active Qty</th>
                  <th className="pb-2.5 font-semibold text-right">MRP</th>
                  <th className="pb-2.5 font-semibold text-right">Stock MRP Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventoryRows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-semibold text-navy">{r.brandName}</td>
                    <td className="py-2.5 pr-3 text-xs text-slate-600">{r.category}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{r.qty}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{formatINR(r.mrp)}</td>
                    <td className="py-2.5 text-right tabular-nums font-semibold text-navy">
                      {formatINR(r.mrpValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'low_stock' && (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="pb-2.5 font-semibold">Medicine</th>
                  <th className="pb-2.5 font-semibold">Rack</th>
                  <th className="pb-2.5 font-semibold text-right">Current Qty</th>
                  <th className="pb-2.5 font-semibold text-right">Reorder Level</th>
                  <th className="pb-2.5 font-semibold text-right">Deficit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStockRows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-semibold text-navy">{r.brandName}</td>
                    <td className="py-2.5 pr-3 text-xs text-slate-600">{r.rackLocation}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums font-bold text-danger">
                      {r.qty}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{r.reorderLevel}</td>
                    <td className="py-2.5 text-right tabular-nums font-semibold text-amber-700">
                      {Math.max(0, r.reorderLevel - r.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'expiry' && (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="pb-2.5 font-semibold">Medicine &amp; Batch</th>
                  <th className="pb-2.5 font-semibold">Expiry Date</th>
                  <th className="pb-2.5 font-semibold text-right">Qty</th>
                  <th className="pb-2.5 font-semibold text-right">MRP Value</th>
                  <th className="pb-2.5 font-semibold text-right">Window</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expiryRows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3">
                      <span className="font-semibold text-navy block">{r.brandName}</span>
                      <span className="font-mono text-[11px] text-slate-400">{r.batchNumber}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-xs">{formatDate(r.expiryDate)}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{r.quantity}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{formatINR(r.mrpValue)}</td>
                    <td className="py-2.5 text-right">
                      <Badge variant={r.expiry.variant}>{r.expiry.label}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'weekly' && (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="pb-2.5 font-semibold">Week</th>
                  <th className="pb-2.5 font-semibold">Submitted By</th>
                  <th className="pb-2.5 font-semibold">Reviewed By</th>
                  <th className="pb-2.5 font-semibold">Decided By</th>
                  <th className="pb-2.5 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {weeklyRows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-semibold text-navy">{r.weekLabel}</td>
                    <td className="py-2.5 pr-3 text-xs">{r.submittedBy}</td>
                    <td className="py-2.5 pr-3 text-xs">{r.reviewedBy || '—'}</td>
                    <td className="py-2.5 pr-3 text-xs">{r.decidedBy || '—'}</td>
                    <td className="py-2.5 text-right">
                      <Badge
                        variant={
                          r.status === 'Approved'
                            ? 'success'
                            : r.status === 'Rejected'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {r.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'category' && (
            <div className="space-y-6">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryRows} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip formatter={(v) => formatINR(v)} />
                    <Bar dataKey="mrpValue" name="MRP Value" fill="#0D9488" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                    <th className="pb-2.5 font-semibold">Category</th>
                    <th className="pb-2.5 font-semibold text-right">SKUs</th>
                    <th className="pb-2.5 font-semibold text-right">Total Units</th>
                    <th className="pb-2.5 font-semibold text-right">MRP Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categoryRows.map((r) => (
                    <tr key={r.category}>
                      <td className="py-2.5 pr-3 font-semibold text-navy">{r.category}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{r.skuCount}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{r.totalUnits}</td>
                      <td className="py-2.5 text-right tabular-nums font-semibold text-navy">
                        {formatINR(r.mrpValue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeReport === 'history' && (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="pb-2.5 font-semibold">Date &amp; Time</th>
                  <th className="pb-2.5 font-semibold">Medicine &amp; Batch</th>
                  <th className="pb-2.5 font-semibold">Type</th>
                  <th className="pb-2.5 font-semibold text-right">Prev → New</th>
                  <th className="pb-2.5 font-semibold">Updated By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyRows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 text-xs text-slate-500">
                      {formatDateTime(r.date)}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-navy">
                      {r.medicineName} ({r.batchNumber})
                    </td>
                    <td className="py-2.5 pr-3 text-xs">{r.type}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      {r.previousQty} → <strong>{r.newQty}</strong>
                    </td>
                    <td className="py-2.5 text-xs">{r.updatedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
