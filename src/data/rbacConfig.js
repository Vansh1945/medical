// Frontend-only Demo RBAC Configuration (No real security or backend enforcement)

export const DEMO_ROLES = [
  'Super Admin',
  'Pharmacy Owner',
  'Registered Pharmacist',
  'Inventory Manager / Staff',
  'Public Visitor',
];

export const ROLE_PERMISSIONS = {
  'Super Admin': {
    canManagePharmacies: true,
    canManageUsers: true,
    canViewSystemAnalytics: true,
    canPublishPublicData: true,
    canApproveStock: true,
    canEditLicence: true,
    canViewPrivateReports: true,
    allowedRoutes: null, // All admin routes
  },
  'Pharmacy Owner': {
    canManagePharmacies: false,
    canManageUsers: true,
    canViewSystemAnalytics: false,
    canPublishPublicData: true,
    canApproveStock: true,
    canEditLicence: true,
    canViewPrivateReports: true,
    allowedRoutes: new Set([
      '/admin',
      '/admin/profile',
      '/admin/licences',
      '/admin/pharmacists',
      '/admin/medicine-master',
      '/admin/inventory',
      '/admin/batches',
      '/admin/expiry',
      '/admin/weekly-updates',
      '/admin/stock-history',
      '/admin/pricing',
      '/admin/public-publishing',
      '/admin/compliance',
      '/admin/qr-codes',
      '/admin/reports',
      '/admin/users',
      '/admin/audit-logs',
      '/admin/customization',
      '/admin/preview',
    ]),
  },
  'Registered Pharmacist': {
    canManagePharmacies: false,
    canManageUsers: false,
    canViewSystemAnalytics: false,
    canPublishPublicData: false,
    canApproveStock: false,
    canEditLicence: false,
    canViewPrivateReports: false,
    allowedRoutes: new Set([
      '/admin',
      '/admin/pharmacists',
      '/admin/inventory',
      '/admin/medicine-master',
      '/admin/expiry',
      '/admin/weekly-updates',
      '/admin/stock-history',
      '/admin/compliance',
      '/admin/preview',
    ]),
  },
  'Inventory Manager / Staff': {
    canManagePharmacies: false,
    canManageUsers: false,
    canViewSystemAnalytics: false,
    canPublishPublicData: false,
    canApproveStock: false,
    canEditLicence: false,
    canViewPrivateReports: false,
    allowedRoutes: new Set([
      '/admin',
      '/admin/medicine-master',
      '/admin/inventory',
      '/admin/batches',
      '/admin/expiry',
      '/admin/weekly-updates',
      '/admin/stock-history',
      '/admin/pricing',
    ]),
  },
};

export function normalizeDemoRole(role) {
  if (role === 'Inventory Staff') return 'Inventory Manager / Staff';
  return ROLE_PERMISSIONS[role] ? role : 'Super Admin';
}

export function isRouteAllowed(role, pathname) {
  const normalized = normalizeDemoRole(role);
  const perms = ROLE_PERMISSIONS[normalized];
  if (!perms) return false;
  if (!perms.allowedRoutes) return true;
  return perms.allowedRoutes.has(pathname);
}
