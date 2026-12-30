import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { PublicLayout } from '../layouts/PublicLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { AdminLayout } from '../layouts/AdminLayout';

import { PublicHomePage } from '../pages/public/PublicHomePage';
import { PublicAboutPage } from '../pages/public/PublicAboutPage';
import { PublicLicencesPage } from '../pages/public/PublicLicencesPage';
import { PublicPharmacistPage } from '../pages/public/PublicPharmacistPage';
import { PublicMedicineStockPage } from '../pages/public/PublicMedicineStockPage';
import { PublicMedicineSearchPage } from '../pages/public/PublicMedicineSearchPage';
import { PublicPriceInfoPage } from '../pages/public/PublicPriceInfoPage';
import { PublicContactPage } from '../pages/public/PublicContactPage';
import { PublicLocationPage } from '../pages/public/PublicLocationPage';
import { PublicPrivacyPage } from '../pages/public/PublicPrivacyPage';
import { PublicTermsPage } from '../pages/public/PublicTermsPage';

import { DemoLoginPage } from '../pages/auth/DemoLoginPage';

import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { PharmacyProfilePage } from '../pages/admin/PharmacyProfilePage';
import { DrugLicencePage } from '../pages/admin/DrugLicencePage';
import { PharmacistPage } from '../pages/admin/PharmacistPage';
import { MedicineInventoryPage } from '../pages/admin/MedicineInventoryPage';
import { MedicineMasterPage } from '../pages/admin/MedicineMasterPage';
import { BatchManagementPage } from '../pages/admin/BatchManagementPage';
import { ExpiryManagementPage } from '../pages/admin/ExpiryManagementPage';
import { WeeklyStockUpdatesPage } from '../pages/admin/WeeklyStockUpdatesPage';
import { StockHistoryPage } from '../pages/admin/StockHistoryPage';
import { PriceInfoPage } from '../pages/admin/PriceInfoPage';
import { QRCodePage } from '../pages/admin/QRCodePage';
import { ReportsAnalyticsPage } from '../pages/admin/ReportsAnalyticsPage';
import { UserRolePage } from '../pages/admin/UserRolePage';
import { AuditLogsPage } from '../pages/admin/AuditLogsPage';
import { WebsiteCustomizationPage } from '../pages/admin/WebsiteCustomizationPage';
import { WebsitePreviewPage } from '../pages/admin/WebsitePreviewPage';
import { LeadManagementPage } from '../pages/admin/LeadManagementPage';
import { PublicPublishingPage } from '../pages/admin/PublicPublishingPage';
import { ComplianceOverviewPage } from '../pages/admin/ComplianceOverviewPage';
import { PharmacyManagementPage } from '../pages/admin/PharmacyManagementPage';
import { RoleGuard } from '../components/layout/RoleGuard';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/pharmacy/raj-medical" replace />} />

      {/* Public Pharmacy Website (Multi-Tenant /pharmacy/:slug) */}
      <Route path="/pharmacy/:slug" element={<PublicLayout />}>
        <Route index element={<PublicHomePage />} />
        <Route path="about" element={<PublicAboutPage />} />
        <Route path="licences" element={<PublicLicencesPage />} />
        <Route path="pharmacist" element={<PublicPharmacistPage />} />
        <Route path="stock" element={<PublicMedicineStockPage />} />
        <Route path="search" element={<PublicMedicineSearchPage />} />
        <Route path="pricing" element={<PublicPriceInfoPage />} />
        <Route path="contact" element={<PublicContactPage />} />
        <Route path="location" element={<PublicLocationPage />} />
        <Route path="privacy" element={<PublicPrivacyPage />} />
        <Route path="terms" element={<PublicTermsPage />} />
        <Route path="medicines" element={<Navigate to="../stock" replace />} />
        <Route path="compliance" element={<Navigate to="../licences" replace />} />
      </Route>

      {/* Backward-compatible /store/:slug alias */}
      <Route path="/store/:slug" element={<PublicLayout />}>
        <Route index element={<PublicHomePage />} />
        <Route path="about" element={<PublicAboutPage />} />
        <Route path="licences" element={<PublicLicencesPage />} />
        <Route path="pharmacist" element={<PublicPharmacistPage />} />
        <Route path="stock" element={<PublicMedicineStockPage />} />
        <Route path="search" element={<PublicMedicineSearchPage />} />
        <Route path="pricing" element={<PublicPriceInfoPage />} />
        <Route path="contact" element={<PublicContactPage />} />
        <Route path="location" element={<PublicLocationPage />} />
        <Route path="privacy" element={<PublicPrivacyPage />} />
        <Route path="terms" element={<PublicTermsPage />} />
        <Route path="medicines" element={<Navigate to="../stock" replace />} />
        <Route path="compliance" element={<Navigate to="../licences" replace />} />
      </Route>

      {/* Authentication Demo */}
      <Route path="/auth" element={<AuthLayout />}>
        <Route index element={<Navigate to="/auth/login" replace />} />
        <Route path="login" element={<DemoLoginPage />} />
      </Route>

      {/* Pharmacy Management Admin Dashboard (Role-Guarded Simulation) */}
      <Route
        path="/admin"
        element={
          <RoleGuard>
            <AdminLayout />
          </RoleGuard>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="pharmacies" element={<PharmacyManagementPage />} />
        <Route path="profile" element={<PharmacyProfilePage />} />
        <Route path="licences" element={<DrugLicencePage />} />
        <Route path="pharmacists" element={<PharmacistPage />} />
        <Route path="compliance" element={<ComplianceOverviewPage />} />
        <Route path="medicine-master" element={<MedicineMasterPage />} />
        <Route path="inventory" element={<MedicineInventoryPage />} />
        <Route path="batches" element={<BatchManagementPage />} />
        <Route path="expiry" element={<ExpiryManagementPage />} />
        <Route path="weekly-updates" element={<WeeklyStockUpdatesPage />} />
        <Route path="stock-history" element={<StockHistoryPage />} />
        <Route path="pricing" element={<PriceInfoPage />} />
        <Route path="public-publishing" element={<PublicPublishingPage />} />
        <Route path="qr-codes" element={<QRCodePage />} />
        <Route path="reports" element={<ReportsAnalyticsPage />} />
        <Route path="users" element={<UserRolePage />} />
        <Route path="leads" element={<LeadManagementPage />} />
        <Route path="audit-logs" element={<AuditLogsPage />} />
        <Route path="customization" element={<WebsiteCustomizationPage />} />
        <Route path="preview" element={<WebsitePreviewPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/pharmacy/raj-medical" replace />} />
    </Routes>
  );
}
