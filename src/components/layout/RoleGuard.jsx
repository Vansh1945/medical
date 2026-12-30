import React from 'react';
import { useLocation } from 'react-router-dom';
import { usePharmacy } from '../../context/PharmacyContext';
import { isRouteAllowed } from '../../data/rbacConfig';
import { AccessDeniedPage } from '../../pages/admin/AccessDeniedPage';

export function RoleGuard({ children }) {
  const { currentDemoRole } = usePharmacy();
  const { pathname } = useLocation();

  if (!isRouteAllowed(currentDemoRole, pathname)) {
    return <AccessDeniedPage />;
  }

  return children;
}
