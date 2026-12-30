import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  MapPin,
  Clock,
  Phone,
  Pill,
  UserCheck,
  FileBadge2,
  ArrowRight,
  Search,
  IndianRupee,
  Navigation,
  MessageSquare,
  Building2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatINR, getStockStatus, formatDate } from '../../utils/formatters';
import logoSvg from '../../assets/logo.svg';

export function PublicHomePage() {
  const { activeTenant } = usePharmacy();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const pub = activeTenant.publicSnapshot || activeTenant;
  const { profile, customization, medicines, pharmacists, licences } = pub;
  const slug = activeTenant.slug;
  const basePath = `/pharmacy/${slug}`;

  const medicineSummary = useMemo(() => {
    return medicines.map((m) => {
      const totalQty = m.totalQty ?? 0;
      return { ...m, totalQty, stockStatus: getStockStatus(totalQty, m.reorderLevel) };
    });
  }, [medicines]);

  const inStockCount = medicineSummary.filter((m) => m.totalQty > 0).length;
  const onDutyPharmacists = pharmacists.filter((p) => p.onDuty);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `${basePath}/search?q=${encodeURIComponent(q)}` : `${basePath}/search`);
  };

  const quickNavCards = [
    {
      title: 'Medicine Stock',
      desc: 'Browse full catalogue, MRP & shelf availability',
      to: `${basePath}/stock`,
      icon: Pill,
    },
    {
      title: 'Pharmacy Licences',
      desc: 'View Form 20, Form 21 & facility records (Demo)',
      to: `${basePath}/licences`,
      icon: FileBadge2,
    },
    {
      title: 'Registered Pharmacist',
      desc: 'Check council registration & duty hours',
      to: `${basePath}/pharmacist`,
      icon: UserCheck,
    },
    {
      title: 'Price Information',
      desc: 'Transparent MRP, GST & pack details',
      to: `${basePath}/pricing`,
      icon: IndianRupee,
    },
    {
      title: 'Store Location',
      desc: 'Address, landmarks & visiting hours',
      to: `${basePath}/location`,
      icon: Navigation,
    },
    {
      title: 'Contact Us',
      desc: 'Phone desk & general availability inquiry',
      to: `${basePath}/contact`,
      icon: MessageSquare,
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-navy via-navy-800 to-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3">
                <img
                  src={customization.logoDataUrl || logoSvg}
                  alt={`${profile.name} Logo`}
                  className="h-11 w-11 rounded-xl object-cover shadow-md bg-white"
                />
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-primary-100">
                  <DemoBadge />
                  <span>Informational Storefront • No Online Sales</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                {customization.heroHeadline}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {customization.heroSubheadline}
              </p>

              {/* Medicine Availability Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 max-w-xl pt-1"
              >
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search medicine brand or generic salt (e.g. Dolo 650, Telmisartan)..."
                    className="w-full rounded-xl border border-white/20 bg-white pl-10 pr-4 py-3 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  style={{ backgroundColor: customization.accentColor || '#0D9488' }}
                  className="shrink-0"
                >
                  Check Availability
                </Button>
              </form>

              <p className="text-xs text-slate-300">
                Last Stock Update:{' '}
                <strong className="text-white">{formatDate(profile.lastStockAudit)}</strong> •{' '}
                Walk-in counter dispensing only
              </p>
            </div>

            {/* Store Quick Info Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white text-ink p-6 shadow-elevated border border-slate-200">
                <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Pharmacy Counter Details
                    </p>
                    <h2 className="text-lg font-bold text-navy mt-0.5">{profile.name}</h2>
                  </div>
                  <Badge variant="success" dot>
                    Open for Walk-in
                  </Badge>
                </div>

                <div className="mt-4 space-y-3 text-xs sm:text-sm">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-slate-600">{profile.address}</span>
                  </div>
                  {customization.showTimings && (
                    <div className="flex items-start gap-2.5">
                      <Clock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-navy">{profile.timings}</p>
                        <p className="text-xs text-slate-500">{profile.nightService}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-primary shrink-0" />
                    <span className="font-medium text-navy">{profile.phone}</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <p className="text-lg font-bold text-navy tabular-nums">{inStockCount}</p>
                    <p className="text-[11px] text-slate-500">SKUs In Stock</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <p className="text-lg font-bold text-navy tabular-nums">
                      {onDutyPharmacists.length}
                    </p>
                    <p className="text-[11px] text-slate-500">On Duty</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <p className="text-lg font-bold text-navy tabular-nums">{licences.length}</p>
                    <p className="text-[11px] text-slate-500">Demo Licences</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <DemoDisclaimerBanner />

        {/* Quick Navigation Cards */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-navy">Quick Store Navigation</h2>
            <Link
              to={`${basePath}/about`}
              className="text-xs font-semibold text-primary hover:text-primary-700 inline-flex items-center gap-1"
            >
              About {profile.name} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickNavCards.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.to} to={item.to} className="group">
                  <Card className="h-full flex items-start gap-3.5 hover:border-primary/50 hover:shadow-md transition-all">
                    <div className="rounded-xl bg-primary-50 p-2.5 text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-navy group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Medicine Availability Preview */}
        {customization.showInventory && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-navy">Featured In-Store Stock</h2>
                <p className="text-sm text-slate-500">
                  Last stock reconciliation: {formatDate(profile.lastStockAudit)} • Counter dispensing only
                </p>
              </div>
              <Link
                to={`${basePath}/stock`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-700"
              >
                View full stock catalogue ({medicines.length} items)
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {medicineSummary.slice(0, 6).map((med) => (
                <Card key={med.id} className="flex flex-col justify-between gap-3">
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
                    <p className="text-xs text-slate-500 mt-0.5">{med.genericName}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {med.manufacturer} • {med.packSize}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    {customization.showPricing ? (
                      <div>
                        <span className="text-slate-400">MRP: </span>
                        <span className="font-semibold text-navy text-sm tabular-nums">
                          {formatINR(med.mrp)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400">Ask at counter for MRP</span>
                    )}
                    <span className="text-slate-500 font-medium">{med.rackLocation}</span>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Pharmacists & Licences Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {customization.showPharmacists && (
            <Card>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-primary" />
                  <h2 className="text-base font-bold text-navy">Registered Pharmacists</h2>
                </div>
                <Link
                  to={`${basePath}/pharmacist`}
                  className="text-xs font-semibold text-primary hover:text-primary-700"
                >
                  Full Profiles →
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {pharmacists.map((ph) => (
                  <div
                    key={ph.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy">{ph.name}</p>
                      <p className="text-xs text-slate-500">
                        {ph.qualification} • Reg:{' '}
                        <span className="font-mono">{ph.registrationNumber}</span>
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{ph.shift}</p>
                    </div>
                    <Badge variant={ph.onDuty ? 'success' : 'neutral'} dot>
                      {ph.onDuty ? 'On Duty' : 'Off Shift'}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {customization.showLicences && (
            <Card>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FileBadge2 className="h-5 w-5 text-primary" />
                  <h2 className="text-base font-bold text-navy">Pharmacy Licences (Demo)</h2>
                </div>
                <Link
                  to={`${basePath}/licences`}
                  className="text-xs font-semibold text-primary hover:text-primary-700"
                >
                  Licence Details →
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {licences.map((lic) => (
                  <div
                    key={lic.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy truncate">{lic.formType}</p>
                      <p className="text-xs text-slate-600 font-mono mt-0.5">{lic.licenceNumber}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Valid till {formatDate(lic.expiryDate)}
                      </p>
                    </div>
                    <Badge variant={lic.status === 'Active' ? 'success' : 'warning'}>
                      {lic.status === 'Active' ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" /> Active (Demo)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" /> {lic.status}
                        </span>
                      )}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Contact & QR Code Section */}
        <Card className="bg-navy text-white border-navy-700">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2 text-primary-200 text-xs font-semibold uppercase tracking-wider">
                <Building2 className="h-4 w-4" />
                Visit or Scan Our Store QR
              </div>
              <h2 className="text-xl font-bold text-white">{profile.name}</h2>
              <p className="text-xs sm:text-sm text-slate-300">{profile.address}</p>
              <p className="text-xs text-slate-400">
                {profile.timings} • Desk: {profile.phone}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link to={`${basePath}/location`}>
                  <Button variant="secondary" icon={MapPin}>
                    View Location
                  </Button>
                </Link>
                <Link to={`${basePath}/contact`}>
                  <Button icon={Phone}>Contact Store</Button>
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white p-3.5 text-navy shrink-0 self-start md:self-center">
              <QRCodeSVG
                value={`${typeof window !== 'undefined' ? window.location.origin : ''}${basePath}`}
                size={84}
                fgColor="#102A43"
                bgColor="#FFFFFF"
              />
              <div className="text-xs max-w-[160px]">
                <p className="font-bold text-navy">Scan to View Pharmacy Information</p>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono truncate">
                  {basePath}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
