import { useState } from 'react';
import {
  RotateCcw,
  PlusCircle,
  Clock,
  CheckCircle,
  XCircle,
  Package,
  Truck,
  DollarSign,
  Image,
  ChevronRight
} from 'lucide-react';
import { formatLKR, formatDate, formatDateTime, getReturnStatusBadge } from '../utils/formatters.js';
import { customerEligibleOrders } from '../services/api.js';

const RETURN_WORKFLOW_STEPS = [
  { key: 'REQUESTED', label: 'Requested' },
  { key: 'UNDER_REVIEW', label: 'Under Review' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'AWAITING_RETURNED_PRODUCT', label: 'Awaiting Return' },
  { key: 'PRODUCT_RECEIVED', label: 'Product Received' },
  { key: 'INSPECTION_COMPLETED', label: 'Inspected' },
  { key: 'REFUND_PENDING', label: 'Refund Pending' },
  { key: 'REFUNDED', label: 'Refunded' },
  { key: 'RETURN_CLOSED', label: 'Closed' }
];

export default function CustomerDashboard({ returns, onRequestReturn }) {
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(returns[0] || null);

  // Form State
  const [selectedOrderIndex, setSelectedOrderIndex] = useState(0);
  const [selectedItemIndex, setSelectedItemIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [returnReason, setReturnReason] = useState('DEFECTIVE');
  const [customerComments, setCustomerComments] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [images, setImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentOrder = customerEligibleOrders[selectedOrderIndex] || null;
  const currentItem = currentOrder ? currentOrder.items[selectedItemIndex] : null;

  const handleAddPhoto = () => {
    if (photoUrl.trim() && !images.includes(photoUrl.trim())) {
      setImages([...images, photoUrl.trim()]);
      setPhotoUrl('');
    }
  };

  const handleRemovePhoto = (idx) => {
    setImages(images.filter((_, i) => i !== idx));
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    if (!currentOrder || !currentItem) return;

    setIsSubmitting(true);
    try {
      await onRequestReturn({
        orderId: currentOrder.orderId,
        orderNumber: currentOrder.orderNumber,
        sellerId: currentOrder.seller._id,
        storeName: currentOrder.seller.storeName,
        orderItemId: currentItem.orderItemId,
        productName: currentItem.productName,
        sku: currentItem.sku,
        unitPrice: currentItem.unitPrice,
        productImage: currentItem.image,
        quantity,
        returnReason,
        customerComments,
        images
      });

      setShowRequestModal(false);
      // Reset form
      setQuantity(1);
      setReturnReason('DEFECTIVE');
      setCustomerComments('');
      setImages([]);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper to determine step status
  const getStepState = (stepKey, currentStatus) => {
    if (currentStatus === 'REJECTED') {
      if (stepKey === 'REQUESTED' || stepKey === 'UNDER_REVIEW') return 'completed';
      if (stepKey === 'APPROVED') return 'rejected';
      return 'disabled';
    }

    const orderIdx = RETURN_WORKFLOW_STEPS.findIndex((s) => s.key === stepKey);
    const currentIdx = RETURN_WORKFLOW_STEPS.findIndex((s) => s.key === currentStatus);

    if (currentIdx === -1) return 'pending';
    if (orderIdx < currentIdx) return 'completed';
    if (orderIdx === currentIdx) return 'current';
    return 'pending';
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="bg-[#F3F0FF]/80 border border-[#DCD6F5] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#25233A] flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-[#6655C8]" />
            <span>Customer Return Portal</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#747287] mt-1">
            Request returns for eligible delivered items within Sri Lanka’s 14-day buyer protection policy.
          </p>
        </div>

        <button
          onClick={() => setShowRequestModal(true)}
          className="flex items-center space-x-2 bg-[#6655C8] hover:bg-[#5846B7] text-white font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Request New Return</span>
        </button>
      </div>

      {/* Main Grid: Return History + Active Return Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Return History List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Return History ({returns.length})</h2>
            <span className="text-xs text-slate-500">Click to track progress</span>
          </div>

          {returns.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500">
              <Package className="w-12 h-12 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No return requests yet</p>
              <p className="text-xs text-slate-400 mt-1">
                You can request returns for orders delivered within the last 14 days.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {returns.map((r) => {
                const badge = getReturnStatusBadge(r.status);
                const isSelected = selectedReturn?._id === r._id;
                return (
                  <div
                    key={r._id}
                    onClick={() => setSelectedReturn(r)}
                    className={`bg-white border rounded-2xl p-4 transition-all cursor-pointer hover:shadow-xs ${
                      isSelected
                        ? 'border-[#6655C8] ring-2 ring-[#6655C8]/20 shadow-xs'
                        : 'border-[#EAE9F1] hover:border-[#DCD6F5]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-bold text-[#25233A]">{r.returnNumber}</span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-xs text-[#747287] mt-0.5">Order: #{r.order?.orderNumber}</p>
                      </div>

                      <span className="text-xs text-[#747287]">{formatDate(r.createdAt)}</span>
                    </div>

                    <div className="flex items-center space-x-3 mt-3 pt-3 border-t border-[#EAE9F1]">
                      {r.productSnapshot?.productImage ? (
                        <img
                          src={r.productSnapshot.productImage}
                          alt={r.productSnapshot.name}
                          className="w-12 h-12 rounded-xl object-cover border border-[#EAE9F1]"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] flex items-center justify-center text-[#747287]">
                          <Package className="w-6 h-6" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#25233A] truncate">{r.productSnapshot?.name}</p>
                        <div className="flex items-center justify-between text-xs text-[#747287] mt-0.5">
                          <span>Qty: {r.quantity}</span>
                          <span className="font-bold text-[#25233A]">{formatLKR(r.originalItemAmount)}</span>
                        </div>
                      </div>

                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${isSelected ? 'text-[#6655C8] translate-x-1' : 'text-[#747287]'}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Return Detailed Progress Tracker */}
        <div className="lg:col-span-7">
          {selectedReturn ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
                <div>
                  <div className="flex items-center space-x-3">
                    <h3 className="text-xl font-bold text-slate-900">Return Details</h3>
                    <span className="font-mono text-xs px-2 py-1 rounded bg-slate-100 text-slate-700 font-semibold">
                      {selectedReturn.returnNumber}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Order #{selectedReturn.order?.orderNumber} • Placed {formatDate(selectedReturn.createdAt)}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-500">Status:</span>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-bold border ${getReturnStatusBadge(selectedReturn.status).bg} ${getReturnStatusBadge(selectedReturn.status).text} ${getReturnStatusBadge(selectedReturn.status).border}`}
                  >
                    {getReturnStatusBadge(selectedReturn.status).label}
                  </span>
                </div>
              </div>

              {/* 10-Status Visual Progress Stepper */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                  Return Progress Tracker
                </h4>

                <div className="relative pl-6 space-y-6 border-l-2 border-slate-200 ml-3">
                  {RETURN_WORKFLOW_STEPS.map((step, idx) => {
                    const state = getStepState(step.key, selectedReturn.status);

                    let nodeIcon = <Clock className="w-3.5 h-3.5 text-slate-400" />;
                    let nodeClass = 'border-slate-300 bg-white';
                    let textClass = 'text-slate-400 font-medium';

                    if (state === 'completed') {
                      nodeIcon = <CheckCircle className="w-3.5 h-3.5 text-white" />;
                      nodeClass = 'border-emerald-600 bg-emerald-600';
                      textClass = 'text-emerald-700 font-semibold';
                    } else if (state === 'current') {
                      nodeIcon = <Clock className="w-3.5 h-3.5 text-white" />;
                      nodeClass = 'border-[#6655C8] bg-[#6655C8] ring-4 ring-[#6655C8]/20';
                      textClass = 'text-[#6655C8] font-bold';
                    } else if (state === 'rejected') {
                      nodeIcon = <XCircle className="w-3.5 h-3.5 text-white" />;
                      nodeClass = 'border-rose-600 bg-rose-600';
                      textClass = 'text-rose-700 font-bold';
                    }

                    // Matching status log
                    const log = selectedReturn.statusHistory?.find((h) => h.status === step.key);

                    return (
                      <div key={step.key} className="relative">
                        {/* Bullet node */}
                        <div
                          className={`absolute -left-[31px] top-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${nodeClass}`}
                        >
                          {nodeIcon}
                        </div>

                        <div>
                          <div className="flex items-center justify-between">
                            <span className={`text-sm ${textClass}`}>
                              {idx + 1}. {step.label}
                            </span>
                            {log && <span className="text-xs text-slate-400">{formatDateTime(log.changedAt)}</span>}
                          </div>

                          {log && log.note && (
                            <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100">
                              {log.note}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Rejection Alert if Rejected */}
              {selectedReturn.status === 'REJECTED' && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800">
                  <div className="flex items-start space-x-3">
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm">Return Request Rejected</h4>
                      <p className="text-xs text-rose-700 mt-1">
                        Reason: {selectedReturn.rejectionReason || 'Item does not meet return eligibility criteria.'}
                      </p>
                      {selectedReturn.adminNotes && (
                        <p className="text-xs text-rose-600 mt-1">Admin note: {selectedReturn.adminNotes}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Refund Status Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    Refund Evaluation
                  </span>

                  <span
                    className={`text-xs px-2 py-0.5 rounded font-semibold ${
                      selectedReturn.refundStatus === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}
                  >
                    Refund: {selectedReturn.refundStatus || 'NONE'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200/60">
                  <div>
                    <span className="text-xs text-slate-500">Original Item Amount:</span>
                    <p className="text-sm font-semibold text-slate-800">{formatLKR(selectedReturn.originalItemAmount)}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Approved Refund:</span>
                    <p className="text-sm font-bold text-emerald-600">
                      {formatLKR(selectedReturn.approvedRefundAmount || selectedReturn.originalItemAmount)}
                    </p>
                  </div>
                </div>

                {selectedReturn.refund && (
                  <div className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-semibold">Refund Reference:</span> {selectedReturn.refund.gatewayRefundReference || selectedReturn.refund.refundNumber}
                    <br />
                    <span className="font-semibold">Disbursed:</span> {formatDate(selectedReturn.refund.refundDate)}
                  </div>
                )}
              </div>

              {/* Courier Tracking if available */}
              {selectedReturn.trackingNumber && (
                <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-xs text-amber-950 font-medium">
                    <Truck className="w-4 h-4 text-amber-600" />
                    <span>Courier: {selectedReturn.courierName || 'Partner Courier'}</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-amber-800">
                    {selectedReturn.trackingNumber}
                  </span>
                </div>
              )}

              {/* Supporting Photographs Preview */}
              {selectedReturn.images && selectedReturn.images.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <Image className="w-4 h-4" />
                    Uploaded Photographs ({selectedReturn.images.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedReturn.images.map((imgUrl, i) => (
                      <a
                        key={i}
                        href={imgUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative block w-16 h-16 rounded-lg overflow-hidden border border-slate-200"
                      >
                        <img
                          src={imgUrl}
                          alt={`Uploaded evidence ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-400">
              Select a return request to track its status
            </div>
          )}
        </div>
      </div>

      {/* Request New Return Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-amber-500" />
                <span>Submit Return Request</span>
              </h3>
              <button
                onClick={() => setShowRequestModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmitReturn} className="space-y-4">
              {/* Order Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  1. Select Eligible Delivered Order
                </label>
                <select
                  value={selectedOrderIndex}
                  onChange={(e) => {
                    setSelectedOrderIndex(Number(e.target.value));
                    setSelectedItemIndex(0);
                    setQuantity(1);
                  }}
                  className="w-full text-sm border border-slate-300 rounded-xl p-2.5 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                >
                  {customerEligibleOrders.map((ord, idx) => (
                    <option key={ord.orderId} value={idx}>
                      #{ord.orderNumber} - {ord.seller.storeName} (Delivered {formatDate(ord.deliveredAt)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Item Details */}
              {currentItem && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center space-x-3">
                  <img
                    src={currentItem.image}
                    alt={currentItem.productName}
                    className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{currentItem.productName}</p>
                    <p className="text-xs text-slate-500">
                      Purchased: {currentItem.purchasedQuantity} | Price: {formatLKR(currentItem.unitPrice)}
                    </p>
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  2. Quantity to Return
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="number"
                    min="1"
                    max={currentItem?.returnableQuantity || 1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-24 text-sm border border-slate-300 rounded-xl p-2.5 text-center font-bold"
                  />
                  <span className="text-xs text-slate-500">
                    Max eligible: {currentItem?.returnableQuantity || 1} item(s)
                  </span>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  3. Reason for Return
                </label>
                <select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full text-sm border border-[#EAE9F1] rounded-xl p-2.5 focus:ring-2 focus:ring-[#6655C8] focus:outline-none font-medium text-[#25233A]"
                >
                  <option value="DEFECTIVE">Defective / Not functioning properly</option>
                  <option value="DAMAGED_IN_TRANSIT">Damaged during shipping / delivery</option>
                  <option value="WRONG_ITEM">Wrong item sent by seller</option>
                  <option value="NOT_AS_DESCRIBED">Item significantly not as described</option>
                  <option value="SIZE_FIT_ISSUE">Size or fitting issue</option>
                  <option value="CHANGED_MIND">Customer changed mind</option>
                  <option value="OTHER">Other Reason</option>
                </select>
              </div>

              {/* Customer Comments */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  4. Additional Comments
                </label>
                <textarea
                  rows="3"
                  value={customerComments}
                  onChange={(e) => setCustomerComments(e.target.value)}
                  placeholder="Please describe the issue or damage in detail..."
                  className="w-full text-sm border border-[#EAE9F1] rounded-xl p-2.5 focus:ring-2 focus:ring-[#6655C8] focus:outline-none text-[#25233A]"
                  required
                />
              </div>

              {/* Photo Upload URLs */}
              <div>
                <label className="block text-xs font-bold text-[#25233A] uppercase tracking-wider mb-1">
                  5. Upload Supporting Photographs (URLs)
                </label>
                <div className="flex space-x-2">
                  <input
                    type="url"
                    placeholder="https://example.com/photo.jpg"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    className="flex-1 text-sm border border-[#EAE9F1] rounded-xl p-2 focus:ring-2 focus:ring-[#6655C8] focus:outline-none text-[#25233A]"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhoto}
                    className="px-3.5 py-2 bg-[#F3F0FF] text-[#6655C8] hover:bg-[#DCD6F5]/70 border border-[#DCD6F5] rounded-xl text-xs font-semibold"
                  >
                    Add Photo
                  </button>
                </div>

                {images.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {images.map((url, i) => (
                      <div key={i} className="relative group w-14 h-14 rounded-lg overflow-hidden border border-[#EAE9F1]">
                        <img src={url} alt="upload" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(i)}
                          className="absolute inset-0 bg-rose-950/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-[#EAE9F1]">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#747287] hover:bg-[#F8F8FC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-[#6655C8] hover:bg-[#5846B7] text-white shadow-xs transition-colors"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
