import React, { useMemo, useState } from 'react';
import { IndianRupee, Search } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Card } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatINR } from '../../utils/formatters';

export function PublicPriceInfoPage() {
  const { activeTenant } = usePharmacy();
  const pub = activeTenant.publicSnapshot || activeTenant;
  const { medicines, profile } = pub;
  const showHospitalPrices =
    profile.pharmacyType === 'Hospital-Based Pharmacy' &&
    profile.hospitalDisclosureApplicable &&
    profile.hospitalDisclosureApproved;
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter(
      (m) =>
        !q ||
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.hsnCode.includes(q)
    );
  }, [medicines, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">Price Information &amp; MRP</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Transparent Maximum Retail Price (MRP), pack size, and GST details at {profile.name}
        </p>
      </div>

      <DemoDisclaimerBanner compact />

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="relative max-w-md w-full">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search medicine or HSN code..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <IndianRupee className="h-3.5 w-3.5 text-primary" />
            All MRPs are inclusive of applicable GST
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                <th className="pb-3 font-semibold">Medicine</th>
                <th className="pb-3 font-semibold">Pack Size</th>
                <th className="pb-3 font-semibold">HSN Code</th>
                <th className="pb-3 font-semibold text-right">GST %</th>
                <th className="pb-3 font-semibold text-right">MRP (Incl. GST)</th>
                {showHospitalPrices && (
                  <>
                    <th className="pb-3 font-semibold text-right">PTR</th>
                    <th className="pb-3 font-semibold text-right">PTC</th>
                  </>
                )}
                <th className="pb-3 font-semibold text-right">Price Category (Demo)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-navy">{m.brandName}</p>
                    <p className="text-xs text-slate-500">{m.genericName}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-600">{m.packSize}</td>
                  <td className="py-3 pr-3 font-mono text-xs text-slate-600">{m.hsnCode}</td>
                  <td className="py-3 pr-3 text-right tabular-nums text-slate-600">
                    {m.gstPercent}%
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums font-bold text-navy">
                    {formatINR(m.mrp)}
                  </td>
                  {showHospitalPrices && (
                    <>
                      <td className="py-3 pr-3 text-right tabular-nums text-xs text-slate-600">
                        {formatINR(m.ptr)}
                      </td>
                      <td className="py-3 pr-3 text-right tabular-nums text-xs text-slate-600">
                        {formatINR(m.ptc ?? m.mrp)}
                      </td>
                    </>
                  )}
                  <td className="py-3 text-right">
                    <Badge variant={m.nppaCapped ? 'primary' : 'neutral'}>
                      {m.nppaCapped ? 'NPPA Scheduled (Demo)' : 'Non-Scheduled'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
