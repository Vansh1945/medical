import React, { useState } from 'react';
import { Plus, ShieldCheck, Pencil, Eye, UserCog } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { formatDateTime } from '../../utils/formatters';

const DEMO_ROLES = [
  'Super Admin',
  'Pharmacy Owner',
  'Registered Pharmacist',
  'Inventory Staff',
];

const ROLE_MATRIX = [
  {
    role: 'Super Admin',
    scope: 'All demo modules, Pharmacy management, User management, Lead management & System overview.',
  },
  {
    role: 'Pharmacy Owner',
    scope: 'Pharmacy profile, Licence management, Pharmacist management, Inventory, Reports, Stock approval & Website settings.',
  },
  {
    role: 'Registered Pharmacist',
    scope: 'Pharmacist profile, Medicine stock, Stock review & Weekly update submission.',
  },
  {
    role: 'Inventory Staff',
    scope: 'Medicine management, Batch management, Stock updates & CSV import demo.',
  },
];

const EMPTY_USER = {
  name: '',
  email: '',
  role: 'Inventory Staff',
  status: 'Active',
  phone: '',
  department: 'Store Operations',
};

export function UserRolePage() {
  const { activeTenant, saveUser, toggleUserStatus, currentDemoRole, setCurrentDemoRole } =
    usePharmacy();
  const { addToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [viewUser, setViewUser] = useState(null);
  const [form, setForm] = useState(EMPTY_USER);
  const [errors, setErrors] = useState({});

  const openAdd = () => {
    setForm(EMPTY_USER);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (u) => {
    setForm({ ...EMPTY_USER, ...u });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required';
    if (!form.email.includes('@')) next.email = 'Valid email is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;
    saveUser(form);
    setModalOpen(false);
    addToast({
      title: form.id ? 'User Updated' : 'Demo User Added',
      description: `${form.name} (${form.role}) saved in LocalStorage.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management &amp; Role Simulation"
        description="Manage demo staff accounts, assign roles, and simulate role-based sidebar navigation"
        showDemoBadge
        actions={
          <Button icon={Plus} onClick={openAdd}>
            Add User
          </Button>
        }
      />

      {/* Role-Based Navigation Simulator */}
      <Card className="bg-navy-50/70 border-navy-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-navy text-white p-2.5 shrink-0">
              <UserCog className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-navy">
                  Frontend Role-Based Navigation Simulator
                </h2>
                <DemoBadge />
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Switch your active demo role to preview how sidebar modules adapt. This is a
                frontend-only UI simulation (no real authentication or security).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {DEMO_ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setCurrentDemoRole(r);
                  addToast({
                    title: `Simulated Role: ${r}`,
                    description: 'Sidebar navigation updated for this demo role.',
                    variant: 'info',
                  });
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  currentDemoRole === r
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white text-navy border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-8">
          <CardHeader
            title="Demo Staff Accounts"
            subtitle="Click status badge to Activate / Deactivate"
          />
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="pb-3 font-semibold">User</th>
                  <th className="pb-3 font-semibold">Assigned Role</th>
                  <th className="pb-3 font-semibold">Last Active</th>
                  <th className="pb-3 font-semibold text-center">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeTenant.users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-navy">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <Badge variant="navy">{u.role}</Badge>
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-500">
                      {formatDateTime(u.lastActive)}
                    </td>
                    <td className="py-3 pr-3 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          toggleUserStatus(u.id);
                          addToast({
                            title: 'Status Updated',
                            description: `${u.name} is now ${
                              u.status === 'Active' ? 'Inactive' : 'Active'
                            }.`,
                          });
                        }}
                      >
                        <Badge variant={u.status === 'Active' ? 'success' : 'neutral'} dot>
                          {u.status}
                        </Badge>
                      </button>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="xs"
                          icon={Eye}
                          onClick={() => setViewUser(u)}
                          title="View User Details"
                        />
                        <Button
                          variant="ghost"
                          size="xs"
                          icon={Pencil}
                          onClick={() => openEdit(u)}
                          title="Edit User / Assign Role"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader title="Role Access Matrix (Demo)" subtitle="Simulated navigation scopes" />
          <div className="mt-4 space-y-3">
            {ROLE_MATRIX.map((r) => (
              <div
                key={r.role}
                className={`rounded-lg border p-3 ${
                  currentDemoRole === r.role
                    ? 'border-primary bg-primary-50/50'
                    : 'border-slate-100 bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-navy">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  {r.role}
                </div>
                <p className="mt-1 text-xs text-slate-500">{r.scope}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Add / Edit User Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Demo User & Role' : 'Add Demo User'}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save User</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            error={errors.name}
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            error={errors.email}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Assign Role"
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              options={DEMO_ROLES}
            />
            <Select
              label="Account Status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              options={['Active', 'Inactive']}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone (Demo)"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
            <Input
              label="Department"
              value={form.department}
              onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
            />
          </div>
        </form>
      </Modal>

      {/* View User Details Modal */}
      <Modal
        open={Boolean(viewUser)}
        onClose={() => setViewUser(null)}
        title={viewUser?.name || 'User Details'}
        subtitle={viewUser?.email}
        size="sm"
        footer={
          <Button variant="secondary" onClick={() => setViewUser(null)}>
            Close
          </Button>
        }
      >
        {viewUser && (
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-400">Assigned Role</span>
              <Badge variant="navy">{viewUser.role}</Badge>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-400">Status</span>
              <Badge variant={viewUser.status === 'Active' ? 'success' : 'neutral'} dot>
                {viewUser.status}
              </Badge>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-400">Department</span>
              <span className="font-medium text-navy">{viewUser.department || 'Store Operations'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-400">Phone</span>
              <span className="font-medium text-navy">{viewUser.phone || '—'}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-400">Last Active</span>
              <span className="text-slate-600">{formatDateTime(viewUser.lastActive)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
