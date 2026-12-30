import React from 'react';
import { MapPin, Clock, Phone, Navigation } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { DemoBadge } from '../../components/ui/Badge';

export function PublicLocationPage() {
  const { activeTenant } = usePharmacy();
  const pub = activeTenant.publicSnapshot || activeTenant;
  const { profile } = pub;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    profile.address
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">Store Location &amp; Hours</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Visit {profile.name} in {profile.city}, {profile.state}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-bold text-navy">Address &amp; Visiting Info</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-primary shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-navy">{profile.name}</p>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{profile.address}</p>
                <p className="text-xs text-slate-400 mt-1">PIN: {profile.pincode}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-primary shrink-0 mt-1" />
              <div>
                <p className="font-medium text-navy">{profile.timings}</p>
                <p className="text-xs text-slate-500">{profile.nightService}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-primary shrink-0 mt-1" />
              <p className="font-medium text-navy">{profile.phone}</p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <a href={mapsUrl} target="_blank" rel="noreferrer">
              <Button icon={Navigation} className="w-full">
                Open Directions in Maps
              </Button>
            </a>
          </div>
        </Card>

        <Card className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-100/80 min-h-[320px] text-center p-8">
          <div className="rounded-full bg-white p-4 shadow-sm border border-slate-200 text-primary">
            <MapPin className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-base font-bold text-navy">{profile.name}</h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-md">{profile.address}</p>
          <p className="mt-3 text-xs text-slate-400">
            Walk-in retail counter • Ground-floor accessible • Demo Storefront Map Card
          </p>
        </Card>
      </div>
    </div>
  );
}
