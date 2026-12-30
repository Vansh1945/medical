import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Copy,
  Download,
  Printer,
  RefreshCw,
  QrCode,
  ExternalLink,
  Phone,
  MapPin,
  Clock,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { DemoBadge } from '../../components/ui/Badge';
import logoSvg from '../../assets/logo.svg';

export function QRCodePage() {
  const { activeTenant } = usePharmacy();
  const { addToast } = useToast();
  const [selectedTarget, setSelectedTarget] = useState('home');
  const [qrVersion, setQrVersion] = useState(1);
  const canvasWrapRef = useRef(null);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://medledger.demo';
  const { profile, slug } = activeTenant;

  const targets = {
    home: {
      title: 'Public Pharmacy Website (Home)',
      path: `/pharmacy/${slug}`,
      description: 'Opens your public pharmacy storefront, hours, and quick navigation.',
    },
    stock: {
      title: 'Medicine Stock Catalogue',
      path: `/pharmacy/${slug}/stock`,
      description: 'Opens the searchable medicine stock & MRP catalogue directly.',
    },
    licences: {
      title: 'Licence & Pharmacist Info',
      path: `/pharmacy/${slug}/licences`,
      description: 'Opens sample licence details and pharmacist roster.',
    },
  };

  const current = targets[selectedTarget];
  const baseWebsiteUrl = `${origin}${current.path}`;
  const qrValue = qrVersion > 1 ? `${baseWebsiteUrl}?qr=${qrVersion}` : baseWebsiteUrl;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(baseWebsiteUrl);
      addToast({ title: 'Website URL Copied', description: baseWebsiteUrl });
    } catch {
      addToast({ title: 'Website URL', description: baseWebsiteUrl, variant: 'info' });
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `${slug}-${selectedTarget}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast({
      title: 'QR Code Downloaded as PNG',
      description: `${slug}-${selectedTarget}-qr.png`,
    });
  };

  const handleRegenerate = () => {
    setQrVersion((v) => v + 1);
    addToast({
      title: 'QR Code Regenerated',
      description: `Generated fresh QR matrix (v${qrVersion + 1}) for ${profile.name}.`,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden space-y-6">
        <PageHeader
          title="QR Code Management"
          description="Generate, download (PNG), and print a counter QR poster for your public demo pharmacy website"
          showDemoBadge
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column (Hidden on Print) */}
        <div className="lg:col-span-5 space-y-4 print:hidden">
          <Card>
            <CardHeader
              title="QR Destination Page"
              subtitle="Choose which public demo page the QR code opens"
            />
            <div className="mt-4 space-y-2.5">
              {Object.entries(targets).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedTarget(key)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                    selectedTarget === key
                      ? 'border-primary bg-primary-50/70 ring-1 ring-primary'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-navy">{item.title}</p>
                    <QrCode className="h-4 w-4 text-primary shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{item.description}</p>
                </button>
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Pharmacy Name
              </p>
              <p className="text-sm font-bold text-navy mt-0.5">{profile.name}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Public Website URL
              </p>
              <p className="mt-1 font-mono text-xs text-navy break-all bg-slate-50 rounded-lg p-2.5 border border-slate-200">
                {baseWebsiteUrl}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="secondary" size="sm" icon={Copy} onClick={handleCopy}>
                Copy URL
              </Button>
              <Button variant="secondary" size="sm" icon={RefreshCw} onClick={handleRegenerate}>
                Regenerate QR
              </Button>
              <Button size="sm" icon={Download} onClick={handleDownloadPng}>
                Download PNG
              </Button>
              <Button variant="navy" size="sm" icon={Printer} onClick={handlePrint}>
                Print Poster
              </Button>
            </div>

            <Link to={current.path} className="block">
              <Button variant="ghost" size="sm" icon={ExternalLink} className="w-full">
                Open Public Website
              </Button>
            </Link>
          </Card>
        </div>

        {/* Printable QR Poster Preview */}
        <div className="lg:col-span-7">
          <Card className="flex flex-col items-center justify-center py-6 sm:py-8 px-3 sm:px-4 bg-gradient-to-b from-white to-slate-50 print:border-0 print:shadow-none print:bg-white">
            <div className="rounded-2xl border-2 border-navy/15 bg-white p-4 sm:p-8 shadow-elevated max-w-md w-full text-center print:shadow-none print:border-slate-300">
              <div className="flex items-center justify-center gap-3 mb-4">
                <img
                  src={activeTenant.customization?.logoDataUrl || logoSvg}
                  alt={`${profile.name} Logo`}
                  className="h-11 w-11 rounded-xl object-cover shadow-sm"
                />
                <div className="text-left">
                  <h2 className="text-lg font-bold text-navy leading-tight">{profile.name}</h2>
                  <p className="text-xs text-slate-500">
                    {profile.city}, {profile.state}
                  </p>
                </div>
              </div>

              <div className="flex justify-center mb-3">
                <DemoBadge />
              </div>

              <div
                ref={canvasWrapRef}
                className="my-4 inline-flex items-center justify-center rounded-2xl border-2 border-primary/20 bg-white p-2.5 sm:p-4 shadow-sm max-w-full"
              >
                <QRCodeCanvas
                  value={qrValue}
                  size={200}
                  fgColor="#102A43"
                  bgColor="#FFFFFF"
                  level="H"
                  includeMargin={true}
                />
              </div>

              <p className="text-base font-bold text-primary mt-2">
                Scan to View Pharmacy Information and Medicine Stock
              </p>

              <p className="mt-2 font-mono text-[11px] text-slate-500 break-all bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-100">
                {baseWebsiteUrl}
              </p>

              <div className="mt-5 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600 text-left">
                <p className="flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                  <span>{profile.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>
                    {profile.phone} • Emergency: {profile.emergencyPhone}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{profile.timings}</span>
                </p>
              </div>

              <p className="mt-4 text-[10px] text-slate-400">
                Informational Storefront Portal (DEMO DATA) • No online medicine sales or payments
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
