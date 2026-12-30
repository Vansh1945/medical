import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  Pill,
  Upload,
  Download,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { EmptyState } from '../../components/ui/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import {
  exportToCSV,
  formatDate,
  formatINR,
  getExpiryStatus,
  getStockStatus,
} from '../../utils/formatters';

const PAGE_SIZE = 8;

const EMPTY_MED = {
  medicineName: '',
  brandName: '',
  genericName: '',
  manufacturer: '',
  strength: '',
  dosageForm: 'Tablet',
  packSize: 'Strip of 10 Tablets',
  category: 'Analgesic & Antipyretic',
  schedule: 'OTC',
  description: '',
  hsnCode: '30049099',
  gstPercent: 12,
  mrp: '',
  ptr: '',
  reorderLevel: 20,
  rackLocation: 'Rack A-01',
};

const SAMPLE_CSV = `Medicine Name,Brand Name,Generic Name,Manufacturer,Strength,Dosage Form,Pack Size,Category,Schedule,MRP,PTR,Description
Cetirizine 10mg Tablet,Cetzine 10,Cetirizine Hydrochloride IP 10 mg,GlaxoSmithKline Pharmaceuticals,10 mg,Tablet,Strip of 10 Tablets,Antiallergic,OTC,21.50,15.80,Non-drowsy second-generation antihistamine
Metrogyl 400 Tablet,Metrogyl 400,Metronidazole IP 400 mg,JB Chemicals & Pharmaceuticals,400 mg,Tablet,Strip of 15 Tablets,Antibiotic,Schedule H,24.80,18.20,Antiprotozoal and antibacterial tablet
Gelusil MPS Tablet,Gelusil MPS,Magnesium Hydroxide + Simethicone,Pfizer Ltd,Standard,Tablet,Strip of 15 Tablets,Gastrointestinal,OTC,28.00,20.50,Chewable antacid and antiflatulent tablet`;

