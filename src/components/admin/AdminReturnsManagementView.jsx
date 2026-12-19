import React, { useState, useEffect, useCallback } from 'react';
import { 
  RotateCcw, 
  Search, 
  Filter, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Package, 
  Building, 
  User, 
  ChevronLeft, 
  ChevronRight, 
  DollarSign, 
  ClipboardCheck, 
  Eye, 
  Loader2, 
  Clock, 
  ArrowRight
} from 'lucide-react';
import adminService from '../../services/adminService';

const STATUS_CONFIG = {
  REQUESTED: { label: 'Requested', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
  APPROVED: { label: 'Approved', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  REJECTED: { label: 'Rejected', bg: 'bg-rose-50 text-rose-700 border-rose-200' },
  PICKUP_SCHEDULED: { label: 'Pickup Scheduled', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  IN_TRANSIT: { label: 'In Transit', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  RECEIVED: { label: 'Received', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  INSPECTION_PASSED: { label: 'Inspection Passed', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  INSPECTION_FAILED: { label: 'Inspection Failed', bg: 'bg-rose-50 text-rose-700 border-rose-200' },
  REFUND_PROCESSING: { label: 'Refund Processing', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
  REFUNDED: { label: 'Refunded', bg: 'bg-gray-100 text-gray-700 border-gray-300' },
  CLOSED: { label: 'Closed', bg: 'bg-gray-200 text-gray-600 border-gray-300' }
};

const INSPECTION_CONDITIONS = [
  { value: 'INTACT', label: 'Intact / Factory Sealed' },
  { value: 'RESTOCKABLE', label: 'Restockable / Like New' },
  { value: 'USED', label: 'Used / Moderate Signs of Wear' },
  { value: 'DAMAGED_BY_CUSTOMER', label: 'Damaged by Customer' },
  { value: 'MISSING_PARTS', label: 'Missing Parts or Accessories' },
  { value: 'WRONG_ITEM_RETURNED', label: 'Wrong Item Returned / Fraud' },
  { value: 'PENDING', label: 'Inspection Pending' }
];

export default function AdminReturnsManagementView() {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, totalReturns: 0 });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    reason: ''
  });

  const [analytics, setAnalytics] = useState(null);

  // Review Modal State (Approve/Reject)
  const [reviewModalData, setReviewModalData] = useState(null); // returnRequest object
  const [reviewDecision, setReviewDecision] = useState('APPROVED'); // 'APPROVED' or 'REJECTED'
  const [rejectionReason, setRejectionReason] = useState('');
  const [approvedRefundAmount, setApprovedRefundAmount] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Inspection Modal State
  const [inspectionModalData, setInspectionModalData] = useState(null);
  const [inspectionCondition, setInspectionCondition] = useState('INTACT');
  const [restockEligible, setRestockEligible] = useState(true);
  const [inspectionNotes, setInspectionNotes] = useState('');

  // Refund Confirmation Modal State
  const [refundModalData, setRefundModalData] = useState(null);
  const [refundReason, setRefundReason] = useState('Return item received and verified');

  const fetchReturns = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: pagination.limit,
        search: filters.search || undefined,
        status: filters.status || undefined,
        reason: filters.reason || undefined
      };
      const res = await adminService.listAdminReturns(params);
      const items = res?.data?.returnRequests || res?.returnRequests || [];
      const meta = res?.data?.pagination || res?.pagination || { page: 1, totalPages: 1, total: items.length };
      setReturns(items);
      setPagination(prev => ({
        ...prev,
        page: meta.page,
        totalPages: meta.totalPages || 1,
        totalReturns: meta.total || items.length
      }));
    } catch (err) {
      console.error('Failed to load returns', err);
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.limit]);

  const fetchAnalytics = useCallback(async () => {
    try {
      const data = await adminService.getReturnsAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load returns analytics', err);
    }
  }, []);

  useEffect(() => {
    fetchReturns(1);
    fetchAnalytics();
  }, [fetchReturns, fetchAnalytics]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewModalData) return;
    if (reviewDecision === 'REJECTED' && !rejectionReason.trim()) {
      alert('Rejection reason is required');
      return;
    }

    try {
      setActionLoading(true);
      await adminService.reviewAdminReturn(reviewModalData._id, {
        decision: reviewDecision,
        rejectionReason: reviewDecision === 'REJECTED' ? rejectionReason.trim() : undefined,
        approvedRefundAmount: reviewDecision === 'APPROVED' ? parseFloat(approvedRefundAmount || reviewModalData.originalItemAmount) : 0,
        adminNotes: adminNotes.trim()
      });
      setReviewModalData(null);
      setRejectionReason('');
      setAdminNotes('');
      fetchReturns(pagination.page);
      fetchAnalytics();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to review return request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleInspectionSubmit = async (e) => {
    e.preventDefault();
    if (!inspectionModalData) return;

    try {
      setActionLoading(true);
      await adminService.recordAdminReturnInspection(inspectionModalData._id, {
        condition: inspectionCondition,
        restockEligible,
        notes: inspectionNotes.trim()
      });
      setInspectionModalData(null);
      setInspectionNotes('');
      fetchReturns(pagination.page);
      fetchAnalytics();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to record inspection');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExecuteRefund = async (e) => {
    e.preventDefault();
    if (!refundModalData) return;

    try {
      setActionLoading(true);
      await adminService.executeAdminReturnRefund(refundModalData._id, {
        reason: refundReason
      });
      setRefundModalData(null);
      fetchReturns(pagination.page);
      fetchAnalytics();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to execute refund');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#25233A]">Returns Management Centre</h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Phase 4.5
            </span>
          </div>
          <p className="text-xs text-[#747287] mt-1">
            Track return authorizations, coordinate decentralized seller returns, record inspections, and trigger financial reversals.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-[#747287] uppercase tracking-wider block">Total Returns</span>
          <p className="text-xl font-bold text-[#25233A] mt-1">
            {analytics?.totalReturns ?? '...'}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider block">Pending Review</span>
          <p className="text-xl font-bold text-amber-600 mt-1">
            {analytics?.byStatus?.REQUESTED ?? '0'}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-[#6655C8] uppercase tracking-wider block">In Transit / Recv</span>
          <p className="text-xl font-bold text-[#6655C8] mt-1">
            {(analytics?.byStatus?.IN_TRANSIT || 0) + (analytics?.byStatus?.RECEIVED || 0)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider block">Inspected Passed</span>
          <p className="text-xl font-bold text-emerald-600 mt-1">
            {analytics?.byStatus?.INSPECTION_PASSED ?? '0'}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-[#6655C8] uppercase tracking-wider block">Completed Refunds</span>
          <p className="text-xl font-bold text-[#6655C8] mt-1">
            {analytics?.byStatus?.REFUNDED ?? '0'}
          </p>
        </div>
      </div>

      {/* Returns Table Container */}
      <div className="bg-white rounded-2xl border border-[#DCD6F5] shadow-xs overflow-hidden">
        {/* Filter Toolbar */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-wrap gap-2.5 items-center justify-between">
          <div className="flex flex-wrap gap-2.5 items-center flex-1 min-w-[280px]">
            <div className="relative min-w-[240px]">
              <Search className="w-3.5 h-3.5 text-[#747287] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Return ID, Order, Customer, Seller..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-gray-200 focus:outline-hidden focus:border-[#6655C8] bg-white text-[#25233A]"
              />
            </div>

            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
            >
              <option value="">All Statuses</option>
              {Object.keys(STATUS_CONFIG).map(st => (
                <option key={st} value={st}>{STATUS_CONFIG[st].label}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              setFilters({ search: '', status: '', reason: '' });
              fetchReturns(1);
            }}
            className="p-1.5 text-[#747287] hover:text-[#25233A] hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-colors"
            title="Reset Filters"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F3F0FF]/50 text-[#747287] uppercase text-[10px] font-semibold border-b border-gray-100">
              <tr>
                <th className="px-4 py-3">Return ID</th>
                <th className="px-4 py-3">Product Item</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Originating Seller</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Inspection</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[#25233A]">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#747287]">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                    Loading return records...
                  </td>
                </tr>
              ) : returns.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#747287]">
                    No return requests found.
                  </td>
                </tr>
              ) : (
                returns.map(ret => (
                  <tr key={ret._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-[#6655C8]">
                      {ret.returnNumber}
                      {ret.order && (
                        <div className="text-[10px] text-gray-500 font-normal">
                          Ord: {ret.order?.orderNumber || (typeof ret.order === 'string' ? ret.order.slice(0, 8) : 'Order')}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 max-w-[200px]">
                      <div className="font-semibold truncate">{ret.productSnapshot?.name || 'Product'}</div>
                      <div className="text-[10px] text-[#747287]">
                        SKU: {ret.productSnapshot?.sku || 'N/A'} &bull; Qty: {ret.quantity}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{ret.customer?.fullName || 'Customer'}</div>
                      <div className="text-[10px] text-[#747287]">{ret.customer?.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#6655C8]">{ret.seller?.shopName || 'Seller'}</div>
                    </td>
                    <td className="px-4 py-3 max-w-[160px]">
                      <div className="font-medium truncate">{ret.returnReason}</div>
                      {ret.customerComments && (
                        <div className="text-[10px] text-[#747287] truncate" title={ret.customerComments}>
                          {ret.customerComments}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#25233A]">
                      Rs. {(ret.originalItemAmount || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        STATUS_CONFIG[ret.status]?.bg || 'bg-gray-100 text-gray-700'
                      }`}>
                        {STATUS_CONFIG[ret.status]?.label || ret.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px]">
                      {ret.inspection?.condition && ret.inspection.condition !== 'PENDING' ? (
                        <span className="font-medium text-emerald-700">
                          {ret.inspection.condition}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Review Button if REQUESTED */}
                        {ret.status === 'REQUESTED' && (
                          <button
                            onClick={() => {
                              setReviewModalData(ret);
                              setApprovedRefundAmount(String(ret.originalItemAmount || 0));
                            }}
                            className="px-2 py-1 text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#6655C8] hover:text-white rounded-lg transition-colors border border-[#DCD6F5]"
                          >
                            Review
                          </button>
                        )}

                        {/* Record Inspection Button if RECEIVED or APPROVED */}
                        {(ret.status === 'RECEIVED' || ret.status === 'APPROVED' || ret.status === 'IN_TRANSIT') && (
                          <button
                            onClick={() => {
                              setInspectionModalData(ret);
                              setInspectionCondition(ret.inspection?.condition || 'INTACT');
                              setRestockEligible(ret.inspection?.restockEligible ?? true);
                              setInspectionNotes(ret.inspection?.notes || '');
                            }}
                            className="px-2 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-600 hover:text-white rounded-lg transition-colors border border-emerald-200"
                          >
                            Inspect
                          </button>
                        )}

                        {/* Refund Button if INSPECTION_PASSED or APPROVED and not refunded yet */}
                        {(ret.status === 'INSPECTION_PASSED' || (ret.status === 'APPROVED' && ret.inspection?.condition === 'INTACT')) && ret.refundStatus !== 'COMPLETED' && (
                          <button
                            onClick={() => setRefundModalData(ret)}
                            className="px-2 py-1 text-xs font-semibold text-white bg-[#6655C8] hover:bg-[#5842BD] rounded-lg transition-colors shadow-xs"
                          >
                            Process Refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-[#747287]">
          <span>
            Showing {returns.length} of {pagination.totalReturns} return requests
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => fetchReturns(pagination.page - 1)}
              className="p-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => fetchReturns(pagination.page + 1)}
              className="p-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {reviewModalData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-[#DCD6F5] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-[#6655C8]" />
                <h3 className="text-base font-bold text-[#25233A]">
                  Review Return Request ({reviewModalData.returnNumber})
                </h3>
              </div>
              <button
                onClick={() => setReviewModalData(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#25233A] block mb-1">Decision</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewDecision('APPROVED')}
                    className={`py-2 text-xs font-semibold rounded-xl border flex items-center justify-center gap-1.5 transition-colors ${
                      reviewDecision === 'APPROVED'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve Return
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewDecision('REJECTED')}
                    className={`py-2 text-xs font-semibold rounded-xl border flex items-center justify-center gap-1.5 transition-colors ${
                      reviewDecision === 'REJECTED'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject Return
                  </button>
                </div>
              </div>

              {reviewDecision === 'APPROVED' && (
                <div>
                  <label className="text-xs font-semibold text-[#25233A] block mb-1">
                    Eligible Refund Amount (Rs.)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={approvedRefundAmount}
                    onChange={(e) => setApprovedRefundAmount(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#6655C8]"
                    required
                  />
                  <span className="text-[10px] text-[#747287]">
                    Original product total: Rs. {reviewModalData.originalItemAmount}
                  </span>
                </div>
              )}

              {reviewDecision === 'REJECTED' && (
                <div>
                  <label className="text-xs font-semibold text-[#25233A] block mb-1">
                    Rejection Reason <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="State reason according to marketplace return policy..."
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#6655C8]"
                    required
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#25233A] block mb-1">Internal Notes</label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Optional internal staff remarks..."
                  className="w-full text-xs p-2 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#6655C8]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModalData(null)}
                  className="px-4 py-2 text-xs font-medium text-[#747287] hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#6655C8] hover:bg-[#5842BD] rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Confirm Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspection Modal */}
      {inspectionModalData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-[#DCD6F5] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-[#25233A]">
                  Physical Inspection ({inspectionModalData.returnNumber})
                </h3>
              </div>
              <button
                onClick={() => setInspectionModalData(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleInspectionSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#25233A] block mb-1">Product Condition</label>
                <select
                  value={inspectionCondition}
                  onChange={(e) => setInspectionCondition(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 focus:outline-hidden focus:border-emerald-600"
                >
                  {INSPECTION_CONDITIONS.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="restockEligible"
                  checked={restockEligible}
                  onChange={(e) => setRestockEligible(e.target.checked)}
                  className="rounded border-gray-300 text-[#6655C8] focus:ring-[#6655C8]"
                />
                <label htmlFor="restockEligible" className="text-xs font-semibold text-[#25233A]">
                  Eligible for Inventory Restock
                </label>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#25233A] block mb-1">Inspection Findings</label>
                <textarea
                  rows={3}
                  value={inspectionNotes}
                  onChange={(e) => setInspectionNotes(e.target.value)}
                  placeholder="Notes on packaging integrity, tags, seals, functional test results..."
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInspectionModalData(null)}
                  className="px-4 py-2 text-xs font-medium text-[#747287] hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Inspection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Process Refund Modal */}
      {refundModalData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-[#DCD6F5] space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100 text-[#6655C8]">
              <DollarSign className="w-5 h-5" />
              <h3 className="text-base font-bold text-[#25233A]">
                Execute Return Refund ({refundModalData.returnNumber})
              </h3>
            </div>

            <div className="p-3 bg-[#F3F0FF] rounded-xl space-y-1.5 text-xs text-[#25233A]">
              <div className="flex justify-between">
                <span className="text-[#747287]">Customer:</span>
                <span className="font-semibold">{refundModalData.customer?.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#747287]">Seller:</span>
                <span className="font-semibold">{refundModalData.seller?.shopName}</span>
              </div>
              <div className="flex justify-between border-t border-[#DCD6F5] pt-1">
                <span className="text-[#747287]">Refund Amount:</span>
                <span className="font-bold text-[#6655C8] text-sm">
                  Rs. {(refundModalData.approvedRefundAmount || refundModalData.originalItemAmount || 0).toLocaleString()}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#747287]">
              Executing this refund will automatically post append-only entries to the Phase 4.4 Financial Ledger: debiting the seller payable wallet, reversing platform commission, and recording the customer credit.
            </p>

            <form onSubmit={handleExecuteRefund} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#25233A] block mb-1">Refund Rationale</label>
                <input
                  type="text"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#6655C8]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRefundModalData(null)}
                  className="px-4 py-2 text-xs font-medium text-[#747287] hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#6655C8] hover:bg-[#5842BD] rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Confirm & Post Reversal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
