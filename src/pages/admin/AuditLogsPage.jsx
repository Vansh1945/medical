import React, { useMemo, useState } from 'react';
import { Download, ScrollText, Search } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { exportToCSV, formatDate } from '../../utils/formatters';

export function AuditLogsPage() {
  const { activeTenant } = usePharmacy();
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');

  const modules = useMemo(
    () => ['ALL', ...Array.from(new Set(activeTenant.auditLogs.map((l) => l.module)))],
    [activeTenant.auditLogs]
  );

  const logs = useMemo(() => {
    return activeTenant.auditLogs.filter((l) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q) ||
        (l.actorRole || '').toLowerCase().includes(q) ||
        l.module.toLowerCase().includes(q);
      const matchesModule = moduleFilter === 'ALL' || l.module === moduleFilter;
      return matchesQuery && matchesModule;
    });
  }, [activeTenant.auditLogs, query, moduleFilter]);

  const handleExport = () => {
    exportToCSV(
      `${activeTenant.slug}-audit-logs.csv`,
      ['Activity', 'User Name', 'Role', 'Module', 'Date', 'Time', 'Previous Value', 'Updated Value'],
      logs.map((l) => {
        const d = new Date(l.timestamp);
        return [
          l.action,
          l.actor,
          l.actorRole || 'Demo Admin',
          l.module,
          formatDate(l.timestamp),
          Number.isNaN(d.getTime()) ? '—' : d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          l.previousValue || '—',
          l.updatedValue || '—',
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Automatic chronological activity trail with user, role, date/time, and before/after values"
        showDemoBadge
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
              placeholder="Search activity, user name, role, or module..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy bg-white"
          >
            {modules.map((m) => (
              <option key={m} value={m}>
                {m === 'ALL' ? 'All Modules' : m}
              </option>
            ))}
          </select>
        </div>

        {logs.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title="No audit events match your filter"
            description="Perform actions in any module to record new audit entries."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="pb-3 font-semibold">Activity</th>
                  <th className="pb-3 font-semibold">User Name</th>
                  <th className="pb-3 font-semibold">Role</th>
                  <th className="pb-3 font-semibold">Module</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Time</th>
                  <th className="pb-3 font-semibold">Previous Value</th>
                  <th className="pb-3 font-semibold">Updated Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => {
                  const d = new Date(l.timestamp);
                  const timeStr = Number.isNaN(d.getTime())
                    ? '—'
                    : d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
                  return (
                    <tr key={l.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3 font-medium text-navy">{l.action}</td>
                      <td className="py-3 pr-3 text-xs font-semibold text-navy">{l.actor}</td>
                      <td className="py-3 pr-3">
                        <Badge variant="neutral">{l.actorRole || 'Demo Admin'}</Badge>
                      </td>
                      <td className="py-3 pr-3">
                        <Badge variant="navy">{l.module}</Badge>
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(l.timestamp)}
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-500 whitespace-nowrap">
                        {timeStr}
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-500">
                        {l.previousValue || '—'}
                      </td>
                      <td className="py-3 text-xs font-medium text-primary">
                        {l.updatedValue || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
