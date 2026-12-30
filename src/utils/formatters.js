// Reference date aligned with the demo environment (2026-12-28)
export const DEMO_TODAY = new Date('2026-12-28T00:00:00');

export function formatINR(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function daysUntil(dateStr) {
  if (!dateStr) return 9999;
  const target = new Date(dateStr);
  const diffMs = target.getTime() - DEMO_TODAY.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getExpiryStatus(dateStr) {
  const days = daysUntil(dateStr);
  if (days < 0) {
    return {
      key: 'expired',
      label: 'Expired',
      days,
      variant: 'danger',
    };
  }
  if (days <= 30) {
    return {
      key: 'critical',
      label: `Expiring in ${days}d`,
      days,
      variant: 'danger',
    };
  }
  if (days <= 90) {
    return {
      key: 'warning',
      label: `Expiring in ${days}d`,
      days,
      variant: 'warning',
    };
  }
  return {
    key: 'safe',
    label: 'Safe',
    days,
    variant: 'success',
  };
}

export function getStockStatus(qty, reorderLevel = 20) {
  if (qty <= 0) {
    return { key: 'out', label: 'Out of Stock', variant: 'danger' };
  }
  if (qty <= reorderLevel) {
    return { key: 'low', label: 'Low Stock', variant: 'warning' };
  }
  return { key: 'in_stock', label: 'In Stock', variant: 'success' };
}

export function exportToCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
