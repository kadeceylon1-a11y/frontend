import { useState } from 'react';
import {
  RotateCcw,
  Search,
  Filter,
  Eye,
  Package,
  Image
} from 'lucide-react';
import { formatLKR, formatDate, formatDateTime, getReturnStatusBadge } from '../utils/formatters.js';

export default function AdminReturnManagement({
  returns,
  onReviewReturn,
  onUpdateStatus,
  onRecordInspection,
  onExecuteRefund,
  _onCloseReturn
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [actionTab, setActionTab] = useState('DETAILS'); // 'DETAILS' | 'REVIEW' | 'STATUS' | 'INSPECT' | 'REFUND'

  // Form states for modals/actions
  const [reviewAction, setReviewAction] = useState('APPROVE');
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  // Status transition state
  const [targetStatus, setTargetStatus] = useState('AWAITING_RETURNED_PRODUCT');
  const [statusNote, setStatusNote] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [courierName, setCourierName] = useState('');

  // Inspection state
  const [condition, setCondition] = useState('INTACT');
  const [restockEligible, setRestockEligible] = useState(false);
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [approvedRefundAmount, setApprovedRefundAmount] = useState(0);

  // Refund execution state
  const [isManualRefund, setIsManualRefund] = useState(false);
  const [refundMethod, setRefundMethod] = useState('GATEWAY');
  const [gatewayRef, setGatewayRef] = useState('');
  const [refundNotes, setRefundNotes] = useState('');

  // Filter returns
  const filteredReturns = returns.filter((r) => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchNumber = r.returnNumber.toLowerCase().includes(term);
      const matchOrder = r.order?.orderNumber?.toLowerCase().includes(term);
      const matchCustomer = `${r.customer?.firstName} ${r.customer?.lastName}`.toLowerCase().includes(term);
      const matchSeller = r.seller?.storeName?.toLowerCase().includes(term);
      return matchNumber || matchOrder || matchCustomer || matchSeller;
    }
    return true;
  });

  // Open details modal
  const handleOpenDetails = (ret) => {
    setSelectedReturn(ret);
    setActionTab('DETAILS');
    setApprovedRefundAmount(ret.approvedRefundAmount || ret.originalItemAmount);
  };

  // Submit Review
  const handleSubmitReview = async () => {
    if (!selectedReturn) return;
    try {
      await onReviewReturn(selectedReturn._id, reviewAction, adminNotes, rejectionReason);
      setSelectedReturn(null);
      setAdminNotes('');
      setRejectionReason('');
    } catch (err) {
      alert(err.message);
    }
  };

  // Submit Status Change
  const handleSubmitStatus = async () => {
    if (!selectedReturn) return;
    try {
      await onUpdateStatus(selectedReturn._id, targetStatus, statusNote, trackingNumber, courierName);
      setSelectedReturn(null);
      setStatusNote('');
      setTrackingNumber('');
      setCourierName('');
    } catch (err) {
      alert(err.message);
    }
  };

  // Submit Inspection
  const handleSubmitInspection = async () => {
    if (!selectedReturn) return;
    try {
      await onRecordInspection(selectedReturn._id, {
        condition,
        restockEligible,
        notes: inspectionNotes,
        approvedRefundAmount: Number(approvedRefundAmount)
      });
      setSelectedReturn(null);
      setInspectionNotes('');
    } catch (err) {
      alert(err.message);
    }
  };

  // Submit Refund Execution
  const handleSubmitRefund = async () => {
    if (!selectedReturn) return;
    try {
      await onExecuteRefund(selectedReturn._id, {
        isManual: isManualRefund,
        refundMethod,
        gatewayRefundReference: gatewayRef,
        notes: refundNotes
      });
      setSelectedReturn(null);
      setGatewayRef('');
      setRefundNotes('');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-[#25233A] flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-[#6655C8]" />
            <span>Return Order Management</span>
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Super Admin portal to review, inspect, authorize status transitions, and execute separate buyer refunds.
          </p>
        </div>

        {/* Counter Summary Badges */}
        <div className="flex items-center space-x-2">
          <div className="bg-white border border-[#EAE9F1] px-3.5 py-1.5 rounded-xl text-center shadow-xs">
            <span className="text-xs text-[#747287] font-medium block">Total Claims</span>
            <span className="text-lg font-bold text-[#25233A]">{returns.length}</span>
          </div>
          <div className="bg-[#F3F0FF] border border-[#DCD6F5] px-3.5 py-1.5 rounded-xl text-center shadow-xs">
            <span className="text-xs text-[#6655C8] font-medium block">Refund Pending</span>
            <span className="text-lg font-bold text-[#6655C8]">
              {returns.filter((r) => r.status === 'REFUND_PENDING' || r.status === 'INSPECTION_COMPLETED').length}
            </span>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-xl text-center shadow-xs">
            <span className="text-xs text-[#15803D] font-medium block">Refunded</span>
            <span className="text-lg font-bold text-[#15803D]">
              {returns.filter((r) => r.status === 'REFUNDED').length}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#EAE9F1] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#747287] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Return #, Order #, Customer, or Seller..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-[#EAE9F1] rounded-xl text-xs text-[#25233A] focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-4 h-4 text-[#747287] shrink-0" />
          {[
            { key: 'ALL', label: 'All Statuses' },
            { key: 'REQUESTED', label: 'Requested' },
            { key: 'APPROVED', label: 'Approved' },
            { key: 'PRODUCT_RECEIVED', label: 'Received' },
            { key: 'INSPECTION_COMPLETED', label: 'Inspected' },
            { key: 'REFUND_PENDING', label: 'Refund Pending' },
            { key: 'REFUNDED', label: 'Refunded' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === tab.key
                  ? 'bg-[#6655C8] text-white shadow-xs'
                  : 'bg-[#F8F8FC] border border-[#EAE9F1] text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Returns Table */}
      <div className="bg-white border border-[#EAE9F1] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#747287]">
            <thead className="bg-[#F8F8FC] border-b border-[#EAE9F1] text-[11px] font-bold uppercase tracking-wider text-[#25233A]">
              <tr>
                <th className="py-3.5 px-4">Return #</th>
                <th className="py-3.5 px-4">Order / Date</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Seller Store</th>
                <th className="py-3.5 px-4">Product & Qty</th>
                <th className="py-3.5 px-4">Claim Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE9F1] text-[#25233A]">
              {filteredReturns.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-[#747287]">
                    <Package className="w-10 h-10 mx-auto text-[#747287] mb-2" />
                    No return requests matching your filter.
                  </td>
                </tr>
              ) : (
                filteredReturns.map((ret) => {
                  const badge = getReturnStatusBadge(ret.status);
                  return (
                    <tr key={ret._id} className="hover:bg-[#F8F8FC]/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-xs text-[#25233A]">
                        {ret.returnNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-[#25233A] block">#{ret.order?.orderNumber}</span>
                        <span className="text-[11px] text-[#747287]">{formatDate(ret.createdAt)}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-[#25233A] block">
                          {ret.customer?.firstName} {ret.customer?.lastName}
                        </span>
                        <span className="text-[11px] text-[#747287]">{ret.customer?.phone || ret.customer?.email}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-[#6655C8] block">{ret.seller?.storeName}</span>
                        <span className="text-[11px] text-[#747287]">{ret.seller?.businessEmail}</span>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-medium text-[#25233A] truncate">{ret.productSnapshot?.name}</p>
                        <p className="text-[11px] text-[#747287]">
                          Qty: <span className="font-bold text-[#25233A]">{ret.quantity}</span> | Reason: {ret.returnReason}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#25233A]">
                        {formatLKR(ret.approvedRefundAmount || ret.originalItemAmount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenDetails(ret)}
                          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#6655C8] hover:bg-[#5846B7] text-white shadow-xs transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Manage</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comprehensive Return Detail & Action Modal */}
      {selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 space-y-4 p-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-bold text-slate-900">Return Claim Management</h3>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-800">
                    {selectedReturn.returnNumber}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Order #{selectedReturn.order?.orderNumber} • Customer: {selectedReturn.customer?.firstName} {selectedReturn.customer?.lastName}
                </p>
              </div>

              <button
                onClick={() => setSelectedReturn(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            {/* Sub-action Navigation Tabs */}
            <div className="flex border-b border-slate-200 space-x-2 text-xs font-bold">
              {[
                { key: 'DETAILS', label: '1. Overview & Photos' },
                { key: 'REVIEW', label: '2. Review (Approve/Reject)' },
                { key: 'STATUS', label: '3. Update Status' },
                { key: 'INSPECT', label: '4. Record Inspection' },
                { key: 'REFUND', label: '5. Execute Refund' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActionTab(tab.key)}
                  className={`py-2 px-3 border-b-2 transition-colors ${
                    actionTab === tab.key
                      ? 'border-[#6655C8] text-[#6655C8]'
                      : 'border-transparent text-[#747287] hover:text-[#25233A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: OVERVIEW & PHOTOS */}
            {actionTab === 'DETAILS' && (
              <div className="space-y-4">
                {/* Item Details */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Product</span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedReturn.productSnapshot?.name}</p>
                    <p className="text-xs text-slate-500">
                      SKU: {selectedReturn.productSnapshot?.sku} • Unit Price: {formatLKR(selectedReturn.productSnapshot?.unitPrice)}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Return Reason</span>
                    <p className="text-sm font-semibold text-rose-700 mt-0.5">{selectedReturn.returnReason}</p>
                    <p className="text-xs text-slate-600 mt-1 italic">
                      "{selectedReturn.customerComments || 'No comment provided'}"
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Seller Store</span>
                    <p className="text-sm font-semibold text-slate-800">{selectedReturn.seller?.storeName}</p>
                    <p className="text-xs text-slate-400">{selectedReturn.seller?.businessEmail}</p>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Claim Amounts</span>
                    <p className="text-xs text-slate-600">
                      Original: <span className="font-bold text-slate-900">{formatLKR(selectedReturn.originalItemAmount)}</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Approved: <span className="font-bold text-emerald-600">{formatLKR(selectedReturn.approvedRefundAmount)}</span>
                    </p>
                  </div>
                </div>

                {/* Uploaded Photographs */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                    <Image className="w-4 h-4" />
                    Customer Uploaded Supporting Photographs
                  </h4>

                  {selectedReturn.images && selectedReturn.images.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {selectedReturn.images.map((url, i) => (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="group relative block aspect-square rounded-xl overflow-hidden border border-slate-200"
                        >
                          <img
                            src={url}
                            alt="Return evidence"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity">
                            View Full Photo
                          </div>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-400 border border-slate-200">
                      No photograph attachments uploaded for this claim.
                    </div>
                  )}
                </div>

                {/* Status Timeline History */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Audit Trail</h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                    {selectedReturn.statusHistory?.map((h, i) => (
                      <div key={i} className="flex items-start justify-between pb-1.5 border-b border-slate-200/60 last:border-0 last:pb-0">
                        <div>
                          <span className="font-bold text-slate-800">{h.status}:</span>{' '}
                          <span className="text-slate-600">{h.note}</span>
                        </div>
                        <span className="text-slate-400 shrink-0 ml-2">{formatDateTime(h.changedAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: REVIEW (APPROVE / REJECT) */}
            {actionTab === 'REVIEW' && (
              <div className="space-y-4">
                <div className="p-3 bg-[#F3F0FF] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A]">
                  Review the customer&apos;s return request. If approved, the customer will receive authorization to send the item back to the inspection hub. If rejected, a clear rejection reason is mandatory.
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase">Review Action</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center space-x-2 text-sm font-semibold text-emerald-700 cursor-pointer">
                      <input
                        type="radio"
                        name="reviewAction"
                        value="APPROVE"
                        checked={reviewAction === 'APPROVE'}
                        onChange={(e) => setReviewAction(e.target.value)}
                        className="text-[#6655C8] focus:ring-[#6655C8]"
                      />
                      <span>Approve Return Request</span>
                    </label>

                    <label className="flex items-center space-x-2 text-sm font-semibold text-rose-700 cursor-pointer">
                      <input
                        type="radio"
                        name="reviewAction"
                        value="REJECT"
                        checked={reviewAction === 'REJECT'}
                        onChange={(e) => setReviewAction(e.target.value)}
                        className="text-[#6655C8] focus:ring-[#6655C8]"
                      />
                      <span>Reject Return Request</span>
                    </label>
                  </div>
                </div>

                {reviewAction === 'REJECT' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Mandatory Rejection Reason
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Return window expired / Damage caused by customer misuse"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="w-full text-sm border border-[#EAE9F1] rounded-xl p-2.5 focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8]"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Internal Admin Notes</label>
                  <textarea
                    rows="2"
                    placeholder="Optional internal administrative notes..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="w-full text-sm border border-[#EAE9F1] rounded-xl p-2.5 focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSubmitReview}
                  className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#6655C8] hover:bg-[#5846B7] text-white shadow-sm"
                >
                  Save Review Decision
                </button>
              </div>
            )}

            {/* TAB 3: UPDATE STATUS (Awaiting Product / Product Received) */}
            {actionTab === 'STATUS' && (
              <div className="space-y-4">
                <div className="p-3 bg-[#F3F0FF] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A]">
                  Update the logistical status of the return according to the validated 10-status workflow.
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#25233A] uppercase mb-1">Next Status</label>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="w-full text-sm border border-[#DCD6F5] rounded-xl p-2.5 font-semibold text-[#25233A] focus:outline-none focus:border-[#6655C8]"
                  >
                    <option value="AWAITING_RETURNED_PRODUCT">AWAITING_RETURNED_PRODUCT (Waiting for shipment)</option>
                    <option value="PRODUCT_RECEIVED">PRODUCT_RECEIVED (Delivered to Hub)</option>
                    <option value="RETURN_CLOSED">RETURN_CLOSED (Finalize and Close)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#25233A] uppercase mb-1">Courier Partner</label>
                    <input
                      type="text"
                      placeholder="e.g. Certis Lanka / Prompt Xpress"
                      value={courierName}
                      onChange={(e) => setCourierName(e.target.value)}
                      className="w-full text-sm border border-[#DCD6F5] rounded-xl p-2 focus:outline-none focus:border-[#6655C8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#25233A] uppercase mb-1">Tracking Number</label>
                    <input
                      type="text"
                      placeholder="e.g. TRK-992211"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="w-full text-sm border border-[#DCD6F5] rounded-xl p-2 focus:outline-none focus:border-[#6655C8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#25233A] uppercase mb-1">Status Transition Note</label>
                  <input
                    type="text"
                    placeholder="Log note for audit trail..."
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    className="w-full text-sm border border-[#DCD6F5] rounded-xl p-2.5 focus:outline-none focus:border-[#6655C8]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSubmitStatus}
                  className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#6655C8] hover:bg-[#5846B7] text-white shadow-sm"
                >
                  Update Return Status
                </button>
              </div>
            )}

            {/* TAB 4: RECORD INSPECTION */}
            {actionTab === 'INSPECT' && (
              <div className="space-y-4">
                <div className="p-3 bg-[#F3F0FF] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A]">
                  Record physical product inspection at the warehouse hub. Determine item condition, restock eligibility, and the approved refund amount.
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Inspected Condition</label>
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      className="w-full text-sm border border-slate-300 rounded-xl p-2.5 font-semibold"
                    >
                      <option value="INTACT">INTACT (Brand new, unopened)</option>
                      <option value="DEFECTIVE_MANUFACTURING">DEFECTIVE (Factory fault confirmed)</option>
                      <option value="DAMAGED_BY_COURIER">DAMAGED BY COURIER (Transit damage)</option>
                      <option value="DAMAGED_BY_CUSTOMER">DAMAGED BY CUSTOMER (Misuse)</option>
                      <option value="USED">USED (Opened / packaging broken)</option>
                      <option value="WRONG_ITEM_RETURNED">WRONG ITEM RETURNED</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Approved Refund Amount (Cents)
                    </label>
                    <input
                      type="number"
                      value={approvedRefundAmount}
                      onChange={(e) => setApprovedRefundAmount(Number(e.target.value))}
                      className="w-full text-sm border border-slate-300 rounded-xl p-2.5 font-bold text-emerald-600"
                    />
                    <span className="text-xs text-slate-500 mt-1 block">
                      Value in LKR: <span className="font-bold">{formatLKR(approvedRefundAmount)}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <input
                    type="checkbox"
                    id="restockToggle"
                    checked={restockEligible}
                    onChange={(e) => setRestockEligible(e.target.checked)}
                    className="w-4 h-4 text-[#6655C8] focus:ring-[#6655C8] rounded"
                  />
                  <label htmlFor="restockToggle" className="text-xs font-bold text-slate-800 cursor-pointer">
                    Eligible for Restock (Automatically restore product inventory stock and generate InventoryMovement)
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Technical Inspection Notes</label>
                  <textarea
                    rows="2"
                    placeholder="Describe inspection findings in detail..."
                    value={inspectionNotes}
                    onChange={(e) => setInspectionNotes(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-xl p-2.5"
                    required
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSubmitInspection}
                  className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#6655C8] hover:bg-[#5846B7] text-white shadow-sm"
                >
                  Record Inspection & Complete Evaluation
                </button>
              </div>
            )}

            {/* TAB 5: EXECUTE REFUND */}
            {actionTab === 'REFUND' && (
              <div className="space-y-4">
                <div className="p-3 bg-[#F3F0FF] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A]">
                  <span className="font-bold text-[#6655C8]">CRITICAL SEPARATION RULE:</span> Approval of a return does NOT execute the refund. Execute the refund below once verified through your payment provider or recorded manual bank transfer.
                </div>

                <div className="bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#747287] block">Total Approved Refund to Customer:</span>
                    <span className="text-xl font-extrabold text-[#15803D]">
                      {formatLKR(selectedReturn.approvedRefundAmount || selectedReturn.originalItemAmount)}
                    </span>
                  </div>

                  <span className="text-xs px-2.5 py-1 bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] font-bold rounded-lg">
                    Refund Status: {selectedReturn.refundStatus || 'PENDING'}
                  </span>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase">Disbursement Channel</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center space-x-2 text-sm font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="radio"
                        name="refundMode"
                        checked={!isManualRefund}
                        onChange={() => {
                          setIsManualRefund(false);
                          setRefundMethod('GATEWAY');
                        }}
                      />
                      <span>Payment Gateway (IPG API Automated Refund)</span>
                    </label>

                    <label className="flex items-center space-x-2 text-sm font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="radio"
                        name="refundMode"
                        checked={isManualRefund}
                        onChange={() => {
                          setIsManualRefund(true);
                          setRefundMethod('MANUAL_BANK_TRANSFER');
                        }}
                      />
                      <span>Manual Bank Transfer / Direct Remittance</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {isManualRefund ? 'Bank Transfer Slip / Transaction Reference' : 'Gateway Refund Reference'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. BOC-TX-991188 / IPG-REF-8844"
                    value={gatewayRef}
                    onChange={(e) => setGatewayRef(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-xl p-2.5 font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Disbursement Audit Note</label>
                  <input
                    type="text"
                    placeholder="e.g. Customer bank account credited"
                    value={refundNotes}
                    onChange={(e) => setRefundNotes(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-xl p-2.5"
                  />
                </div>

                <button
                  type="button"
                  disabled={selectedReturn.status === 'REFUNDED'}
                  onClick={handleSubmitRefund}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all ${
                    selectedReturn.status === 'REFUNDED'
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {selectedReturn.status === 'REFUNDED'
                    ? 'Refund Already Completed'
                    : 'Disburse Refund & Record Financial Adjustment'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
