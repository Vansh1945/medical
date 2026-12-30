import React, { useMemo, useState } from 'react';
import { ShieldAlert, CalendarClock, CheckCircle2 } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDate, formatINR, getExpiryStatus } from '../../utils/formatters';

export function ExpiryManagementPage() {
  const { activeTenant, quarantineBatch } = usePharmacy();
  const { addToast } = useToast();
  const [bucket, setBucket] = useState('ALL');

  const enriched = useMemo(() => {
    return activeTenant.batches
      .map((b) => {
        const med = activeTenant.medicines.find((m) => m.id === b.medicineId);
        const expiry = getExpiryStatus(b.expiryDate);
        return {
          ...b,
          brandName: med?.brandName || 'Unknown',
          rackLocation: med?.rackLocation || '—',
          mrpValue: b.quantity * (med?.mrp || 0),
          expiry,
        };
      })
      .sort((a, b) => a.expiry.days - b.expiry.days);
  }, [activeTenant.batches, activeTenant.medicines]);

  const counts = useMemo(() => {
    return {
      expired: enriched.filter((b) => b.expiry.key === 'expired').length,
      critical: enriched.filter((b) => b.expiry.key === 'critical').length,
      warning: enriched.filter((b) => b.expiry.key === 'warning').length,
      safe: enriched.filter((b) => b.expiry.key === 'safe').length,
      atRiskValue: enriched
        .filter((b) => b.expiry.key !== 'safe')
        .reduce((s, b) => s + b.mrpValue, 0),
    };
  }, [enriched]);

  const filtered = useMemo(() => {
    if (bucket === 'ALL') return enriched;
    return enriched.filter((b) => b.expiry.key === bucket);
  }, [enriched, bucket]);

  const handleQuarantine = (b) => {
    quarantineBatch(b.id, `Quarantined from Expiry Management (${b.expiry.label})`);
    addToast({
      title: 'Batch Quarantined',
      description: `${b.brandName} (${b.batchNumber}) moved to Quarantine status.`,
      variant: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expiry Management"
        description="Monitor expired, 30-day critical, and 90-day near-expiry batches to prevent dispensing"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Expired Batches"
          value={counts.expired}
          subtext="Must remain quarantined"
          icon={ShieldAlert}
          tone="danger"
        />
        <StatCard
          title="Critical (≤ 30 Days)"
          value={counts.critical}
          subtext="Immediate distributor return check"
          icon={CalendarClock}
          tone="danger"
        />
        <StatCard
          title="Watchlist (≤ 90 Days)"
          value={counts.warning}
          subtext="Prioritize FEFO dispensing"
          icon={CalendarClock}
          tone="warning"
        />
        <StatCard
          title="MRP Value at Risk"
          value={formatINR(counts.atRiskValue)}
          subtext="Combined ≤90d & expired value"
          icon={CheckCircle2}
          tone="navy"
        />
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {[
            { key: 'ALL', label: `All Batches (${enriched.length})` },
            { key: 'expired', label: `Expired (${counts.expired})` },
            { key: 'critical', label: `≤ 30 Days (${counts.critical})` },
            { key: 'warning', label: `≤ 90 Days (${counts.warning})` },
            { key: 'safe', label: `Safe (${counts.safe})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setBucket(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                bucket === tab.key
                  ? 'bg-navy text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No batches in this expiry window"
            description="Select another filter tab to inspect other batches."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Medicine</th>
                  <th className="pb-3 font-semibold">Batch</th>
                  <th className="pb-3 font-semibold">Rack</th>
                  <th className="pb-3 font-semibold">Expiry Date</th>
                  <th className="pb-3 font-semibold text-right">Qty</th>
                  <th className="pb-3 font-semibold text-right">Est. MRP</th>
                  <th className="pb-3 font-semibold text-right">Window</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80">
                    <td className="py-3 pr-3 font-semibold text-navy">{b.brandName}</td>
                    <td className="py-3 pr-3 font-mono text-slate-600">{b.batchNumber}</td>
                    <td className="py-3 pr-3 text-xs text-slate-500">{b.rackLocation}</td>
                    <td className="py-3 pr-3 text-slate-700">{formatDate(b.expiryDate)}</td>
                    <td className="py-3 pr-3 text-right tabular-nums font-medium">{b.quantity}</td>
                    <td className="py-3 pr-3 text-right tabular-nums text-slate-600">
                      {formatINR(b.mrpValue)}
                    </td>
                    <td className="py-3 pr-3 text-right">
                      <Badge variant={b.expiry.variant} dot>
                        {b.expiry.label}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      {b.status === 'Quarantined' ? (
                        <Badge variant="neutral">Quarantined</Badge>
                      ) : b.expiry.key !== 'safe' ? (
                        <Button
                          variant="outlineDanger"
                          size="xs"
                          onClick={() => handleQuarantine(b)}
                        >
                          Quarantine
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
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
