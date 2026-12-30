import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ShieldAlert, Pill, Info } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Card } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatINR, getStockStatus } from '../../utils/formatters';

const QUICK_SALTS = ['Paracetamol', 'Amoxycillin', 'Telmisartan', 'Metformin', 'Insulin', 'Calcium'];

export function PublicMedicineSearchPage() {
  const { activeTenant } = usePharmacy();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const pub = activeTenant.publicSnapshot || activeTenant;
  const { medicines, customization, profile } = pub;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines
      .map((m) => {
        const totalQty = m.totalQty ?? 0;
        return { ...m, totalQty, stockStatus: getStockStatus(totalQty, m.reorderLevel) };
      })
      .filter(
        (m) =>
          !q ||
          m.brandName.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          m.manufacturer.toLowerCase().includes(q)
      );
  }, [medicines, query]);

  const updateSearch = (val) => {
    setQuery(val);
    if (val.trim()) setSearchParams({ q: val });
    else setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">Medicine Search</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Instant lookup for brand names, generic compositions, and counter availability at{' '}
          {profile.name}
        </p>
      </div>

      <DemoDisclaimerBanner compact />

      <Card className="space-y-4">
        <div className="relative">
          <Search className="h-5 w-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => updateSearch(e.target.value)}
            placeholder="Type brand name, generic salt, or category (e.g. Dolo, Antibiotic, Insulin)..."
            className="w-full rounded-xl border border-slate-200 pl-11 pr-4 py-3 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">Quick lookups:</span>
          {QUICK_SALTS.map((salt) => (
            <button
              key={salt}
              type="button"
              onClick={() => updateSearch(salt)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-700 hover:border-primary hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              {salt}
            </button>
          ))}
          {query && (
            <button
              type="button"
              onClick={() => updateSearch('')}
              className="text-primary font-semibold hover:underline ml-1"
            >
              Clear search
            </button>
          )}
        </div>
      </Card>

      {results.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No matching medicines found"
          description="Try searching by generic salt or contact our store desk to check special-order availability."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((med) => (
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

                <h3 className="mt-3 text-base font-bold text-navy">{med.brandName}</h3>
                <p className="text-xs text-slate-600 mt-0.5">{med.genericName}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {med.manufacturer} • {med.packSize}
                </p>

                {med.schedule !== 'OTC' && (
                  <p className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    Valid doctor prescription required at counter
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                {customization.showPricing ? (
                  <div>
                    <span className="text-slate-400">MRP: </span>
                    <span className="font-bold text-navy text-sm tabular-nums">
                      {formatINR(med.mrp)}
                    </span>
                  </div>
                ) : (
                  <span className="text-slate-400">Ask at counter</span>
                )}
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Info className="h-3.5 w-3.5 text-primary" />
                  Walk-in dispensing
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
