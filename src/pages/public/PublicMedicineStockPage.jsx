import React, { useMemo, useState } from 'react';
import { Search, Pill, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Card } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatDate, formatINR, getStockStatus } from '../../utils/formatters';

function extractStrength(genericName = '') {
  const match = genericName.match(/\d+(?:\.\d+)?\s*(?:mg|mcg|IU\/ml|IU|g|ml)/i);
  return match ? match[0] : 'Standard';
}

const PAGE_SIZE = 6;

export function PublicMedicineStockPage() {
  const { activeTenant } = usePharmacy();
  const pub = activeTenant.publicSnapshot || activeTenant;
  const { medicines, profile, customization } = pub;
  const showHospitalPrices =
    profile.pharmacyType === 'Hospital-Based Pharmacy' &&
    profile.hospitalDisclosureApplicable &&
    profile.hospitalDisclosureApproved;

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [manufacturerFilter, setManufacturerFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('brand_asc');
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(medicines.map((m) => m.category)))],
    [medicines]
  );

  const manufacturers = useMemo(
    () => ['ALL', ...Array.from(new Set(medicines.map((m) => m.manufacturer)))],
    [medicines]
  );

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = medicines
      .map((m) => {
        const totalQty = m.totalQty ?? 0;
        return {
          ...m,
          strength: m.strength || extractStrength(m.genericName),
          lastUpdated: profile.lastStockAudit,
          totalQty,
          stockStatus: getStockStatus(totalQty, m.reorderLevel),
        };
      })
      .filter((m) => {
        const matchesQuery =
          !q ||
          m.brandName.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.manufacturer.toLowerCase().includes(q);
        const matchesCat = categoryFilter === 'ALL' || m.category === categoryFilter;
        const matchesMfg = manufacturerFilter === 'ALL' || m.manufacturer === manufacturerFilter;
        return matchesQuery && matchesCat && matchesMfg;
      });

    list.sort((a, b) => {
      if (sortBy === 'brand_asc') return a.brandName.localeCompare(b.brandName);
      if (sortBy === 'brand_desc') return b.brandName.localeCompare(a.brandName);
      if (sortBy === 'mrp_asc') return a.mrp - b.mrp;
      if (sortBy === 'mrp_desc') return b.mrp - a.mrp;
      if (sortBy === 'stock_desc') return b.totalQty - a.totalQty;
      return 0;
    });

    return list;
  }, [medicines, profile.lastStockAudit, query, categoryFilter, manufacturerFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredAndSorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-navy">Medicine Stock Catalogue</h1>
            <DemoBadge />
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Walk-in counter availability for {profile.name} • Last updated{' '}
            {formatDate(profile.lastStockAudit)}
          </p>
        </div>
      </div>

      <DemoDisclaimerBanner compact />

      {/* Search, Filters & Sort */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search brand, generic, or salt..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={handleFilterChange(setCategoryFilter)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy bg-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'ALL' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by manufacturer"
              value={manufacturerFilter}
              onChange={handleFilterChange(setManufacturerFilter)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy bg-white"
            >
              {manufacturers.map((mfg) => (
                <option key={mfg} value={mfg}>
                  {mfg === 'ALL' ? 'All Manufacturers' : mfg}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 relative">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Sort medicines"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-lg border border-slate-200 pl-8 pr-2 py-2 text-sm text-navy bg-white"
            >
              <option value="brand_asc">Name (A–Z)</option>
              <option value="brand_desc">Name (Z–A)</option>
              <option value="mrp_asc">MRP (Low–High)</option>
              <option value="mrp_desc">MRP (High–Low)</option>
              <option value="stock_desc">Highest Stock</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Catalogue Table */}
      {paginated.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No medicines match your filters"
          description="Try clearing your search or selecting All Categories / All Manufacturers."
        />
      ) : (
        <Card>
          {/* Mobile Stacked Cards (< 768px) */}
          <div className="md:hidden space-y-3">
            {paginated.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-navy">{m.brandName}</p>
                    <p className="text-xs text-slate-500">{m.genericName}</p>
                  </div>
                  <Badge variant={m.stockStatus.variant} dot className="shrink-0">
                    {m.stockStatus.label}
                  </Badge>
                </div>

                <p className="text-xs text-slate-500">
                  {m.manufacturer} • {m.strength} • {m.packSize}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs">
                  <div>
                    <span className="text-slate-400">MRP: </span>
                    <strong className="text-navy tabular-nums">
                      {customization.showPricing ? formatINR(m.mrp) : 'At Counter'}
                    </strong>
                  </div>
                  <span className="text-slate-400">Updated {formatDate(m.lastUpdated)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet & Desktop Table (>= 768px) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Brand &amp; Generic Name</th>
                  <th className="pb-3 font-semibold">Manufacturer</th>
                  <th className="pb-3 font-semibold">Strength</th>
                  <th className="pb-3 font-semibold">Pack Size</th>
                  <th className="pb-3 font-semibold text-right">MRP</th>
                  {showHospitalPrices && (
                    <>
                      <th className="pb-3 font-semibold text-right">PTR</th>
                      <th className="pb-3 font-semibold text-right">PTC</th>
                    </>
                  )}
                  <th className="pb-3 font-semibold text-right">Availability</th>
                  <th className="pb-3 font-semibold text-right">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-3">
                      <p className="font-semibold text-navy">{m.brandName}</p>
                      <p className="text-xs text-slate-500">{m.genericName}</p>
                      <span className="inline-block mt-1 text-[10px] font-medium text-slate-400">
                        {m.category} • {m.schedule}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3 text-xs text-slate-600">{m.manufacturer}</td>
                    <td className="py-3.5 pr-3 text-xs font-medium text-navy">{m.strength}</td>
                    <td className="py-3.5 pr-3 text-xs text-slate-600">{m.packSize}</td>
                    <td className="py-3.5 pr-3 text-right font-bold text-navy tabular-nums">
                      {customization.showPricing ? formatINR(m.mrp) : 'At Counter'}
                    </td>
                    {showHospitalPrices && (
                      <>
                        <td className="py-3.5 pr-3 text-right text-xs text-slate-600 tabular-nums">
                          {formatINR(m.ptr)}
                        </td>
                        <td className="py-3.5 pr-3 text-right text-xs text-slate-600 tabular-nums">
                          {formatINR(m.ptc ?? m.mrp)}
                        </td>
                      </>
                    )}
                    <td className="py-3.5 pr-3 text-right">
                      <Badge variant={m.stockStatus.variant} dot>
                        {m.stockStatus.label}
                      </Badge>
                    </td>
                    <td className="py-3.5 text-right text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(m.lastUpdated)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>
              Showing{' '}
              <strong className="text-navy">
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)}
              </strong>{' '}
              of <strong className="text-navy">{filteredAndSorted.length}</strong> medicines (Demo Data)
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="xs"
                icon={ChevronLeft}
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="px-2 font-medium text-navy">
                Page {safePage} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="xs"
                iconRight={ChevronRight}
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
