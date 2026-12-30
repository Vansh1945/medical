import React, { useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Send,
  CheckCircle2,
  XCircle,
  Eye,
  Clock,
  Calendar,
  BellRing,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { ROLE_PERMISSIONS, normalizeDemoRole } from '../../data/rbacConfig';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge, DemoBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';
import { formatDate, formatDateTime } from '../../utils/formatters';

function getNextReminderDate(lastAuditStr) {
  if (!lastAuditStr) return '2027-01-04';
  const d = new Date(lastAuditStr);
  if (Number.isNaN(d.getTime())) return '2027-01-04';
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

const CHECKLIST_BADGE_VARIANT = {
  Complete: 'success',
  Pending: 'warning',
  'Needs Attention': 'danger',
  'Not Verified': 'neutral',
};

export function WeeklyStockUpdatesPage() {
  const {
    activeTenant,
    currentDemoRole,
    submitWeeklyDraft,
    reviewWeeklySubmission,
    approveWeeklySubmission,
    rejectWeeklySubmission,
  } = usePharmacy();
  const { addToast } = useToast();
  const role = normalizeDemoRole(currentDemoRole);
  const canApproveStock = ROLE_PERMISSIONS[role]?.canApproveStock;
  const canReviewStock =
    role === 'Registered Pharmacist' || role === 'Pharmacy Owner' || role === 'Super Admin';

  const { profile, licences, pharmacists, batches, medicines, stockHistory, weeklySubmissions = [] } =
    activeTenant;

  const activeBatches = useMemo(
    () =>
      batches
        .filter((b) => b.status === 'Active')
        .map((b) => {
          const med = medicines.find((m) => m.id === b.medicineId);
          return {
            ...b,
            brandName: med?.brandName || 'Unknown',
            rackLocation: med?.rackLocation || '—',
          };
        }),
    [batches, medicines]
  );

  const [counts, setCounts] = useState({});
  const [staffName, setStaffName] = useState('Rajesh Gowda (Inventory Staff)');
  const [draftNote, setDraftNote] = useState('Weekly shelf count verification');
  const [activeTab, setActiveTab] = useState('pending');
  const [compareTarget, setCompareTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const init = {};
    activeBatches.forEach((b) => {
      init[b.id] = b.quantity;
    });
    setCounts(init);
  }, [activeTenant.id, activeBatches]);

  const draftChanges = useMemo(() => {
    return activeBatches
      .filter((b) => counts[b.id] !== undefined && Number(counts[b.id]) !== b.quantity)
      .map((b) => ({
        batchId: b.id,
        medicineName: b.brandName,
        batchNumber: b.batchNumber,
        previousQty: b.quantity,
        newQty: Math.max(0, Number(counts[b.id])),
      }));
  }, [activeBatches, counts]);

  const pendingList = weeklySubmissions.filter(
    (s) => s.status === 'Pending Pharmacist Review' || s.status === 'Pending Owner Approval'
  );
  const approvedList = weeklySubmissions.filter((s) => s.status === 'Approved');
  const rejectedList = weeklySubmissions.filter((s) => s.status === 'Rejected');

  const currentWeekStatus =
    pendingList.length > 0
      ? `${pendingList.length} Pending Review`
      : approvedList.length > 0
      ? 'Approved & Live'
      : 'Awaiting Submission';

  const handleSubmitDraft = (e) => {
    e.preventDefault();
    if (!draftChanges.length) {
      addToast({
        title: 'No Quantity Changes',
        description: 'Modify at least one batch count before submitting for review.',
        variant: 'info',
      });
      return;
    }
    submitWeeklyDraft(draftChanges, staffName, draftNote);
    setActiveTab('pending');
    addToast({
      title: 'Stock Update Submitted',
      description: `Submitted ${draftChanges.length} change(s) for Pharmacist Review. Public site remains unchanged until Owner Approval.`,
    });
  };

  // Simulated 9-item Demo Compliance Checklist
  const complianceChecklist = useMemo(() => {
    const hasExpiringLicence = licences.some((l) => l.status !== 'Active');
    const hasHolder = licences.some((l) => Boolean(l.holderName));
    const hasPhoto = pharmacists.some((p) => Boolean(p.photoDataUrl));
    const hasAllDocs = licences.every((l) => l.documentStatus === 'Uploaded');

    return [
      {
        item: 'Pharmacy Profile',
        status: profile.name && profile.gstin ? 'Complete' : 'Needs Attention',
        detail: `${profile.name} (${profile.city})`,
      },
      {
        item: 'Drug Licence Details',
        status: licences.length === 0 ? 'Not Verified' : hasExpiringLicence ? 'Needs Attention' : 'Complete',
        detail: `${licences.length} sample licence(s) recorded`,
      },
      {
        item: 'Licence Holder',
        status: hasHolder ? 'Complete' : 'Pending',
        detail: licences[0]?.holderName || 'Not specified',
      },
      {
        item: 'Licensed Address',
        status: profile.address ? 'Complete' : 'Needs Attention',
        detail: profile.address,
      },
      {
        item: 'Pharmacist Information',
        status: pharmacists.length > 0 ? 'Complete' : 'Not Verified',
        detail: `${pharmacists.length} registered pharmacist(s)`,
      },
      {
        item: 'Pharmacist Photograph',
        status: hasPhoto ? 'Complete' : 'Pending',
        detail: hasPhoto ? 'Local photo uploaded' : 'Upload photo in Pharmacist Management',
      },
      {
        item: 'Stock Update',
        status: pendingList.length > 0 ? 'Pending' : 'Complete',
        detail:
          pendingList.length > 0
            ? `${pendingList.length} update awaiting approval`
            : `Last approved: ${formatDate(profile.lastStockAudit)}`,
      },
      {
        item: 'Public Website Access',
        status: 'Complete',
        detail: `/pharmacy/${activeTenant.slug} active`,
      },
      {
        item: 'QR Code',
        status: hasAllDocs ? 'Complete' : 'Complete',
        detail: 'Counter QR standee ready',
      },
    ];
  }, [profile, licences, pharmacists, pendingList.length, activeTenant.slug]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weekly Stock Update &amp; Demo Compliance"
        description="Simulated 3-step workflow: Staff Submit → Pharmacist Review → Owner Approve/Reject → Public Website"
        showDemoBadge
      />

      <DemoDisclaimerBanner />

      {/* Top Status Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Current Week Status"
          value={currentWeekStatus}
          subtext="Only Owner-approved updates go public"
          icon={Clock}
          tone={pendingList.length > 0 ? 'warning' : 'success'}
        />
        <StatCard
          title="Last Update Date"
          value={formatDate(profile.lastStockAudit)}
          subtext={`${approvedList.length} approved • ${rejectedList.length} rejected`}
          icon={Calendar}
          tone="primary"
        />
        <StatCard
          title="Next Update Reminder"
          value={formatDate(getNextReminderDate(profile.lastStockAudit))}
          subtext="Weekly 7-day audit cycle (Demo)"
          icon={BellRing}
          tone="navy"
        />
      </div>

      {/* Workflow Tabs */}
      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 mb-5">
          {[
            { key: 'pending', label: `Pending Reviews (${pendingList.length})` },
            { key: 'submit', label: '1. Prepare Stock Update (Staff)' },
            { key: 'approved', label: `Approved Updates (${approvedList.length})` },
            { key: 'rejected', label: `Rejected Updates (${rejectedList.length})` },
            { key: 'history', label: `Stock Change History (${stockHistory.length})` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === t.key
                  ? 'bg-navy text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: PREPARE STOCK UPDATE */}
        {activeTab === 'submit' && (
          <form onSubmit={handleSubmitDraft} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <Select
                label="Prepared By (Staff)"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                options={[
                  'Rajesh Gowda (Inventory Staff)',
                  'Ananya Sharma (Counter Staff)',
                  'Dr. Kavitha Rao (Chief Pharmacist)',
                ]}
              />
              <Input
                label="Submission Note"
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
              />
              <Button type="submit" icon={Send}>
                Submit Stock Update ({draftChanges.length})
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                    <th className="pb-2.5 font-semibold">Medicine &amp; Batch</th>
                    <th className="pb-2.5 font-semibold text-right">Current Qty</th>
                    <th className="pb-2.5 font-semibold text-right">New Physical Count</th>
                    <th className="pb-2.5 font-semibold text-right">Difference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeBatches.slice(0, 12).map((b) => {
                    const val = counts[b.id] ?? b.quantity;
                    const diff = Number(val) - b.quantity;
                    return (
                      <tr key={b.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-3">
                          <span className="font-semibold text-navy block">{b.brandName}</span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {b.batchNumber} • {b.rackLocation}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-right tabular-nums">{b.quantity}</td>
                        <td className="py-2.5 pr-3 text-right">
                          <input
                            type="number"
                            min="0"
                            value={val}
                            onChange={(e) =>
                              setCounts((p) => ({ ...p, [b.id]: e.target.value }))
                            }
                            className="w-24 rounded-lg border border-slate-200 px-2.5 py-1 text-right text-sm font-semibold text-navy tabular-nums"
                          />
                        </td>
                        <td className="py-2.5 text-right tabular-nums">
                          {diff === 0 ? (
                            <span className="text-slate-400">0</span>
                          ) : (
                            <Badge variant={diff > 0 ? 'success' : 'warning'}>
                              {diff > 0 ? `+${diff}` : diff}
                            </Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </form>
        )}

        {/* TAB 2: PENDING REVIEWS */}
        {activeTab === 'pending' && (
          <div className="space-y-3">
            {pendingList.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                No pending weekly stock submissions. Use &ldquo;1. Prepare Stock Update&rdquo; to
                submit a new batch count.
              </p>
            ) : (
              pendingList.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-navy">{sub.weekLabel}</span>
                      <Badge
                        variant={
                          sub.status === 'Pending Pharmacist Review' ? 'warning' : 'primary'
                        }
                        dot
                      >
                        {sub.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600">
                      Submitted by <strong>{sub.submittedBy}</strong> on{' '}
                      {formatDateTime(sub.submittedAt)} • {sub.items.length} medicine change(s)
                    </p>
                    {sub.reviewedBy && (
                      <p className="text-xs text-primary">
                        Pharmacist Reviewed by {sub.reviewedBy} ({formatDateTime(sub.reviewedAt)})
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="xs"
                      icon={Eye}
                      onClick={() => setCompareTarget(sub)}
                    >
                      View Changes
                    </Button>

                    {sub.status === 'Pending Pharmacist Review' && canReviewStock && (
                      <Button
                        size="xs"
                        icon={UserCheck}
                        onClick={() => {
                          reviewWeeklySubmission(sub.id, 'Dr. Kavitha Rao (Chief Pharmacist)');
                          addToast({
                            title: 'Pharmacist Review Completed',
                            description: 'Submission forwarded to Pharmacy Owner for final approval.',
                          });
                        }}
                      >
                        Review Update
                      </Button>
                    )}

                    {sub.status === 'Pending Owner Approval' && canApproveStock && (
                      <>
                        <Button
                          size="xs"
                          icon={CheckCircle2}
                          onClick={() => {
                            approveWeeklySubmission(sub.id, 'Suresh Menon (Store Owner)');
                            addToast({
                              title: 'Update Approved & Published',
                              description:
                                'Approved stock quantities are now live on the public website and saved to history.',
                            });
                          }}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outlineDanger"
                          size="xs"
                          icon={XCircle}
                          onClick={() => {
                            setRejectTarget(sub);
                            setRejectReason('');
                          }}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: APPROVED UPDATES */}
        {activeTab === 'approved' && (
          <div className="space-y-3">
            {approvedList.map((sub) => (
              <div
                key={sub.id}
                className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-navy">{sub.weekLabel}</span>
                    <Badge variant="success" dot>
                      Approved (Live on Public Site)
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Submitted by {sub.submittedBy} • Approved by {sub.decidedBy} on{' '}
                    {formatDateTime(sub.decidedAt)}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="xs"
                  icon={Eye}
                  onClick={() => setCompareTarget(sub)}
                >
                  View Changes
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: REJECTED UPDATES */}
        {activeTab === 'rejected' && (
          <div className="space-y-3">
            {rejectedList.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No rejected updates.</p>
            ) : (
              rejectedList.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-xl border border-red-200/80 bg-red-50/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-navy">{sub.weekLabel}</span>
                      <Badge variant="danger" dot>
                        Rejected
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Rejected by {sub.decidedBy} • Reason: {sub.rejectionReason}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="xs"
                    icon={Eye}
                    onClick={() => setCompareTarget(sub)}
                  >
                    View Changes
                  </Button>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: STOCK CHANGE HISTORY */}
        {activeTab === 'history' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="pb-2.5 font-semibold">Medicine Name</th>
                  <th className="pb-2.5 font-semibold text-right">Previous Qty</th>
                  <th className="pb-2.5 font-semibold text-right">New Qty</th>
                  <th className="pb-2.5 font-semibold text-right">Difference</th>
                  <th className="pb-2.5 font-semibold">Updated By</th>
                  <th className="pb-2.5 font-semibold text-right">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stockHistory.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pr-3">
                      <span className="font-semibold text-navy block">{h.medicineName}</span>
                      <span className="font-mono text-[11px] text-slate-400">{h.batchNumber}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{h.previousQty}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums font-semibold text-navy">
                      {h.newQty}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      <Badge
                        variant={h.delta > 0 ? 'success' : h.delta < 0 ? 'warning' : 'neutral'}
                      >
                        {h.delta > 0 ? `+${h.delta}` : h.delta}
                      </Badge>
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-slate-600">{h.updatedBy}</td>
                    <td className="py-2.5 text-right text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(h.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Demo Compliance Checklist */}
      <Card>
        <CardHeader
          title="Simulated Demo Compliance Checklist"
          subtitle="Self-audit readiness overview — does NOT certify legal or regulatory compliance"
          action={<DemoBadge />}
        />
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          {complianceChecklist.map((c) => (
            <div
              key={c.item}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-navy">{c.item}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{c.detail}</p>
              </div>
              <Badge variant={CHECKLIST_BADGE_VARIANT[c.status] || 'neutral'} className="shrink-0">
                {c.status}
              </Badge>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-slate-400 flex items-center gap-1.5">
          <ShieldAlert className="h-3.5 w-3.5 text-amber-500 shrink-0" />
          This simulated checklist is for frontend demonstration only and does not replace official
          drug control inspections.
        </p>
      </Card>

      {/* View Changes Comparison Modal */}
      <Modal
        open={Boolean(compareTarget)}
        onClose={() => setCompareTarget(null)}
        title={`Update Comparison — ${compareTarget?.weekLabel || ''}`}
        subtitle={`Submitted by ${compareTarget?.submittedBy || ''} • ${formatDateTime(
          compareTarget?.submittedAt
        )}`}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setCompareTarget(null)}>
            Close
          </Button>
        }
      >
        {compareTarget && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="pb-2.5 font-semibold">Medicine Name</th>
                  <th className="pb-2.5 font-semibold text-right">Previous Qty</th>
                  <th className="pb-2.5 font-semibold text-right">New Qty</th>
                  <th className="pb-2.5 font-semibold text-right">Difference</th>
                  <th className="pb-2.5 font-semibold">Updated By</th>
                  <th className="pb-2.5 font-semibold text-right">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {compareTarget.items.map((item) => {
                  const diff = item.newQty - item.previousQty;
                  return (
                    <tr key={item.batchId}>
                      <td className="py-2.5 pr-3">
                        <span className="font-semibold text-navy block">{item.medicineName}</span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {item.batchNumber}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{item.previousQty}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums font-semibold text-navy">
                        {item.newQty}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">
                        <Badge variant={diff > 0 ? 'success' : diff < 0 ? 'warning' : 'neutral'}>
                          {diff > 0 ? `+${diff}` : diff}
                        </Badge>
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-600">
                        {compareTarget.submittedBy}
                      </td>
                      <td className="py-2.5 text-right text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTime(compareTarget.submittedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Weekly Stock Update"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                rejectWeeklySubmission(
                  rejectTarget.id,
                  'Suresh Menon (Store Owner)',
                  rejectReason.trim() || 'Physical recount required'
                );
                setRejectTarget(null);
                addToast({
                  title: 'Update Rejected',
                  description: 'Public website stock remains unchanged.',
                  variant: 'info',
                });
              }}
            >
              Confirm Reject
            </Button>
          </>
        }
      >
        <Input
          label="Reason for Rejection"
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="e.g. Discrepancy in cold-chain count"
        />
      </Modal>
    </div>
  );
}