export function MedicineInventoryPage() {
  const { activeTenant, saveMedicine, deleteMedicine, importMedicines, saveBatch } = usePharmacy();
  const { addToast } = useToast();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [manufacturerFilter, setManufacturerFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('brand_asc');
  const [page, setPage] = useState(1);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_MED);
  const [errors, setErrors] = useState({});

  const [detailMed, setDetailMed] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Batch modal inside Medicine Details
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchForm, setBatchForm] = useState({
    batchNumber: '',
    expiryDate: '2028-06-30',
    mrp: '',
    purchaseRate: '',
    ptr: '',
    quantity: 30,
    supplier: '',
  });
  const [batchErrors, setBatchErrors] = useState({});

  // CSV Import modal
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [csvText, setCsvText] = useState('');

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(activeTenant.medicines.map((m) => m.category)))],
    [activeTenant.medicines]
  );

  const manufacturers = useMemo(
    () => ['ALL', ...Array.from(new Set(activeTenant.medicines.map((m) => m.manufacturer)))],
    [activeTenant.medicines]
  );

  const enrichedRows = useMemo(() => {
    const list = activeTenant.medicines.map((m) => {
      const medBatches = activeTenant.batches.filter((b) => b.medicineId === m.id);
      const activeBatches = medBatches.filter((b) => b.status === 'Active');
      const totalQty = activeBatches.reduce((sum, b) => sum + b.quantity, 0);
      const baseStock = getStockStatus(totalQty, m.reorderLevel);

      const hasExpired = medBatches.some(
        (b) => b.quantity > 0 && getExpiryStatus(b.expiryDate).key === 'expired'
      );
      const hasExpiringSoon = activeBatches.some((b) => {
        const k = getExpiryStatus(b.expiryDate).key;
        return k === 'critical' || k === 'warning';
      });

      let combinedStatus = baseStock;
      if (hasExpired) {
        combinedStatus = { key: 'expired', label: 'Expired', variant: 'danger' };
      } else if (hasExpiringSoon && totalQty > 0) {
        combinedStatus = { key: 'expiring_soon', label: 'Expiring Soon', variant: 'warning' };
      }

      return {
        ...m,
        medicineName: m.medicineName || m.brandName,
        strength: m.strength || 'Standard',
        dosageForm: m.dosageForm || 'Tablet',
        batches: medBatches,
        batchCount: activeBatches.length,
        totalQty,
        stockStatus: baseStock,
        displayStatus: combinedStatus,
        hasExpired,
        hasExpiringSoon,
      };
    });

    const q = query.trim().toLowerCase();
    const filtered = list.filter((m) => {
      const matchesQuery =
        !q ||
        m.medicineName.toLowerCase().includes(q) ||
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'ALL' || m.category === categoryFilter;
      const matchesMfg = manufacturerFilter === 'ALL' || m.manufacturer === manufacturerFilter;
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'in_stock' && m.stockStatus.key === 'in_stock') ||
        (statusFilter === 'low' && m.stockStatus.key === 'low') ||
        (statusFilter === 'out' && m.stockStatus.key === 'out') ||
        (statusFilter === 'expiring_soon' && m.hasExpiringSoon) ||
        (statusFilter === 'expired' && m.hasExpired);

      return matchesQuery && matchesCat && matchesMfg && matchesStatus;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'brand_asc') return a.brandName.localeCompare(b.brandName);
      if (sortBy === 'brand_desc') return b.brandName.localeCompare(a.brandName);
      if (sortBy === 'stock_desc') return b.totalQty - a.totalQty;
      if (sortBy === 'stock_asc') return a.totalQty - b.totalQty;
      if (sortBy === 'mrp_asc') return a.mrp - b.mrp;
      if (sortBy === 'mrp_desc') return b.mrp - a.mrp;
      return 0;
    });

    return filtered;
  }, [
    activeTenant.medicines,
    activeTenant.batches,
    query,
    categoryFilter,
    manufacturerFilter,
    statusFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(enrichedRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = enrichedRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openAdd = () => {
    setForm(EMPTY_MED);
    setErrors({});
    setFormModalOpen(true);
  };

  const openEdit = (med) => {
    setForm({
      ...EMPTY_MED,
      ...med,
      medicineName: med.medicineName || med.brandName,
    });
    setErrors({});
    setFormModalOpen(true);
  };

  const validateMedicine = () => {
    const next = {};
    if (!form.medicineName.trim()) next.medicineName = 'Medicine name is required';
    if (!form.brandName.trim()) next.brandName = 'Brand name is required';
    if (!form.genericName.trim()) next.genericName = 'Generic name is required';
    if (!form.manufacturer.trim()) next.manufacturer = 'Manufacturer is required';
    if (!form.strength.trim()) next.strength = 'Strength is required';
    if (!form.mrp || Number(form.mrp) <= 0) next.mrp = 'Valid MRP > 0 is required';
    if (!form.ptr || Number(form.ptr) <= 0) next.ptr = 'Valid PTR > 0 is required';
    if (Number(form.ptr) > Number(form.mrp)) next.ptr = 'PTR cannot exceed MRP';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSaveMedicine = (e) => {
    e.preventDefault();
    if (!validateMedicine()) return;
    saveMedicine({
      ...form,
      mrp: Number(form.mrp),
      ptr: Number(form.ptr),
      gstPercent: Number(form.gstPercent || 12),
      reorderLevel: Number(form.reorderLevel || 20),
    });
    setFormModalOpen(false);
    addToast({
      title: form.id ? 'Medicine Updated' : 'Medicine Added',
      description: `${form.brandName} saved in LocalStorage.`,
    });
  };

  const handleExport = () => {
    exportToCSV(
      `${activeTenant.slug}-medicine-inventory.csv`,
      [
        'Medicine Name',
        'Brand Name',
        'Generic Name',
        'Manufacturer',
        'Strength',
        'Dosage Form',
        'Pack Size',
        'Category',
        'Schedule',
        'MRP (INR)',
        'PTR (INR)',
        'Active Stock',
        'Status',
      ],
      enrichedRows.map((m) => [
        m.medicineName,
        m.brandName,
        m.genericName,
        m.manufacturer,
        m.strength,
        m.dosageForm,
        m.packSize,
        m.category,
        m.schedule,
        m.mrp,
        m.ptr,
        m.totalQty,
        m.displayStatus.label,
      ])
    );
    addToast({ title: 'CSV Exported', description: `Exported ${enrichedRows.length} medicine(s).` });
  };

  const parsedImportPreview = useMemo(() => {
    if (!csvText.trim()) return [];
    const lines = csvText
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);
    if (lines.length < 2) return [];
    return lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      return {
        medicineName: cols[0] || 'Unnamed Medicine',
        brandName: cols[1] || cols[0] || 'Unnamed Brand',
        genericName: cols[2] || 'Generic Salt',
        manufacturer: cols[3] || 'Demo Pharma Ltd',
        strength: cols[4] || 'Standard',
        dosageForm: cols[5] || 'Tablet',
        packSize: cols[6] || 'Strip of 10 Tablets',
        category: cols[7] || 'General',
        schedule: cols[8] || 'OTC',
        mrp: Number(cols[9]) || 50,
        ptr: Number(cols[10]) || 35,
        description: cols[11] || 'Imported via CSV Demo',
        hsnCode: '30049099',
        gstPercent: 12,
        reorderLevel: 20,
        rackLocation: 'Rack A-01',
      };
    });
  }, [csvText]);

  const handleImportSubmit = () => {
    if (!parsedImportPreview.length) {
      addToast({
        title: 'No Valid CSV Rows',
        description: 'Paste CSV rows or click "Load Sample CSV" first.',
        variant: 'error',
      });
      return;
    }
    importMedicines(parsedImportPreview);
    setImportModalOpen(false);
    setCsvText('');
    addToast({
      title: 'CSV Import Complete (Demo)',
      description: `Imported ${parsedImportPreview.length} medicine(s) into LocalStorage.`,
    });
  };

  const openAddBatchForMed = (med) => {
    setBatchForm({
      batchNumber: '',
      expiryDate: '2028-06-30',
      mrp: String(med.mrp),
      purchaseRate: String(med.ptr),
      ptr: String(med.ptr),
      quantity: 30,
      supplier: 'Sri Venkateshwara Pharma Distributors',
    });
    setBatchErrors({});
    setBatchModalOpen(true);
  };

  const handleSaveBatchForMed = (e) => {
    e.preventDefault();
    const next = {};
    if (!batchForm.batchNumber.trim()) next.batchNumber = 'Batch number is required';
    if (!batchForm.expiryDate) next.expiryDate = 'Expiry date is required';
    if (Number(batchForm.quantity) < 0) next.quantity = 'Quantity must be 0 or more';
    setBatchErrors(next);
    if (Object.keys(next).length > 0 || !detailMed) return;

    saveBatch({
      medicineId: detailMed.id,
      batchNumber: batchForm.batchNumber.trim(),
      mfgDate: '2026-06-01',
      expiryDate: batchForm.expiryDate,
      mrp: Number(batchForm.mrp || detailMed.mrp),
      purchaseRate: Number(batchForm.purchaseRate || detailMed.ptr),
      ptr: Number(batchForm.ptr || detailMed.ptr),
      quantity: Number(batchForm.quantity),
      supplier: batchForm.supplier,
      status: 'Active',
    });
    setBatchModalOpen(false);
    setDetailMed(null);
    addToast({
      title: 'Batch Added',
      description: `Batch ${batchForm.batchNumber} added to ${detailMed.brandName}.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        description={`Manage ${activeTenant.medicines.length} medicines, stock statuses, batches, and CSV import/export`}
        actions={
          <>
            <Button variant="secondary" size="sm" icon={Upload} onClick={() => setImportModalOpen(true)}>
              CSV Import Demo
            </Button>
            <Button variant="secondary" size="sm" icon={Download} onClick={handleExport}>
              Export CSV
            </Button>
            <Button size="sm" icon={Plus} onClick={openAdd}>
              Add Medicine
            </Button>
          </>
        }
      />

      {/* Search & Multi-Filters */}
      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 mb-5">
          <div className="lg:col-span-4 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search medicine, brand, salt, or manufacturer..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm text-navy bg-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'ALL' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by manufacturer"
              value={manufacturerFilter}
              onChange={(e) => {
                setManufacturerFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm text-navy bg-white"
            >
              {manufacturers.map((m) => (
                <option key={m} value={m}>
                  {m === 'ALL' ? 'All Manufacturers' : m}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by stock status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm text-navy bg-white"
            >
              <option value="ALL">All Stock Statuses</option>
              <option value="in_stock">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
              <option value="expiring_soon">Expiring Soon</option>
              <option value="expired">Expired</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Sort medicines"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm text-navy bg-white"
            >
              <option value="brand_asc">Name (A–Z)</option>
              <option value="brand_desc">Name (Z–A)</option>
              <option value="stock_desc">Stock (High–Low)</option>
              <option value="stock_asc">Stock (Low–High)</option>
              <option value="mrp_asc">MRP (Low–High)</option>
              <option value="mrp_desc">MRP (High–Low)</option>
            </select>
          </div>
        </div>

        {/* Table */}
        {paginated.length === 0 ? (
          <EmptyState
            icon={Pill}
            title="No medicines match your filters"
            description="Adjust your search or filter selections, or add a new medicine."
          />
        ) : (
          <>
            {/* Mobile Stacked Cards (< 768px) */}
            <div className="md:hidden space-y-3">
              {paginated.map((med) => (
                <div
                  key={med.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy truncate">{med.brandName}</p>
                      <p className="text-xs text-slate-500">{med.genericName}</p>
                    </div>
                    <Badge variant={med.displayStatus.variant} dot className="shrink-0">
                      {med.displayStatus.label}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <Badge
                      variant={
                        med.schedule === 'OTC'
                          ? 'primary'
                          : med.schedule === 'Schedule H1'
                          ? 'danger'
                          : 'navy'
                      }
                    >
                      {med.schedule}
                    </Badge>
                    <span>
                      {med.strength} • {med.dosageForm}
                    </span>
                    <span className="text-slate-400">• {med.manufacturer}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-white border border-slate-200/70 p-2.5 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">MRP</span>
                      <span className="font-bold text-navy tabular-nums">{formatINR(med.mrp)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">PTR</span>
                      <span className="font-medium text-slate-600 tabular-nums">
                        {formatINR(med.ptr)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Stock</span>
                      <span className="font-bold text-navy tabular-nums">{med.totalQty} units</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <Button
                      variant="secondary"
                      size="xs"
                      icon={Eye}
                      onClick={() => setDetailMed(med)}
                    >
                      Details
                    </Button>
                    <Button
                      variant="secondary"
                      size="xs"
                      icon={Pencil}
                      onClick={() => openEdit(med)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outlineDanger"
                      size="xs"
                      icon={Trash2}
                      onClick={() => setDeleteTarget(med)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop Table (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Medicine &amp; Salt</th>
                    <th className="pb-3 font-semibold">Strength / Form</th>
                    <th className="pb-3 font-semibold">Schedule</th>
                    <th className="pb-3 font-semibold text-right">MRP / PTR</th>
                    <th className="pb-3 font-semibold text-right">Stock</th>
                    <th className="pb-3 font-semibold text-right">Status</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginated.map((med) => (
                    <tr key={med.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-navy">{med.brandName}</p>
                        <p className="text-xs text-slate-500">{med.genericName}</p>
                        <p className="text-[11px] text-slate-400">
                          {med.manufacturer} • {med.packSize}
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-600">
                        <span className="font-medium text-navy block">{med.strength}</span>
                        <span>{med.dosageForm}</span>
                      </td>
                      <td className="py-3 pr-3">
                        <Badge
                          variant={
                            med.schedule === 'OTC'
                              ? 'primary'
                              : med.schedule === 'Schedule H1'
                              ? 'danger'
                              : 'navy'
                          }
                        >
                          {med.schedule}
                        </Badge>
                      </td>
                      <td className="py-3 pr-3 text-right tabular-nums">
                        <span className="font-semibold text-navy block">{formatINR(med.mrp)}</span>
                        <span className="text-[11px] text-slate-400">PTR {formatINR(med.ptr)}</span>
                      </td>
                      <td className="py-3 pr-3 text-right tabular-nums">
                        <span className="font-semibold text-navy">{med.totalQty}</span>
                        <span className="block text-[11px] text-slate-400">
                          {med.batchCount} active batch{med.batchCount === 1 ? '' : 'es'}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-right">
                        <Badge variant={med.displayStatus.variant} dot>
                          {med.displayStatus.label}
                        </Badge>
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="xs"
                            icon={Eye}
                            onClick={() => setDetailMed(med)}
                            title="View Details & Batches"
                          />
                          <Button
                            variant="ghost"
                            size="xs"
                            icon={Pencil}
                            onClick={() => openEdit(med)}
                            title="Edit Medicine"
                          />
                          <Button
                            variant="ghost"
                            size="xs"
                            icon={Trash2}
                            className="text-danger hover:bg-danger-50"
                            onClick={() => setDeleteTarget(med)}
                            title="Delete Medicine"
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
              <p>
                Showing{' '}
                <strong className="text-navy">
                  {(safePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(safePage * PAGE_SIZE, enrichedRows.length)}
                </strong>{' '}
                of <strong className="text-navy">{enrichedRows.length}</strong> medicines
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="xs"
                  icon={ChevronLeft}
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="px-2 font-medium text-navy">
                  Page {safePage} of {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="xs"
                  iconRight={ChevronRight}
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Add / Edit Medicine Modal */}
      <Modal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={form.id ? 'Edit Medicine' : 'Add New Medicine'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveMedicine}>Save Medicine</Button>
          </>
        }
      >
        <form onSubmit={handleSaveMedicine} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Medicine Name"
              required
              value={form.medicineName}
              onChange={(e) => setForm((p) => ({ ...p, medicineName: e.target.value }))}
              error={errors.medicineName}
            />
            <Input
              label="Brand Name"
              required
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              error={errors.brandName}
            />
            <Input
              label="Generic Name"
              required
              value={form.genericName}
              onChange={(e) => setForm((p) => ({ ...p, genericName: e.target.value }))}
              error={errors.genericName}
            />
            <Input
              label="Manufacturer"
              required
              value={form.manufacturer}
              onChange={(e) => setForm((p) => ({ ...p, manufacturer: e.target.value }))}
              error={errors.manufacturer}
            />
            <Input
              label="Strength"
              required
              value={form.strength}
              onChange={(e) => setForm((p) => ({ ...p, strength: e.target.value }))}
              error={errors.strength}
              placeholder="e.g. 650 mg"
            />
            <Select
              label="Dosage Form"
              value={form.dosageForm}
              onChange={(e) => setForm((p) => ({ ...p, dosageForm: e.target.value }))}
              options={['Tablet', 'Capsule', 'Syrup', 'Injection Pen', 'Inhaler', 'Ointment', 'Drops', 'Solution']}
            />
            <Input
              label="Pack Size"
              value={form.packSize}
              onChange={(e) => setForm((p) => ({ ...p, packSize: e.target.value }))}
            />
            <Input
              label="Category"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            />
            <Select
              label="Schedule Category"
              value={form.schedule}
              onChange={(e) => setForm((p) => ({ ...p, schedule: e.target.value }))}
              options={['OTC', 'Schedule H', 'Schedule H1', 'Schedule G']}
            />
            <Input
              label="Rack Location"
              value={form.rackLocation}
              onChange={(e) => setForm((p) => ({ ...p, rackLocation: e.target.value }))}
            />
            <Input
              label="MRP (₹)"
              type="number"
              step="0.01"
              required
              value={form.mrp}
              onChange={(e) => setForm((p) => ({ ...p, mrp: e.target.value }))}
              error={errors.mrp}
            />
            <Input
              label="PTR — Authorized Only (₹)"
              type="number"
              step="0.01"
              required
              value={form.ptr}
              onChange={(e) => setForm((p) => ({ ...p, ptr: e.target.value }))}
              error={errors.ptr}
            />
          </div>
          <Textarea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
        </form>
      </Modal>

      {/* View Medicine Details & Batches Modal */}
      <Modal
        open={Boolean(detailMed)}
        onClose={() => setDetailMed(null)}
        title={detailMed?.brandName || 'Medicine Details'}
        subtitle={detailMed?.genericName}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDetailMed(null)}>
              Close
            </Button>
            {detailMed && (
              <Button icon={Layers} onClick={() => openAddBatchForMed(detailMed)}>
                Add Batch
              </Button>
            )}
          </>
        }
      >
        {detailMed && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-xs">
              <div>
                <span className="text-slate-400 block">Medicine Name</span>
                <span className="font-semibold text-navy">{detailMed.medicineName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Manufacturer</span>
                <span className="font-semibold text-navy">{detailMed.manufacturer}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Strength / Form</span>
                <span className="font-semibold text-navy">
                  {detailMed.strength} • {detailMed.dosageForm}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Pack Size</span>
                <span className="font-semibold text-navy">{detailMed.packSize}</span>
              </div>
              <div>
                <span className="text-slate-400 block">MRP / PTR</span>
                <span className="font-semibold text-navy">
                  {formatINR(detailMed.mrp)} / {formatINR(detailMed.ptr)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Schedule / Rack</span>
                <span className="font-semibold text-navy">
                  {detailMed.schedule} • {detailMed.rackLocation}
                </span>
              </div>
              {detailMed.description && (
                <div className="col-span-2 sm:col-span-3 pt-2 border-t border-slate-200/70">
                  <span className="text-slate-400 block">Description</span>
                  <span className="text-slate-700">{detailMed.description}</span>
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Batches ({detailMed.batches.length})
              </h4>
              {detailMed.batches.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center border border-dashed rounded-lg">
                  No batches recorded for this medicine yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="pb-2 font-semibold">Batch No.</th>
                        <th className="pb-2 font-semibold">Expiry Date</th>
                        <th className="pb-2 font-semibold text-right">Purchase Rate</th>
                        <th className="pb-2 font-semibold text-right">Qty</th>
                        <th className="pb-2 font-semibold text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {detailMed.batches.map((b) => {
                        const exp = getExpiryStatus(b.expiryDate);
                        return (
                          <tr key={b.id}>
                            <td className="py-2 font-mono font-semibold text-navy">{b.batchNumber}</td>
                            <td className="py-2 text-slate-600">{formatDate(b.expiryDate)}</td>
                            <td className="py-2 text-right tabular-nums">{formatINR(b.purchaseRate)}</td>
                            <td className="py-2 text-right tabular-nums font-semibold">{b.quantity}</td>
                            <td className="py-2 text-right">
                              <Badge variant={b.status === 'Quarantined' ? 'neutral' : exp.variant}>
                                {b.status === 'Quarantined' ? 'Quarantined' : exp.label}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add Batch Modal */}
      <Modal
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title={`Add Batch — ${detailMed?.brandName || ''}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setBatchModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveBatchForMed}>Save Batch</Button>
          </>
        }
      >
        <form onSubmit={handleSaveBatchForMed} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Batch Number"
              required
              value={batchForm.batchNumber}
              onChange={(e) => setBatchForm((p) => ({ ...p, batchNumber: e.target.value }))}
              error={batchErrors.batchNumber}
            />
            <Input
              label="Expiry Date"
              type="date"
              required
              value={batchForm.expiryDate}
              onChange={(e) => setBatchForm((p) => ({ ...p, expiryDate: e.target.value }))}
              error={batchErrors.expiryDate}
            />
            <Input
              label="MRP (₹)"
              type="number"
              step="0.01"
              value={batchForm.mrp}
              onChange={(e) => setBatchForm((p) => ({ ...p, mrp: e.target.value }))}
            />
            <Input
              label="Purchase Price (₹)"
              type="number"
              step="0.01"
              value={batchForm.purchaseRate}
              onChange={(e) => setBatchForm((p) => ({ ...p, purchaseRate: e.target.value }))}
            />
            <Input
              label="PTR (₹)"
              type="number"
              step="0.01"
              value={batchForm.ptr}
              onChange={(e) => setBatchForm((p) => ({ ...p, ptr: e.target.value }))}
            />
            <Input
              label="Stock Quantity"
              type="number"
              required
              value={batchForm.quantity}
              onChange={(e) => setBatchForm((p) => ({ ...p, quantity: e.target.value }))}
              error={batchErrors.quantity}
            />
          </div>
          <Input
            label="Supplier"
            value={batchForm.supplier}
            onChange={(e) => setBatchForm((p) => ({ ...p, supplier: e.target.value }))}
          />
        </form>
      </Modal>

      {/* CSV Import Demo Modal */}
      <Modal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="CSV Import Demo"
        subtitle="Upload a CSV file or load sample Indian medicines to test bulk import into LocalStorage"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setImportModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleImportSubmit} disabled={parsedImportPreview.length === 0}>
              Import {parsedImportPreview.length} Medicine(s)
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="file"
              accept=".csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => setCsvText(String(ev.target?.result || ''));
                reader.readAsText(file);
              }}
              className="text-xs text-slate-600"
            />
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setCsvText(SAMPLE_CSV)}
            >
              Load Sample CSV
            </Button>
          </div>
          <Textarea
            label="CSV Content (Header + Rows)"
            rows={6}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="Click 'Load Sample CSV' or paste CSV rows..."
          />
          {parsedImportPreview.length > 0 && (
            <p className="text-xs font-medium text-primary">
              Ready to import {parsedImportPreview.length} valid medicine row(s).
            </p>
          )}
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteMedicine(deleteTarget.id);
          addToast({
            title: 'Medicine Deleted',
            description: `${deleteTarget.brandName} and its batches removed from LocalStorage.`,
            variant: 'info',
          });
        }}
        title="Delete Medicine?"
        description={`Are you sure you want to delete "${deleteTarget?.brandName}"? This will also remove its associated batch records in LocalStorage.`}
        confirmLabel="Delete Medicine"
        variant="danger"
      />
    </div>
  );
}
