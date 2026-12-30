import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  ArrowRight,
  Building2,
  UserCog,
  UserCheck,
  PackageCheck,
  Crown,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Input';
import { Badge, DemoBadge } from '../../components/ui/Badge';

const DEMO_ACCESS_ROLES = [
  {
    role: 'Super Admin',
    icon: Crown,
    landingPath: '/admin',
    summary: 'All demo modules, Pharmacy management, User management, Lead management & System overview.',
    defaultEmail: 'admin@medledger.demo.in',
  },
  {
    role: 'Pharmacy Owner',
    icon: Building2,
    landingPath: '/admin',
    summary: 'Pharmacy profile, Licence management, Pharmacist management, Inventory, Reports, Stock approval & Website settings.',
    defaultEmail: 'suresh.menon@arogyacare.demo.in',
  },
  {
    role: 'Registered Pharmacist',
    icon: UserCheck,
    landingPath: '/admin/pharmacists',
    summary: 'Pharmacist profile, Medicine stock, Stock review & Weekly update submission.',
    defaultEmail: 'kavitha.rao@arogyacare.demo.in',
  },
  {
    role: 'Inventory Staff',
    icon: PackageCheck,
    landingPath: '/admin/inventory',
    summary: 'Medicine management, Batch management, Stock updates & CSV import demo.',
    defaultEmail: 'rajesh.g@arogyacare.demo.in',
  },
];

export function DemoLoginPage() {
  const { tenants, activeTenantId, setActiveTenantId, currentDemoRole, setCurrentDemoRole } =
    usePharmacy();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [selectedTenant, setSelectedTenant] = useState(activeTenantId);
  const [selectedRole, setSelectedRole] = useState(currentDemoRole || 'Super Admin');

  const handleEnterRole = (roleObj) => {
    const target = roleObj || DEMO_ACCESS_ROLES.find((r) => r.role === selectedRole) || DEMO_ACCESS_ROLES[0];
    setActiveTenantId(selectedTenant);
    setCurrentDemoRole(target.role);
    addToast({
      title: `DEMO ACCESS: ${target.role}`,
      description: `Switched to ${target.role} view in LocalStorage. No real authentication used.`,
    });
    navigate(target.landingPath);
  };

  return (
    <div className="w-full max-w-3xl space-y-5">
      <Card className="p-6 sm:p-8 shadow-elevated">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
            <UserCog className="h-3.5 w-3.5" />
            DEMO ACCESS — Frontend Role Simulation
          </div>
          <DemoBadge />
        </div>

        <h1 className="mt-4 text-2xl font-bold text-navy">Select a Demo Role to Continue</h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          This is a frontend-only role simulation stored in LocalStorage. No passwords, backend
          APIs, or security claims are made.
        </p>

        <div className="mt-5 max-w-md">
          <Select
            label="Select Pharmacy Tenant"
            value={selectedTenant}
            onChange={(e) => setSelectedTenant(e.target.value)}
            options={tenants.map((t) => ({
              value: t.id,
              label: `${t.profile.name} (${t.profile.city})`,
            }))}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {DEMO_ACCESS_ROLES.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedRole === item.role;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => setSelectedRole(item.role)}
                className={`text-left rounded-xl border p-4 transition-all ${
                  isSelected
                    ? 'border-primary bg-primary-50/70 ring-2 ring-primary/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`rounded-lg p-2 ${
                        isSelected ? 'bg-primary text-white' : 'bg-slate-100 text-navy'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-bold text-navy">{item.role}</span>
                  </div>
                  {isSelected && <Badge variant="primary">Selected</Badge>}
                </div>
                <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{item.summary}</p>
                <p className="mt-2 font-mono text-[10px] text-slate-400">{item.defaultEmail}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-100">
          <div className="flex items-start gap-2 text-[11px] text-slate-500">
            <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              Simulated role access is persisted in browser LocalStorage for demonstration only.
            </span>
          </div>
          <Button size="lg" iconRight={ArrowRight} onClick={() => handleEnterRole()}>
            Enter as {selectedRole}
          </Button>
        </div>
      </Card>
    </div>
  );
}
