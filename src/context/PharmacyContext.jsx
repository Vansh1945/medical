import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_TENANTS } from '../data/mockData';
import { buildSanitizedPublicSnapshot } from '../utils/publicSnapshot';
import { PharmacyContext } from './pharmacyContextDef';

const STORAGE_KEY = 'medledger_demo_platform_v7';

function hydrateTenants(tenants) {
  return tenants.map((t, idx) => ({
    ...t,
    active: t.active !== false,
    profile: {
      pharmacyType: idx === 1 ? 'Hospital-Based Pharmacy' : 'General Retail Pharmacy',
      hospitalDisclosureApplicable: idx === 1,
      hospitalDisclosureApproved: idx === 1,
      emailPublic: true,
      ...t.profile,
    },
    publicSnapshot: t.publicSnapshot || buildSanitizedPublicSnapshot(t, 'Published', 1),
  }));
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tenants) && parsed.tenants.length > 0) {
        return {
          ...parsed,
          tenants: hydrateTenants(parsed.tenants),
        };
      }
    }
  } catch (err) {
    console.warn('Failed to parse localStorage state, falling back to demo defaults.', err);
  }
  return {
    tenants: hydrateTenants(INITIAL_TENANTS),
    activeTenantId: INITIAL_TENANTS[0].id,
    currentDemoRole: 'Super Admin',
  };
}

