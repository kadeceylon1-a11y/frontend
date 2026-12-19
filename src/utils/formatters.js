export const formatLKR = (cents = 0) => {
  if (cents === null || cents === undefined || isNaN(cents)) {
    return 'LKR 0.00';
  }
  const amount = cents / 100;
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatLkr = formatLKR;

export const formatDate = (dateInput) => {
  if (!dateInput) return 'N/A';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return 'N/A';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const formatDateTime = (dateInput) => {
  if (!dateInput) return 'N/A';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return 'N/A';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const downloadCsv = (filename, content) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const getReturnStatusBadge = (status) => {
  switch (status) {
    case 'REQUESTED':
      return { label: 'Requested', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' };
    case 'UNDER_REVIEW':
      return { label: 'Under Review', bg: 'bg-[#F3F0FF]', text: 'text-[#6655C8]', border: 'border-[#DCD6F5]' };
    case 'APPROVED':
      return { label: 'Approved', bg: 'bg-[#F3F0FF]', text: 'text-[#6655C8]', border: 'border-[#DCD6F5]' };
    case 'REJECTED':
      return { label: 'Rejected', bg: 'bg-rose-50', text: 'text-[#DC2626]', border: 'border-rose-200' };
    case 'AWAITING_RETURNED_PRODUCT':
      return { label: 'Awaiting Return', bg: 'bg-amber-50', text: 'text-[#B45309]', border: 'border-amber-200' };
    case 'PRODUCT_RECEIVED':
      return { label: 'Product Received', bg: 'bg-[#F3F0FF]', text: 'text-[#6655C8]', border: 'border-[#DCD6F5]' };
    case 'INSPECTION_COMPLETED':
      return { label: 'Inspected', bg: 'bg-emerald-50', text: 'text-[#15803D]', border: 'border-emerald-200' };
    case 'REFUND_PENDING':
      return { label: 'Refund Pending', bg: 'bg-[#F3F0FF]', text: 'text-[#6655C8]', border: 'border-[#DCD6F5]' };
    case 'REFUNDED':
      return { label: 'Refunded', bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' };
    case 'RETURN_CLOSED':
      return { label: 'Closed', bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200' };
    default:
      return { label: status, bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200' };
  }
};

export const getPayoutStatusBadge = (status) => {
  switch (status) {
    case 'PENDING':
      return { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' };
    case 'UNDER_REVIEW':
      return { label: 'Under Review', bg: 'bg-[#F3F0FF]', text: 'text-[#6655C8]', border: 'border-[#DCD6F5]' };
    case 'APPROVED':
      return { label: 'Approved', bg: 'bg-[#F3F0FF]', text: 'text-[#6655C8]', border: 'border-[#DCD6F5]' };
    case 'PROCESSING':
      return { label: 'Processing', bg: 'bg-[#F3F0FF]', text: 'text-[#6655C8]', border: 'border-[#DCD6F5]' };
    case 'PAID':
      return { label: 'Paid', bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' };
    case 'ON_HOLD':
      return { label: 'On Hold', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' };
    case 'FAILED':
      return { label: 'Failed', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
    default:
      return { label: status, bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200' };
  }
};
