import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import {
  Building2,
  ShieldCheck,
  Pill,
  LayoutDashboard,
  Phone,
  Menu,
  X,
  ChevronDown,
  Info,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { DemoBadge } from '../components/ui/Badge';

export function PublicLayout() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { tenants, activeTenant, setActiveTenantId, setActiveTenantBySlug } = usePharmacy();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (slug) {
      setActiveTenantBySlug(slug);
    }
  }, [slug, setActiveTenantBySlug]);

  const pub = activeTenant.publicSnapshot || activeTenant;
  const { profile, customization } = pub;
  const basePath = `/pharmacy/${activeTenant.slug}`;

  const navItems = [
    { to: basePath, label: 'Home', end: true },
    { to: `${basePath}/about`, label: 'About' },
    ...(customization.showLicences
      ? [{ to: `${basePath}/licences`, label: 'Licences' }]
      : []),
    ...(customization.showPharmacists
      ? [{ to: `${basePath}/pharmacist`, label: 'Pharmacist' }]
      : []),
    ...(customization.showInventory
      ? [
          { to: `${basePath}/stock`, label: 'Medicine Stock' },
          { to: `${basePath}/search`, label: 'Search' },
        ]
      : []),
    ...(customization.showPricing
      ? [{ to: `${basePath}/pricing`, label: 'Prices' }]
      : []),
    { to: `${basePath}/contact`, label: 'Contact' },
    { to: `${basePath}/location`, label: 'Location' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      {/* Top SaaS Demo Bar */}
      <div className="bg-navy text-slate-200 text-xs border-b border-navy-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <DemoBadge />
            <span className="text-slate-300">
              Public Pharmacy Storefront Interface • Informational &amp; Compliance Transparency Only
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1.5 flex-1 sm:flex-initial min-w-0">
              <span className="text-slate-400 hidden sm:inline">Switch Store:</span>
              <div className="relative flex-1 sm:flex-initial min-w-0">
                <select
                  aria-label="Switch pharmacy store"
                  value={activeTenant.id}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setActiveTenantId(nextId);
                    const nextTenant = tenants.find((t) => t.id === nextId);
                    if (nextTenant) navigate(`/pharmacy/${nextTenant.slug}`);
                  }}
                  className="w-full sm:w-auto appearance-none rounded-md bg-navy-700 border border-slate-600 pl-2.5 pr-7 py-1.5 text-xs font-medium text-white focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer truncate"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.profile.name} ({t.profile.city})
                    </option>
                  ))}
                </select>
                <ChevronDown className="h-3.5 w-3.5 text-slate-300 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
              </div>
            </div>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 transition-colors shrink-0"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Optional Store Announcement Banner */}
      {customization.announcementEnabled && customization.announcementText && (
        <div className="bg-primary-50 border-b border-primary-100 text-primary-800 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2">
            <Info className="h-4 w-4 text-primary shrink-0" />
            <p className="font-medium">{customization.announcementText}</p>
          </div>
        </div>
      )}

      {/* Main Storefront Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={basePath} className="flex items-center gap-3 min-w-0">
            {customization.logoDataUrl ? (
              <img
                src={customization.logoDataUrl}
                alt={`${profile.name} Logo`}
                className="h-10 w-10 rounded-xl object-cover border border-slate-200 shadow-sm shrink-0"
              />
            ) : (
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
                style={{ backgroundColor: customization.accentColor || '#0D9488' }}
              >
                <Building2 className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-base font-bold text-navy truncate leading-tight">
                {profile.name}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {profile.city}, {profile.state} • Est. {profile.established}
              </p>
            </div>
          </Link>

          <nav className="hidden xl:flex items-center gap-0.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-slate-600 hover:text-navy hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden xl:flex items-center gap-3 shrink-0">
            <a
              href={`tel:${profile.phone}`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 text-primary" />
              {profile.phone}
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="xl:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile / Tablet Nav */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>{profile.phone}</span>
              <Link to="/admin" className="font-semibold text-primary">
                Open Admin →
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-navy text-slate-300 border-t border-navy-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white">
                <Pill className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-white">{profile.name}</span>
            </div>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">{profile.address}</p>
            <p className="mt-2 text-xs text-slate-400">
              Type: <span className="text-slate-200">{profile.pharmacyType || 'General Retail Pharmacy'}</span>
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick Links
            </h4>
            <ul className="mt-3 space-y-1.5 text-xs">
              <li>
                <Link to={basePath} className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to={`${basePath}/about`} className="hover:text-white transition-colors">
                  About Pharmacy
                </Link>
              </li>
              <li>
                <Link to={`${basePath}/licences`} className="hover:text-white transition-colors">
                  Pharmacy Licence Details
                </Link>
              </li>
              <li>
                <Link to={`${basePath}/pharmacist`} className="hover:text-white transition-colors">
                  Registered Pharmacist
                </Link>
              </li>
              <li>
                <Link to={`${basePath}/stock`} className="hover:text-white transition-colors">
                  Medicine Stock
                </Link>
              </li>
              <li>
                <Link to={`${basePath}/pricing`} className="hover:text-white transition-colors">
                  Price Information
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Store Hours &amp; Legal
            </h4>
            <p className="mt-3 text-xs text-slate-300">{profile.timings}</p>
            <p className="mt-1.5 text-xs text-slate-400">Desk: {profile.phone}</p>
            <p className="mt-1 text-xs text-slate-400">Emergency: {profile.emergencyPhone}</p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs">
              <Link to={`${basePath}/contact`} className="text-primary-200 hover:text-white">
                Contact Us
              </Link>
              <Link to={`${basePath}/location`} className="text-primary-200 hover:text-white">
                Location
              </Link>
              <Link to={`${basePath}/privacy`} className="text-primary-200 hover:text-white">
                Privacy Policy
              </Link>
              <Link to={`${basePath}/terms`} className="text-primary-200 hover:text-white">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Frontend Demo Disclaimer
              </h4>
            </div>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              This is a frontend-only software demonstration powered by{' '}
              <strong className="text-slate-200">MedLedger Pro</strong>. All displayed licences,
              pharmacists, and stock quantities are <strong className="text-amber-300">DEMO DATA</strong>.
              No online medicine sales, prescription uploads, or payments are processed.
            </p>
          </div>
        </div>
        <div className="border-t border-navy-700/80 py-4 text-center text-xs text-slate-400">
          MedLedger Pro — Multi-Tenant Pharmacy Compliance &amp; Inventory Platform (Frontend Demo)
        </div>
      </footer>
    </div>
  );
}
