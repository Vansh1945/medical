import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, KeyRound } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { normalizeDemoRole } from '../../data/rbacConfig';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { DemoBadge } from '../../components/ui/Badge';

export function AccessDeniedPage() {
  const { currentDemoRole } = usePharmacy();
  const role = normalizeDemoRole(currentDemoRole);

  return (
    <div className="py-12 flex items-center justify-center">
      <Card className="max-w-lg w-full text-center p-8 space-y-4">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-danger-50 text-danger flex items-center justify-center">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div className="flex justify-center">
          <DemoBadge />
        </div>
        <h1 className="text-xl font-bold text-navy">Access Restricted for {role}</h1>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Your active simulated demo role (<strong>{role}</strong>) does not have permission to
          access this module. This is a frontend-only role restriction demo.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link to="/admin">
            <Button variant="secondary" size="sm" icon={ArrowLeft}>
              Return to Dashboard
            </Button>
          </Link>
          <Link to="/auth/login">
            <Button size="sm" icon={KeyRound}>
              Switch Demo Role
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
