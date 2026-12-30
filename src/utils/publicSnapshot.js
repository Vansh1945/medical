// Helper to build a strictly sanitized public snapshot from a tenant's internal state.
// Never includes PAN, Aadhaar, purchaseRate, profit margins, supplier info, internal notes,
// private audit logs, staff credentials, or private pharmacist phone/email.

export function buildSanitizedPublicSnapshot(tenant, status = 'Published', version = 1) {
  const { profile, customization, licences, pharmacists, medicines, batches } = tenant;

  const publicProfile = {
    name: profile.name,
    tagline: profile.tagline,
    type: profile.type,
    pharmacyType: profile.pharmacyType || 'General Retail Pharmacy',
    hospitalDisclosureApplicable: Boolean(profile.hospitalDisclosureApplicable),
    hospitalDisclosureApproved: Boolean(profile.hospitalDisclosureApproved),
    established: profile.established,
    address: profile.address,
    city: profile.city,
    state: profile.state,
    pincode: profile.pincode,
    phone: profile.phone,
    emergencyPhone: profile.emergencyPhone,
    email: profile.emailPublic === false ? '' : profile.email,
    timings: profile.timings,
    nightService: profile.nightService,
    lastStockAudit: profile.lastStockAudit,
  };

  const publicLicences = (licences || [])
    .filter((l) => l.status !== 'Draft')
    .map((l) => ({
      id: l.id,
      pharmacyName: l.pharmacyName || profile.name,
      formType: l.formType,
      licenceNumber: l.licenceNumber,
      authority: l.authority,
      issuedDate: l.issuedDate,
      expiryDate: l.expiryDate,
      validityNote: l.validityNote,
      holderName: l.holderName,
      premisesAddress: l.premisesAddress || profile.address,
      status: l.status,
    }));

  // Strictly omit private phone, email, emergencyContact
  const publicPharmacists = (pharmacists || [])
    .filter((p) => p.activeStatus !== 'Inactive')
    .map((p) => ({
      id: p.id,
      name: p.name,
      qualification: p.qualification,
      registrationNumber: p.registrationNumber,
      council: p.council,
      registrationStatus: p.registrationStatus || 'Active',
      validUntil: p.validUntil,
      shift: p.shift,
      role: p.role,
      onDuty: Boolean(p.onDuty),
      photoDataUrl: p.photoDataUrl || '',
    }));

  // Strictly omit purchaseRate, supplier, internal margins
  const publicMedicines = (medicines || []).map((m) => {
    const totalQty = (batches || [])
      .filter((b) => b.medicineId === m.id && b.status === 'Active')
      .reduce((sum, b) => sum + b.quantity, 0);

    return {
      id: m.id,
      medicineName: m.medicineName || m.brandName,
      brandName: m.brandName,
      genericName: m.genericName,
      manufacturer: m.manufacturer,
      strength: m.strength || 'Standard',
      dosageForm: m.dosageForm || 'Tablet',
      packSize: m.packSize,
      category: m.category,
      schedule: m.schedule,
      hsnCode: m.hsnCode,
      gstPercent: m.gstPercent,
      mrp: m.mrp,
      ptr: m.ptr,
      ptc: m.ptc ?? m.mrp,
      nppaCapped: Boolean(m.nppaCapped),
      reorderLevel: m.reorderLevel,
      rackLocation: m.rackLocation,
      totalQty,
      lastUpdated: profile.lastStockAudit,
    };
  });

  return {
    status,
    version,
    publishedAt: new Date().toISOString(),
    hasUnpublishedDraft: false,
    profile: publicProfile,
    customization: { ...customization },
    licences: publicLicences,
    pharmacists: publicPharmacists,
    medicines: publicMedicines,
  };
}
