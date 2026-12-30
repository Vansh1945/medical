import React, { useMemo, useState } from 'react';
import { Search, Pill, Info, ShieldAlert } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatINR, getStockStatus } from '../../utils/formatters';

export function PublicMedicinesPage() {
  const { activeTenant } = usePharmacy();
  const { medicines, batches, customization, profile } = activeTenant;

  const [query, setQuery] = useState('');
  const [scheduleFilter, setScheduleFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(medicines.map((m) => m.category)))],
    [medicines]
  );

  const enriched = useMemo(() => {
    return medicines
      .map((m) => {
        const totalQty = batches
          .filter((b) => b.medicineId === m.id && b.status === 'Active')
          .reduce((sum, b) => sum + b.quantity, 0);
        return {
          ...m,
          totalQty,
          stockStatus: getStockStatus(totalQty, m.reorderLevel),
        };
      })
      .filter((m) => {
        const q = query.trim().toLowerCase();
        const matchesQuery =
          !q ||
          m.brandName.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.manufacturer.toLowerCase().includes(q);
        const matchesSchedule = scheduleFilter === 'ALL' || m.schedule === scheduleFilter;
        const matchesCategory = categoryFilter === 'ALL' || m.category === categoryFilter;
        return matchesQuery && matchesSchedule && matchesCategory;
      });
  }, [medicines, batches, query, scheduleFilter, categoryFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-navy">Medicine Availability Directory</h1>
            <DemoBadge />
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Walk-in availability &amp; MRP lookup for {profile.name}. No online ordering or payment.
          </p>
        </div>
      </div>

      <DemoDisclaimerBanner compact />

      {/* Search & Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by brand name, generic salt, or manufacturer..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={scheduleFilter}
              onChange={(e) => setScheduleFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy bg-white focus:outline-none focus:ring-2 focus:ring-primary/25"
            >
              <option value="ALL">All Schedules</option>
              <option value="OTC">OTC (Over the Counter)</option>
              <option value="Schedule H">Schedule H (Rx Required)</option>
              <option value="Schedule H1">Schedule H1 (Strict Rx)</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy bg-white focus:outline-none focus:ring-2 focus:ring-primary/25"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'ALL' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Results */}
      {enriched.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No matching medicines found"
          description="Try clearing your search query or selecting a different schedule filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enriched.map((med) => (
            <Card key={med.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Badge
                    variant={
                      med.schedule === 'OTC'
                        ? 'primary'
                        : med.schedule === 'Schedule H1'
                        ? 'danger'
                        : 'navy'
                    }
                  >
                    {med.schedule}
                  </Badge>
                  <Badge variant={med.stockStatus.variant} dot>
                    {med.stockStatus.label}
                  </Badge>
                </div>

                <h3 className="mt-3 text-base font-semibold text-navy">{med.brandName}</h3>
                <p className="text-xs text-slate-600 mt-0.5">{med.genericName}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {med.manufacturer} • {med.packSize}
                </p>

                {med.schedule !== 'OTC' && (
                  <p className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2 py-1">
                    <ShieldAlert className="h-3 w-3 shrink-0" />
                    Valid doctor prescription required at counter
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                {customization.showPricing ? (
                  <div>
                    <span className="text-slate-400">MRP (Incl. GST): </span>
                    <span className="font-bold text-navy text-sm tabular-nums">
                      {formatINR(med.mrp)}
                    </span>
                  </div>
                ) : (
                  <span className="text-slate-400">Inquire at counter</span>
                )}
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Info className="h-3.5 w-3.5 text-primary" />
                  In-store only
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