export function PharmacyProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Failed to save to localStorage:', err);
    }
  }, [state]);

  const activeTenant = useMemo(
    () => state.tenants.find((t) => t.id === state.activeTenantId) || state.tenants[0],
    [state.tenants, state.activeTenantId]
  );

  const setActiveTenantId = useCallback((tenantId) => {
    setState((prev) => ({ ...prev, activeTenantId: tenantId }));
  }, []);

  const setCurrentDemoRole = useCallback((role) => {
    setState((prev) => ({ ...prev, currentDemoRole: role }));
  }, []);

  const setActiveTenantBySlug = useCallback((slug) => {
    setState((prev) => {
      const found = prev.tenants.find((t) => t.slug === slug);
      if (!found || found.id === prev.activeTenantId) return prev;
      return { ...prev, activeTenantId: found.id };
    });
  }, []);

  const updateTenant = useCallback((updater, auditEntry, markDraft = true) => {
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => {
        if (t.id !== prev.activeTenantId) return t;
        const nextTenant = typeof updater === 'function' ? updater(t) : { ...t, ...updater };
        const withDraft =
          markDraft && nextTenant.publicSnapshot
            ? {
                ...nextTenant,
                publicSnapshot: {
                  ...nextTenant.publicSnapshot,
                  hasUnpublishedDraft: true,
                },
              }
            : nextTenant;

        if (auditEntry) {
          const log = {
            id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: new Date().toISOString(),
            actor: auditEntry.actor || 'Demo Admin',
            actorRole: auditEntry.actorRole || prev.currentDemoRole || 'Super Admin',
            module: auditEntry.module || 'System',
            action: auditEntry.action,
            previousValue: auditEntry.previousValue || '—',
            updatedValue: auditEntry.updatedValue || 'Recorded',
            severity: auditEntry.severity || 'info',
          };
          return {
            ...withDraft,
            auditLogs: [log, ...(withDraft.auditLogs || [])],
          };
        }
        return withDraft;
      }),
    }));
  }, []);

  const submitPublicForApproval = useCallback(() => {
    updateTenant(
      (t) => ({
        ...t,
        publicSnapshot: {
          ...t.publicSnapshot,
          status: 'Pending Approval',
        },
      }),
      {
        module: 'Public Publishing',
        action: 'Submitted draft public information for Owner approval',
        previousValue: 'Draft',
        updatedValue: 'Pending Approval',
      },
      false
    );
  }, [updateTenant]);

  const publishPublicSnapshot = useCallback(() => {
    updateTenant(
      (t) => {
        const nextVersion = (t.publicSnapshot?.version || 1) + 1;
        return {
          ...t,
          publicSnapshot: buildSanitizedPublicSnapshot(t, 'Published', nextVersion),
        };
      },
      {
        module: 'Public Publishing',
        action: 'Published approved public pharmacy information to live storefront',
        previousValue: 'Draft / Pending',
        updatedValue: 'Published',
      },
      false
    );
  }, [updateTenant]);

  const createPharmacy = useCallback((storeInput) => {
    const slug =
      storeInput.slug?.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') ||
      `pharmacy-${Date.now()}`;
    const base = {
      ...INITIAL_TENANTS[0],
      id: `tenant-${Date.now()}`,
      slug,
      active: true,
      profile: {
        ...INITIAL_TENANTS[0].profile,
        name: storeInput.name,
        city: storeInput.city || 'Lucknow',
        state: storeInput.state || 'Uttar Pradesh',
        address: storeInput.address || `${storeInput.city || 'Lucknow'}, Uttar Pradesh`,
        phone: storeInput.phone || '+91 522 400 1122',
        email: storeInput.email || `desk@${slug}.demo.in`,
        pharmacyType: storeInput.pharmacyType || 'General Retail Pharmacy',
        hospitalDisclosureApplicable: storeInput.pharmacyType === 'Hospital-Based Pharmacy',
        hospitalDisclosureApproved: false,
      },
      customization: {
        ...INITIAL_TENANTS[0].customization,
        heroHeadline: `${storeInput.name} — Medicine Availability & Compliance`,
        aboutText: `${storeInput.name} community pharmacy portal (Demo).`,
        accentColor: storeInput.accentColor || '#0D9488',
        logoDataUrl: '',
      },
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor: 'Super Admin',
          actorRole: 'Super Admin',
          module: 'Pharmacy Management',
          action: `Created demo pharmacy ${storeInput.name}`,
          previousValue: '—',
          updatedValue: `/${slug}`,
          severity: 'info',
        },
      ],
    };
    const hydrated = {
      ...base,
      publicSnapshot: buildSanitizedPublicSnapshot(base, 'Published', 1),
    };
    setState((prev) => ({
      ...prev,
      tenants: [hydrated, ...prev.tenants],
    }));
  }, []);

  const togglePharmacyActive = useCallback((tenantId) => {
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) =>
        t.id === tenantId ? { ...t, active: !t.active } : t
      ),
    }));
  }, []);

  const updateProfile = useCallback(
    (profilePatch) => {
      updateTenant(
        (t) => ({ ...t, profile: { ...t.profile, ...profilePatch } }),
        { module: 'Pharmacy Profile', action: 'Updated pharmacy profile & store details' }
      );
    },
    [updateTenant]
  );

  const updateCustomization = useCallback(
    (customPatch) => {
      updateTenant(
        (t) => ({ ...t, customization: { ...t.customization, ...customPatch } }),
        { module: 'Website Customization', action: 'Updated public pharmacy website layout & settings' }
      );
    },
    [updateTenant]
  );

  const saveLicence = useCallback(
    (licence) => {
      updateTenant(
        (t) => {
          const exists = t.licences.some((l) => l.id === licence.id);
          const licences = exists
            ? t.licences.map((l) => (l.id === licence.id ? licence : l))
            : [{ ...licence, id: `lic-${Date.now()}` }, ...t.licences];
          return { ...t, licences };
        },
        {
          module: 'Drug Licence Management',
          action: `${licence.id ? 'Updated' : 'Added'} demo licence ${licence.licenceNumber} (${licence.formType})`,
        }
      );
    },
    [updateTenant]
  );

  const deleteLicence = useCallback(
    (id) => {
      updateTenant(
        (t) => ({ ...t, licences: t.licences.filter((l) => l.id !== id) }),
        { module: 'Drug Licence Management', action: 'Removed demo licence record', severity: 'warning' }
      );
    },
    [updateTenant]
  );

  const savePharmacist = useCallback(
    (pharmacist) => {
      updateTenant(
        (t) => {
          const exists = t.pharmacists.some((p) => p.id === pharmacist.id);
          const pharmacists = exists
            ? t.pharmacists.map((p) => (p.id === pharmacist.id ? pharmacist : p))
            : [{ ...pharmacist, id: `ph-${Date.now()}` }, ...t.pharmacists];
          return { ...t, pharmacists };
        },
        {
          module: 'Pharmacist Management',
          action: `${pharmacist.id ? 'Updated' : 'Added'} pharmacist ${pharmacist.name} (${pharmacist.registrationNumber})`,
        }
      );
    },
    [updateTenant]
  );

  const togglePharmacistDuty = useCallback(
    (id) => {
      updateTenant(
        (t) => ({
          ...t,
          pharmacists: t.pharmacists.map((p) => (p.id === id ? { ...p, onDuty: !p.onDuty } : p)),
        }),
        { module: 'Pharmacist Management', action: 'Toggled pharmacist duty status' }
      );
    },
    [updateTenant]
  );

  const saveMedicine = useCallback(
    (medicine) => {
      updateTenant(
        (t) => {
          const exists = t.medicines.some((m) => m.id === medicine.id);
          const medicines = exists
            ? t.medicines.map((m) => (m.id === medicine.id ? medicine : m))
            : [{ ...medicine, id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` }, ...t.medicines];
          return { ...t, medicines };
        },
        {
          module: 'Medicine Inventory',
          action: `${medicine.id ? 'Updated' : 'Added'} medicine ${medicine.brandName || medicine.medicineName}`,
        }
      );
    },
    [updateTenant]
  );

  const deleteMedicine = useCallback(
    (medicineId) => {
      updateTenant(
        (t) => {
          const target = t.medicines.find((m) => m.id === medicineId);
          return {
            ...t,
            medicines: t.medicines.filter((m) => m.id !== medicineId),
            batches: t.batches.filter((b) => b.medicineId !== medicineId),
          };
        },
        {
          module: 'Medicine Inventory',
          action: `Deleted medicine SKU and associated batches`,
          severity: 'warning',
        }
      );
    },
    [updateTenant]
  );

  const importMedicines = useCallback(
    (newMedicines) => {
      if (!newMedicines.length) return;
      updateTenant(
        (t) => ({
          ...t,
          medicines: [
            ...newMedicines.map((m, idx) => ({
              ...m,
              id: `med-imp-${Date.now()}-${idx}`,
            })),
            ...t.medicines,
          ],
        }),
        {
          module: 'Medicine Inventory',
          action: `Imported ${newMedicines.length} medicine(s) via CSV Import Demo`,
        }
      );
    },
    [updateTenant]
  );

  const saveBatch = useCallback(
    (batch) => {
      updateTenant(
        (t) => {
          const exists = t.batches.some((b) => b.id === batch.id);
          const batches = exists
            ? t.batches.map((b) => (b.id === batch.id ? batch : b))
            : [{ ...batch, id: `bat-${Date.now()}` }, ...t.batches];
          return { ...t, batches };
        },
        {
          module: 'Batch Management',
          action: `${batch.id ? 'Updated' : 'Added'} batch ${batch.batchNumber} (Qty: ${batch.quantity})`,
        }
      );
    },
    [updateTenant]
  );

  const deleteBatch = useCallback(
    (batchId) => {
      updateTenant(
        (t) => ({
          ...t,
          batches: t.batches.filter((b) => b.id !== batchId),
        }),
        {
          module: 'Batch Management',
          action: 'Deleted batch record',
          severity: 'warning',
        }
      );
    },
    [updateTenant]
  );

  const quarantineBatch = useCallback(
    (batchId, reason = 'Marked quarantined during expiry review') => {
      updateTenant(
        (t) => {
          const target = t.batches.find((b) => b.id === batchId);
          if (!target) return t;
          const med = t.medicines.find((m) => m.id === target.medicineId);
          const historyItem = {
            id: `sh-${Date.now()}`,
            date: new Date().toISOString(),
            medicineName: med?.brandName || 'Unknown Medicine',
            batchNumber: target.batchNumber,
            previousQty: target.quantity,
            newQty: target.quantity,
            delta: 0,
            type: 'Expiry Quarantine',
            updatedBy: 'Demo Admin',
            notes: reason,
          };
          return {
            ...t,
            batches: t.batches.map((b) =>
              b.id === batchId ? { ...b, status: 'Quarantined' } : b
            ),
            stockHistory: [historyItem, ...t.stockHistory],
          };
        },
        {
          module: 'Expiry Management',
          action: `Quarantined batch for expiry control`,
          severity: 'warning',
        }
      );
    },
    [updateTenant]
  );

  const submitWeeklyDraft = useCallback(
    (items, submittedBy = 'Inventory Staff', notes = 'Weekly physical stock count') => {
      if (!items.length) return;
      const now = new Date().toISOString();
      const submission = {
        id: `ws-${Date.now()}`,
        weekLabel: `Weekly Submission (${now.slice(0, 10)})`,
        status: 'Pending Pharmacist Review',
        submittedBy,
        submittedAt: now,
        reviewedBy: null,
        reviewedAt: null,
        decidedBy: null,
        decidedAt: null,
        notes,
        items,
      };
      updateTenant(
        (t) => ({
          ...t,
          weeklySubmissions: [submission, ...(t.weeklySubmissions || [])],
        }),
        {
          module: 'Weekly Stock Update',
          action: `Submitted weekly stock draft (${items.length} batch changes) for pharmacist review`,
        }
      );
    },
    [updateTenant]
  );

  const reviewWeeklySubmission = useCallback(
    (submissionId, reviewedBy = 'Chief Pharmacist') => {
      const now = new Date().toISOString();
      updateTenant(
        (t) => ({
          ...t,
          weeklySubmissions: (t.weeklySubmissions || []).map((s) =>
            s.id === submissionId
              ? { ...s, status: 'Pending Owner Approval', reviewedBy, reviewedAt: now }
              : s
          ),
        }),
        {
          module: 'Weekly Stock Update',
          action: `Pharmacist (${reviewedBy}) reviewed weekly stock submission`,
        }
      );
    },
    [updateTenant]
  );

  const approveWeeklySubmission = useCallback(
    (submissionId, decidedBy = 'Store Owner') => {
      const now = new Date().toISOString();
      updateTenant(
        (t) => {
          const target = (t.weeklySubmissions || []).find((s) => s.id === submissionId);
          if (!target) return t;

          const newHistory = [];
          const nextBatches = t.batches.map((b) => {
            const adj = target.items.find((i) => i.batchId === b.id);
            if (!adj) return b;
            newHistory.push({
              id: `sh-${Date.now()}-${b.id}`,
              date: now,
              medicineName: adj.medicineName,
              batchNumber: adj.batchNumber,
              previousQty: b.quantity,
              newQty: adj.newQty,
              delta: adj.newQty - b.quantity,
              type: 'Weekly Audit (Approved)',
              updatedBy: `${target.submittedBy} → Approved by ${decidedBy}`,
              notes: target.notes || 'Approved weekly stock update',
            });
            return { ...b, quantity: adj.newQty };
          });

          const nextTenant = {
            ...t,
            profile: { ...t.profile, lastStockAudit: now.slice(0, 10) },
            batches: nextBatches,
            stockHistory: [...newHistory, ...(t.stockHistory || [])],
            weeklySubmissions: (t.weeklySubmissions || []).map((s) =>
              s.id === submissionId
                ? { ...s, status: 'Approved', decidedBy, decidedAt: now }
                : s
            ),
          };
          return {
            ...nextTenant,
            publicSnapshot: buildSanitizedPublicSnapshot(
              nextTenant,
              'Published',
              (t.publicSnapshot?.version || 1) + 1
            ),
          };
        },
        {
          module: 'Weekly Stock Update',
          action: `Owner (${decidedBy}) approved weekly stock update & published to public site`,
        },
        false
      );
    },
    [updateTenant]
  );

  const rejectWeeklySubmission = useCallback(
    (submissionId, decidedBy = 'Store Owner', rejectionReason = 'Requires physical recount') => {
      const now = new Date().toISOString();
      updateTenant(
        (t) => ({
          ...t,
          weeklySubmissions: (t.weeklySubmissions || []).map((s) =>
            s.id === submissionId
              ? { ...s, status: 'Rejected', decidedBy, decidedAt: now, rejectionReason }
              : s
          ),
        }),
        {
          module: 'Weekly Stock Update',
          action: `Owner (${decidedBy}) rejected weekly stock update`,
          severity: 'warning',
        }
      );
    },
    [updateTenant]
  );

  const submitWeeklyStockUpdate = useCallback(
    (adjustments, updatedBy = 'Chief Pharmacist', notes = 'Weekly physical stock audit') => {
      if (!adjustments.length) return;
      updateTenant(
        (t) => {
          const now = new Date().toISOString();
          const newHistory = [];
          const nextBatches = t.batches.map((b) => {
            const adj = adjustments.find((a) => a.batchId === b.id);
            if (!adj || adj.newQty === b.quantity) return b;
            const med = t.medicines.find((m) => m.id === b.medicineId);
            newHistory.push({
              id: `sh-${Date.now()}-${b.id}`,
              date: now,
              medicineName: med?.brandName || 'Medicine',
              batchNumber: b.batchNumber,
              previousQty: b.quantity,
              newQty: adj.newQty,
              delta: adj.newQty - b.quantity,
              type: 'Weekly Audit',
              updatedBy,
              notes: adj.note || notes,
            });
            return { ...b, quantity: adj.newQty };
          });

          return {
            ...t,
            profile: { ...t.profile, lastStockAudit: now.slice(0, 10) },
            batches: nextBatches,
            stockHistory: [...newHistory, ...t.stockHistory],
          };
        },
        {
          module: 'Weekly Stock Updates',
          action: `Submitted weekly stock reconciliation (${adjustments.length} batch updates)`,
        }
      );
    },
    [updateTenant]
  );

  const saveUser = useCallback(
    (user) => {
      updateTenant(
        (t) => {
          const exists = t.users.some((u) => u.id === user.id);
          const users = exists
            ? t.users.map((u) => (u.id === user.id ? user : u))
            : [
                {
                  ...user,
                  id: `usr-${Date.now()}`,
                  lastActive: new Date().toISOString(),
                },
                ...t.users,
              ];
          return { ...t, users };
        },
        {
          module: 'User & Role Management',
          action: `${user.id ? 'Updated' : 'Invited'} staff user ${user.name} (${user.role})`,
        }
      );
    },
    [updateTenant]
  );

  const toggleUserStatus = useCallback(
    (userId) => {
      updateTenant(
        (t) => ({
          ...t,
          users: t.users.map((u) =>
            u.id === userId
              ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' }
              : u
          ),
        }),
        { module: 'User & Role Management', action: 'Toggled staff account status' }
      );
    },
    [updateTenant]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      tenants: hydrateTenants(INITIAL_TENANTS),
      activeTenantId: INITIAL_TENANTS[0].id,
      currentDemoRole: 'Super Admin',
    });
  }, []);

  const value = {
    tenants: state.tenants,
    activeTenant,
    activeTenantId: activeTenant.id,
    currentDemoRole: state.currentDemoRole || 'Super Admin',
    setActiveTenantId,
    setCurrentDemoRole,
    setActiveTenantBySlug,
    updateProfile,
    updateCustomization,
    saveLicence,
    deleteLicence,
    savePharmacist,
    togglePharmacistDuty,
    saveMedicine,
    deleteMedicine,
    importMedicines,
    saveBatch,
    deleteBatch,
    quarantineBatch,
    submitWeeklyDraft,
    reviewWeeklySubmission,
    approveWeeklySubmission,
    rejectWeeklySubmission,
    submitWeeklyStockUpdate,
    saveUser,
    toggleUserStatus,
    resetDemoData,
    submitPublicForApproval,
    publishPublicSnapshot,
    createPharmacy,
    togglePharmacyActive,
  };

  return <PharmacyContext.Provider value={value}>{children}</PharmacyContext.Provider>;
}

export function usePharmacy() {
  const ctx = useContext(PharmacyContext);
  if (!ctx) {
    throw new Error('usePharmacy must be used within PharmacyProvider');
  }
  return ctx;
}
