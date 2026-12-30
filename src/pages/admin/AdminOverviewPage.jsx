import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Pill,
  Layers,
  AlertTriangle,
  CalendarClock,
  ShieldAlert,
  ClipboardCheck,
  ArrowUpRight,
  CheckCircle2,
  History,
  ShieldCheck,
  Building2,
  Globe,
  QrCode,
  FileBadge2,
  UserCheck,
  ExternalLink,
  Briefcase,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend,
} from 'recharts';
import { usePharmacy } from '../../context/PharmacyContext';
import { normalizeDemoRole } from '../../data/rbacConfig';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatDate, formatDateTime, formatINR, getExpiryStatus } from '../../utils/formatters';

const PIE_COLORS = ['#0D9488', '#F59E0B', '#DC2626', '#102A43'];

export function AdminOverviewPage() {
  const { tenants, activeTenant, currentDemoRole, setActiveTenantId } = usePharmacy();
  const role = normalizeDemoRole(currentDemoRole);
  const {
    medicines,
    batches,
    licences,
    pharmacists,
    stockHistory,
    weeklySubmissions = [],
    profile,
    publicSnapshot,
  } = activeTenant;

  const stats = useMemo(() => {
    const activeBatches = batches.filter((b) => b.status === 'Active');
    const totalUnits = activeBatches.reduce((sum, b) => sum + b.quantity, 0);
    const inventoryValue = activeBatches.reduce((sum, b) => {
      const med = medicines.find((m) => m.id === b.medicineId);
      return sum + b.quantity * (med?.mrp || 0);
    }, 0);

    let expiredCount = 0;
    let criticalCount = 0;
    let warningCount = 0;
    let safeCount = 0;

    batches.forEach((b) => {
      const st = getExpiryStatus(b.expiryDate);
      if (st.key === 'expired') expiredCount += 1;
      else if (st.key === 'critical') criticalCount += 1;
      else if (st.key === 'warning') warningCount += 1;
      else safeCount += 1;
    });

    const lowStockMeds = medicines.filter((m) => {
      const qty = activeBatches
        .filter((b) => b.medicineId === m.id)
        .reduce((s, b) => s + b.quantity, 0);
      return qty <= m.reorderLevel;
    });

    const activeLicences = licences.filter((l) => l.status === 'Active').length;
    const onDutyCount = pharmacists.filter((p) => p.onDuty).length;
    const pendingReviews = weeklySubmissions.filter(
      (s) => s.status === 'Pending Pharmacist Review' || s.status === 'Pending Owner Approval'
    ).length;

    return {
      totalMedicines: medicines.length,
      totalUnits,
      inventoryValue,
      expiredCount,
      expiringCount: criticalCount + warningCount,
      safeCount,
      warningCount,
      criticalCount,
      lowStockCount: lowStockMeds.length,
      activeLicences,
      renewalDueLicences: licences.length - activeLicences,
      onDutyCount,
      pendingReviews,
    };
  }, [medicines, batches, licences, pharmacists, weeklySubmissions]);

  const inventoryOverviewData = useMemo(() => {
    return medicines.slice(0, 7).map((m) => {
      const qty = batches
        .filter((b) => b.medicineId === m.id && b.status === 'Active')
        .reduce((s, b) => s + b.quantity, 0);
      return {
        name: m.brandName.split(' ').slice(0, 2).join(' '),
        stock: qty,
        reorder: m.reorderLevel,
      };
    });
  }, [medicines, batches]);

  const expiryPieData = [
    { name: 'Safe (>90d)', value: stats.safeCount },
    { name: 'Expiring ≤90d', value: stats.warningCount },
    { name: 'Critical ≤30d', value: stats.criticalCount },
    { name: 'Expired', value: stats.expiredCount },
  ].filter((d) => d.value > 0);

  // 1. SUPER ADMIN DASHBOARD
  if (role === 'Super Admin') {
    const activePharmacies = tenants.filter((t) => t.active !== false).length;
    const totalPendingReviews = tenants.reduce(
      (s, t) =>
        s +
        (t.weeklySubmissions || []).filter(
          (w) => w.status === 'Pending Pharmacist Review' || w.status === 'Pending Owner Approval'
        ).length,
      0
    );

    return (
      <div className="space-y-6">
        <PageHeader
          title="Super Admin System Overview"
          description="Multi-tenant platform metrics across all demo pharmacies"
          showDemoBadge
          actions={
            <>
              <Link to="/admin/pharmacies">
                <Button variant="secondary" size="sm" icon={Building2}>
                  Manage Pharmacies
                </Button>
              </Link>
              <Link to="/admin/leads">
                <Button size="sm" icon={Briefcase}>
                  Website Leads
                </Button>
              </Link>
            </>
          }
        />

        <DemoDisclaimerBanner compact />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Pharmacies"
            value={tenants.length}
            subtext="Multi-tenant demo stores"
            icon={Building2}
            tone="navy"
          />
          <StatCard
            title="Active Pharmacies"
            value={activePharmacies}
            subtext="Public portals live"
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            title="Pending Demo Reviews"
            value={totalPendingReviews}
            subtext="Awaiting pharmacist/owner"
            icon={ClipboardCheck}
            tone="warning"
          />
          <StatCard
            title="Total Website Leads"
            value={3}
            subtext="Onboarding pipeline (Demo)"
            icon={Briefcase}
            tone="primary"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7">
            <CardHeader
              title="Multi-Tenant Pharmacy Directory"
              subtitle="Click to switch active workspace"
              action={
                <Link to="/admin/pharmacies" className="text-xs font-semibold text-primary">
                  Open Pharmacy Management →
                </Link>
              }
            />
            <div className="mt-4 space-y-2.5">
              {tenants.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-navy">{t.profile.name}</p>
                    <p className="text-xs text-slate-500">
                      {t.profile.city}, {t.profile.state} • /pharmacy/{t.slug}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={t.active !== false ? 'success' : 'neutral'} dot>
                      {t.active !== false ? 'Active' : 'Inactive'}
                    </Badge>
                    <Button
                      size="xs"
                      variant={t.id === activeTenant.id ? 'secondary' : 'primary'}
                      onClick={() => setActiveTenantId(t.id)}
                    >
                      {t.id === activeTenant.id ? 'Active' : 'Switch'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader
              title="Active Store Inventory Chart"
              subtitle={profile.name}
            />
            <div className="mt-4 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inventoryOverviewData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="stock" name="Active Stock" fill="#0D9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // 2. REGISTERED PHARMACIST DASHBOARD
  if (role === 'Registered Pharmacist') {
    const primaryPharmacist = pharmacists[0];
    return (
      <div className="space-y-6">
        <PageHeader
          title="Pharmacist Workspace Dashboard"
          description={`Assigned Pharmacy: ${profile.name} (${profile.city})`}
          showDemoBadge
          actions={
            <>
              <Link to="/admin/weekly-updates">
                <Button variant="secondary" size="sm" icon={ClipboardCheck}>
                  Review Weekly Stock
                </Button>
              </Link>
              <Link to="/admin/pharmacists">
                <Button size="sm" icon={UserCheck}>
                  My Pharmacist Profile
                </Button>
              </Link>
            </>
          }
        />

        <DemoDisclaimerBanner compact />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Pharmacist Profile"
            value={primaryPharmacist?.registrationNumber || 'Active'}
            subtext={primaryPharmacist?.name || 'Registered Pharmacist'}
            icon={UserCheck}
            tone="primary"
          />
          <StatCard
            title="Medicine Stock"
            value={stats.totalUnits}
            subtext={`${stats.totalMedicines} SKUs tracked`}
            icon={Pill}
            tone="navy"
          />
          <StatCard
            title="Pending Stock Reviews"
            value={stats.pendingReviews}
            subtext="Awaiting pharmacist sign-off"
            icon={ClipboardCheck}
            tone={stats.pendingReviews > 0 ? 'warning' : 'success'}
          />
          <StatCard
            title="Expiring / Expired"
            value={stats.expiringCount + stats.expiredCount}
            subtext={`${stats.expiredCount} expired batches`}
            icon={CalendarClock}
            tone="danger"
          />
        </div>

        <Card>
          <CardHeader
            title="Relevant Stock Update History"
            subtitle="Recent shelf audits and expiry quarantine events"
            action={
              <Link to="/admin/stock-history" className="text-xs font-semibold text-primary">
                View Full History →
              </Link>
            }
          />
          <div className="mt-4 space-y-2.5">
            {stockHistory.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-navy">
                    {item.medicineName} ({item.batchNumber})
                  </p>
                  <p className="text-slate-500">
                    {item.type} • {item.updatedBy} • {formatDateTime(item.date)}
                  </p>
                </div>
                <Badge variant={item.delta > 0 ? 'success' : item.delta < 0 ? 'warning' : 'neutral'}>
                  {item.delta > 0 ? `+${item.delta}` : item.delta}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // 3. INVENTORY MANAGER / STAFF DASHBOARD
  if (role === 'Inventory Manager / Staff') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Inventory Staff Dashboard"
          description={`${profile.name} • Stock counts, batch updates & CSV import`}
          showDemoBadge
          actions={
            <>
              <Link to="/admin/inventory">
                <Button variant="secondary" size="sm" icon={Pill}>
                  Add / Manage Medicine
                </Button>
              </Link>
              <Link to="/admin/weekly-updates">
                <Button size="sm" icon={ClipboardCheck}>
                  Submit Stock Update
                </Button>
              </Link>
            </>
          }
        />

        <DemoDisclaimerBanner compact />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Total Medicines"
            value={stats.totalMedicines}
            subtext={`${stats.totalUnits} total active units`}
            icon={Pill}
            tone="primary"
          />
          <StatCard
            title="Low Stock Items"
            value={stats.lowStockCount}
            subtext="Below reorder level"
            icon={AlertTriangle}
            tone={stats.lowStockCount > 0 ? 'warning' : 'success'}
          />
          <StatCard
            title="Expiring Items"
            value={stats.expiringCount + stats.expiredCount}
            subtext={`${stats.expiredCount} expired • ${stats.expiringCount} within 90d`}
            icon={CalendarClock}
            tone="danger"
          />
        </div>

        <Card>
          <CardHeader
            title="My Submitted Stock Updates"
            subtitle="Track approval status of submitted weekly counts"
            action={
              <Link to="/admin/batches" className="text-xs font-semibold text-primary">
                Open Batch Management →
              </Link>
            }
          />
          <div className="mt-4 space-y-2.5">
            {weeklySubmissions.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No weekly submissions yet. Submit a count in Weekly Stock Update.
              </p>
            ) : (
              weeklySubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-navy">{sub.weekLabel}</p>
                    <p className="text-slate-500">
                      Submitted by {sub.submittedBy} • {formatDateTime(sub.submittedAt)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      sub.status === 'Approved'
                        ? 'success'
                        : sub.status === 'Rejected'
                        ? 'danger'
                        : 'warning'
                    }
                  >
                    {sub.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    );
  }

  // 4. PHARMACY OWNER DASHBOARD (Default)
  return (
    <div className="space-y-6">
      <PageHeader
        title="Pharmacy Owner Dashboard"
        description={`${profile.name} • Store compliance, inventory & public website publishing`}
        showDemoBadge
        actions={
          <>
            <Link to={`/pharmacy/${activeTenant.slug}`}>
              <Button variant="secondary" size="sm" icon={ExternalLink}>
                Preview Public Website
              </Button>
            </Link>
            <Link to="/admin/public-publishing">
              <Button size="sm" icon={Globe}>
                Public Publishing
              </Button>
            </Link>
          </>
        }
      />

      <DemoDisclaimerBanner compact />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Licence Status"
          value={`${stats.activeLicences}/${licences.length}`}
          subtext={`${stats.renewalDueLicences} renewal due (Demo)`}
          icon={FileBadge2}
          tone={stats.renewalDueLicences > 0 ? 'warning' : 'success'}
        />
        <StatCard
          title="Pharmacist Status"
          value={`${stats.onDutyCount}/${pharmacists.length}`}
          subtext="Currently on duty"
          icon={UserCheck}
          tone="primary"
        />
        <StatCard
          title="Total Medicines"
          value={stats.totalMedicines}
          subtext={`${stats.lowStockCount} low stock • ${stats.expiringCount} expiring`}
          icon={Pill}
          tone="navy"
        />
        <StatCard
          title="Public Website Status"
          value={publicSnapshot?.status || 'Published'}
          subtext={
            publicSnapshot?.hasUnpublishedDraft
              ? 'Unpublished draft waiting'
              : `v${publicSnapshot?.version || 1} live`
          }
          icon={Globe}
          tone={publicSnapshot?.hasUnpublishedDraft ? 'warning' : 'success'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Inventory Overview Chart"
            subtitle="Active stock vs. reorder level"
          />
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={inventoryOverviewData}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="stock" name="Active Stock" fill="#0D9488" radius={[5, 5, 0, 0]} />
                <Bar dataKey="reorder" name="Reorder Level" fill="#102A43" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Expiry &amp; QR Readiness"
            subtitle="Batch expiry health + counter QR link"
            action={
              <Link to="/admin/qr-codes" className="text-xs font-semibold text-primary inline-flex items-center gap-1">
                <QrCode className="h-3.5 w-3.5" /> QR Code
              </Link>
            }
          />
          <div className="mt-4 h-52 flex flex-col sm:flex-row items-center">
            <div className="w-full sm:w-3/5 h-44 sm:h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expiryPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {expiryPieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-2/5 space-y-2 text-xs">
              {expiryPieData.map((entry, idx) => (
                <div key={entry.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    {entry.name}
                  </span>
                  <span className="font-semibold text-navy tabular-nums">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Owner Public Visibility Preview Panel */}
      <Card>
        <CardHeader
          title="Public Website Visibility Summary"
          subtitle="Inspect what is currently published to Public Visitors vs. internal private records"
          action={
            <div className="flex flex-wrap gap-2">
              <Link to="/admin/preview">
                <Button variant="secondary" size="xs" icon={ExternalLink}>
                  Open Preview Frame
                </Button>
              </Link>
              <Link to="/admin/public-publishing">
                <Button size="xs" icon={Globe}>
                  Manage Publishing
                </Button>
              </Link>
            </div>
          }
        />
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="text-slate-400">Public Pharmacy Profile</p>
            <p className="font-semibold text-navy mt-0.5 truncate">
              {publicSnapshot?.profile?.name || profile.name}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="text-slate-400">Published Licences &amp; Pharmacists</p>
            <p className="font-semibold text-navy mt-0.5">
              {publicSnapshot?.licences?.length || 0} Licences •{' '}
              {publicSnapshot?.pharmacists?.length || 0} Pharmacists
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="text-slate-400">Published Medicine Stock</p>
            <p className="font-semibold text-navy mt-0.5">
              {publicSnapshot?.medicines?.length || 0} SKUs Live
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="text-slate-400">Price Disclosure Mode</p>
            <p className="font-semibold text-navy mt-0.5 truncate">
              {profile.pharmacyType === 'Hospital-Based Pharmacy' &&
              profile.hospitalDisclosureApplicable &&
              profile.hospitalDisclosureApproved
                ? 'Hospital PTR/PTC Enabled'
                : 'General Retail (MRP Only)'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
