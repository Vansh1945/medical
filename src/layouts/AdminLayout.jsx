import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  FileBadge2,
  UserCheck,
  BookOpen,
  Pill,
  Layers,
  CalendarClock,
  ClipboardCheck,
  History,
  IndianRupee,
  QrCode,
  BarChart3,
  Users,
  ScrollText,
  Palette,
  Briefcase,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { useToast } from '../context/ToastContext';
import { isRouteAllowed } from '../data/rbacConfig';
import { SidebarNav } from '../components/layout/SidebarNav';
import { HeaderNav } from '../components/layout/HeaderNav';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Pharmacy & Compliance',
    items: [
      { to: '/admin/pharmacies', label: 'Pharmacy Management', icon: Building2 },
      { to: '/admin/profile', label: 'Pharmacy Profile', icon: Building2 },
      { to: '/admin/licences', label: 'Drug Licence', icon: FileBadge2 },
      { to: '/admin/pharmacists', label: 'Pharmacist Management', icon: UserCheck },
      { to: '/admin/compliance', label: 'Compliance Overview', icon: ShieldCheck },
    ],
  },
  {
    label: 'Inventory & Stock',
    items: [
      { to: '/admin/medicine-master', label: 'Medicine Master', icon: BookOpen },
      { to: '/admin/inventory', label: 'Inventory Management', icon: Pill },
      { to: '/admin/batches', label: 'Batch Management', icon: Layers },
      { to: '/admin/expiry', label: 'Expiry Management', icon: CalendarClock },
      { to: '/admin/weekly-updates', label: 'Weekly Stock Update', icon: ClipboardCheck },
      { to: '/admin/stock-history', label: 'Stock History', icon: History },
      { to: '/admin/pricing', label: 'Price Management', icon: IndianRupee },
    ],
  },
  {
    label: 'Storefront & Insights',
    items: [
      { to: '/admin/public-publishing', label: 'Public Publishing', icon: Globe },
      { to: '/admin/qr-codes', label: 'QR Code', icon: QrCode },
      { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
      { to: '/admin/users', label: 'User Management', icon: Users },
      { to: '/admin/leads', label: 'Lead Management', icon: Briefcase },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
      { to: '/admin/customization', label: 'Website Settings', icon: Palette },
    ],
  },
];

export function AdminLayout() {
  const { tenants, activeTenant, setActiveTenantId, resetDemoData, currentDemoRole } =
    usePharmacy();
  const { addToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const visibleNavGroups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((item) => isRouteAllowed(currentDemoRole, item.to)),
  })).filter((g) => g.items.length > 0);

  const handleConfirmReset = () => {
    resetDemoData();
    addToast({
      title: 'Demo Data Reset',
      description: 'Restored initial sample Indian pharmacy records in LocalStorage.',
      variant: 'info',
    });
  };

  return (
    <div className="min-h-screen flex bg-surface text-ink">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <SidebarNav
          navGroups={visibleNavGroups}
          tenants={tenants}
          activeTenant={activeTenant}
          onSelectTenant={setActiveTenantId}
          onResetDemo={() => setResetConfirmOpen(true)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
        />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-900/60 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full shadow-elevated">
            <SidebarNav
              navGroups={visibleNavGroups}
              tenants={tenants}
              activeTenant={activeTenant}
              onSelectTenant={setActiveTenantId}
              onResetDemo={() => setResetConfirmOpen(true)}
              onCloseMobile={() => setSidebarOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <HeaderNav
          activeTenant={activeTenant}
          currentDemoRole={currentDemoRole}
          onOpenMobileMenu={() => setSidebarOpen(true)}
        />

        <main className="flex-1 min-w-0 p-3.5 sm:p-6 lg:p-8 max-w-[1536px] w-full mx-auto">
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleConfirmReset}
        title="Reset Demo Data?"
        description="This will restore all pharmacy profiles, licences, batches, and audit logs back to the initial Indian pharmacy demo dataset."
        confirmLabel="Reset to Defaults"
        variant="danger"
      />
    </div>
  );
}
