import { useState, useEffect } from 'react';
import {
  X,
  Package,
  Store,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Ban,
  ArrowRight,
  ExternalLink,
  MapPin,
  User,
  Phone,
  Mail,
  DollarSign
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR, formatDateTime } from '../../utils/formatters.js';

export default function AdminOrderDetailsModal({ orderId, onClose, onOrderUpdated, onShowToast }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Status update form states
  const [orderStatus, setOrderStatus] = useState('');
  const [orderReason, setOrderReason] = useState('');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  // Suborder editing states
  const [activeSubOrder, setActiveSubOrder] = useState(null);
  const [subStatus, setSubStatus] = useState('');
  const [subCourier, setSubCourier] = useState('');
  const [subTracking, setSubTracking] = useState('');
  const [subReason, setSubReason] = useState('');

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await adminService.getOrderDetails(orderId);
      setData(res);
      if (res?.order) {
        setOrderStatus(res.order.status);
      }
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to load order details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchDetails();
    }
  }, [orderId]);

  const handleUpdateOrderStatus = async (e) => {
    e.preventDefault();
    if (!orderReason || orderReason.trim().length < 5) {
      onShowToast?.('A mandatory reason (at least 5 characters) is required', 'error');
      return;
    }
    try {
      setActionLoading(true);
      await adminService.updateOrderStatus(orderId, {
        status: orderStatus,
        reason: orderReason.trim()
      });
      onShowToast?.(`Order status successfully updated to ${orderStatus}`);
      setOrderReason('');
      fetchDetails();
      onOrderUpdated?.();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to update order status', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelOrder = async (e) => {
    e.preventDefault();
    if (!cancelReason || cancelReason.trim().length < 5) {
      onShowToast?.('A cancellation reason (at least 5 characters) is required', 'error');
      return;
    }
    try {
      setActionLoading(true);
      await adminService.cancelOrder(orderId, {
        reason: cancelReason.trim()
      });
      onShowToast?.('Order cancelled and inventory restocked successfully');
      setShowCancelConfirm(false);
      setCancelReason('');
      fetchDetails();
      onOrderUpdated?.();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to cancel order', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateSubOrder = async (e) => {
    e.preventDefault();
    if (!subReason || subReason.trim().length < 5) {
      onShowToast?.('A reason (at least 5 characters) is required', 'error');
      return;
    }
    try {
      setActionLoading(true);
      await adminService.updateSubOrderStatus(orderId, activeSubOrder._id, {
        status: subStatus,
        courierName: subCourier,
        trackingNumber: subTracking,
        reason: subReason.trim()
      });
      onShowToast?.(`Suborder status updated to ${subStatus}`);
      setActiveSubOrder(null);
      setSubReason('');
      fetchDetails();
      onOrderUpdated?.();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to update suborder', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (!orderId) return null;

  const order = data?.order;
  const shipments = data?.shipments || [];
  const financialSummary = data?.financialSummary;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'SHIPPED':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'PROCESSING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'CONFIRMED':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'CANCELLED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'RETURNED':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      default:
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#25233A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto border border-[#DCD6F5] shadow-2xl flex flex-col my-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-[#DCD6F5] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-bold text-[#25233A]">
                  Order #{order?.orderNumber || '...'}
                </h2>
                {order && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadge(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                )}
                {order && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      order.paymentStatus === 'SUCCESS'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    Payment: {order.paymentStatus}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#747287]">
                Placed on {formatDateTime(order?.createdAt)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#747287] hover:bg-[#F3F0FF] hover:text-[#25233A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 flex-1">
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#6655C8] border-t-transparent" />
              <p className="text-xs text-[#747287]">Loading order packages and financial breakdown...</p>
            </div>
          ) : !order ? (
            <div className="py-12 text-center text-sm text-[#747287]">
              Order record could not be loaded.
            </div>
          ) : (
            <>
              {/* Customer and Shipping Information Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#FAF9FD] border border-[#DCD6F5] rounded-2xl p-4 space-y-2">
                  <div className="flex items-center space-x-2 text-xs font-bold text-[#6655C8]">
                    <User className="w-4 h-4" />
                    <span>Customer Details</span>
                  </div>
                  <div className="text-xs space-y-1 text-[#25233A]">
                    <p className="font-semibold">{order.customerSnapshot?.name || order.customer?.name}</p>
                    <p className="flex items-center space-x-1.5 text-[#747287]">
                      <Mail className="w-3.5 h-3.5" />
                      <span>{order.customerSnapshot?.email || order.customer?.email}</span>
                    </p>
                    <p className="flex items-center space-x-1.5 text-[#747287]">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{order.customerSnapshot?.phone || order.customer?.phone || 'No phone'}</span>
                    </p>
                  </div>
                </div>

                <div className="bg-[#FAF9FD] border border-[#DCD6F5] rounded-2xl p-4 space-y-2">
                  <div className="flex items-center space-x-2 text-xs font-bold text-[#6655C8]">
                    <MapPin className="w-4 h-4" />
                    <span>Delivery Address</span>
                  </div>
                  <div className="text-xs space-y-1 text-[#25233A]">
                    <p className="font-semibold">{order.shippingAddress?.fullName}</p>
                    <p className="text-[#747287]">{order.shippingAddress?.street}</p>
                    <p className="text-[#747287]">
                      {order.shippingAddress?.city}, {order.shippingAddress?.district} ({order.shippingAddress?.province} Province)
                    </p>
                    <p className="text-[#747287]">Postal Code: {order.shippingAddress?.postalCode || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Multi-Seller Isolated Packages */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Store className="w-4 h-4 text-[#6655C8]" />
                    <h3 className="text-sm font-bold text-[#25233A]">
                      Independent Seller Packages ({order.sellerOrders?.length || 0})
                    </h3>
                  </div>
                  <span className="text-[11px] text-[#747287]">
                    Strict Independent Seller Shipping • No Central Fulfillment
                  </span>
                </div>

                <div className="space-y-4">
                  {order.sellerOrders?.map((sub, idx) => (
                    <div
                      key={sub._id || idx}
                      className="border border-[#DCD6F5] rounded-2xl p-4 bg-white shadow-xs space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3F0FF] pb-3">
                        <div className="flex items-center space-x-2">
                          <span className="w-6 h-6 rounded-full bg-[#F3F0FF] text-[#6655C8] font-bold text-xs flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <div>
                            <span className="font-bold text-xs text-[#25233A]">
                              {sub.storeName || sub.seller?.storeName || 'Independent Merchant'}
                            </span>
                            <span className="text-[11px] text-[#747287] ml-2">
                              Package Ref #{sub._id?.slice(-6).toUpperCase()}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                              sub.status
                            )}`}
                          >
                            {sub.status}
                          </span>
                          {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSubOrder(sub);
                                setSubStatus(sub.status);
                                setSubCourier(sub.courierName || '');
                                setSubTracking(sub.trackingNumber || '');
                              }}
                              className="px-2.5 py-1 text-[11px] font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#EBE5FF] rounded-lg border border-[#DCD6F5] transition-colors"
                            >
                              Manage Suborder
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Items in this suborder */}
                      <div className="divide-y divide-[#F3F0FF]">
                        {sub.items?.map((item, itemIdx) => (
                          <div key={item._id || itemIdx} className="py-2 flex items-center justify-between text-xs">
                            <div className="flex items-center space-x-3">
                              {item.productImage ? (
                                <img
                                  src={item.productImage}
                                  alt={item.productName}
                                  className="w-10 h-10 rounded-lg object-cover border border-[#DCD6F5]"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-[#F3F0FF] flex items-center justify-center text-[#6655C8] border border-[#DCD6F5]">
                                  <Package className="w-5 h-5" />
                                </div>
                              )}
                              <div>
                                <p className="font-semibold text-[#25233A]">{item.productName}</p>
                                <p className="text-[11px] text-[#747287]">
                                  SKU: {item.sku} • Qty: {item.quantity} × {formatLKR(item.unitPrice)}
                                </p>
                              </div>
                            </div>
                            <span className="font-bold text-[#25233A]">
                              {formatLKR(item.itemTotal || item.quantity * item.unitPrice)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Suborder Logistics & Financials Footer */}
                      <div className="bg-[#FAF9FD] rounded-xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] border border-[#F3F0FF]">
                        <div>
                          <span className="text-[#747287] block">Courier Partner:</span>
                          <span className="font-semibold text-[#25233A]">
                            {sub.courierName || 'Unassigned'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#747287] block">Tracking Number:</span>
                          <span className="font-semibold text-[#25233A]">
                            {sub.trackingNumber || 'Pending Dispatch'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#747287] block">Shipping Fee (100% to Seller):</span>
                          <span className="font-bold text-emerald-700">
                            {formatLKR(sub.shippingCharge || 0)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#747287] block">Seller Payable:</span>
                          <span className="font-bold text-[#6655C8]">
                            {formatLKR(sub.sellerEarnings || (sub.subtotal - (sub.commissionAmount || 0) + (sub.shippingCharge || 0)))}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suborder Management Modal Sub-Drawer */}
              {activeSubOrder && (
                <div className="border-2 border-[#6655C8] rounded-2xl p-4 bg-[#FAF9FD] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#25233A]">
                      Update Package #{activeSubOrder._id?.slice(-6).toUpperCase()} ({activeSubOrder.storeName})
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveSubOrder(null)}
                      className="text-[#747287] hover:text-[#25233A]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <form onSubmit={handleUpdateSubOrder} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                          New Status
                        </label>
                        <select
                          value={subStatus}
                          onChange={(e) => setSubStatus(e.target.value)}
                          className="w-full text-xs px-2.5 py-1.5 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                          Courier Partner
                        </label>
                        <input
                          type="text"
                          value={subCourier}
                          onChange={(e) => setSubCourier(e.target.value)}
                          placeholder="e.g. Domex Courier"
                          className="w-full text-xs px-2.5 py-1.5 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                          Tracking Number
                        </label>
                        <input
                          type="text"
                          value={subTracking}
                          onChange={(e) => setSubTracking(e.target.value)}
                          placeholder="e.g. DMX-20261124-001"
                          className="w-full text-xs px-2.5 py-1.5 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                        Mandatory Reason (Audit Log)
                      </label>
                      <input
                        type="text"
                        value={subReason}
                        onChange={(e) => setSubReason(e.target.value)}
                        placeholder="Reason for suborder modification (min 5 characters)"
                        className="w-full text-xs px-2.5 py-1.5 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                        required
                        minLength={5}
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <button
                        type="button"
                        onClick={() => setActiveSubOrder(null)}
                        className="px-3 py-1 text-xs text-[#747287] hover:bg-white rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="px-4 py-1 text-xs font-semibold bg-[#6655C8] text-white rounded-lg hover:bg-[#5645B2] transition-colors disabled:opacity-50"
                      >
                        {actionLoading ? 'Updating...' : 'Save Suborder'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Linked Shipments & Consignments */}
              {shipments.length > 0 && (
                <div className="border border-[#DCD6F5] rounded-2xl p-4 bg-white shadow-xs space-y-3">
                  <div className="flex items-center space-x-2">
                    <Truck className="w-4 h-4 text-[#6655C8]" />
                    <h3 className="text-sm font-bold text-[#25233A]">
                      Carrier Consignments & Tracking ({shipments.length})
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {shipments.map((s) => (
                      <div key={s._id} className="p-3 bg-[#FAF9FD] border border-[#F3F0FF] rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-[#25233A]">{s.shipmentNumber}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(s.status)}`}>
                            {s.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#747287]">
                          Carrier: <strong className="text-[#25233A]">{s.courierName}</strong> • Tracking: <span className="font-mono text-[#6655C8]">{s.trackingNumber}</span>
                        </p>
                        <p className="text-[10px] text-[#747287]">
                          Store: {s.seller?.storeName || 'Merchant'} • Delivery Fee: {formatLKR(s.shippingFee || 0)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Financial Reconciliation Audit Card */}
              {financialSummary && (
                <div className="border border-[#DCD6F5] rounded-2xl p-4 bg-white shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-4 h-4 text-[#6655C8]" />
                      <h3 className="text-sm font-bold text-[#25233A]">
                        Financial Settlement & Reconciliation Audit
                      </h3>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center space-x-1 ${
                        financialSummary.isBalanced
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>
                        {financialSummary.isBalanced ? 'Reconciliation Balanced (Diff LKR 0)' : 'Unbalanced Discrepancy'}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#FAF9FD] border border-[#F3F0FF]">
                      <span className="text-[11px] text-[#747287] block">Products Subtotal:</span>
                      <span className="font-bold text-[#25233A]">
                        {formatLKR(financialSummary.subtotalProducts)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FAF9FD] border border-[#F3F0FF]">
                      <span className="text-[11px] text-[#747287] block">Shipping Charges:</span>
                      <span className="font-bold text-emerald-700">
                        {formatLKR(financialSummary.shippingTotal)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FAF9FD] border border-[#F3F0FF]">
                      <span className="text-[11px] text-[#747287] block">Platform Commission:</span>
                      <span className="font-bold text-[#6655C8]">
                        {formatLKR(financialSummary.platformCommissionTotal)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FAF9FD] border border-[#F3F0FF]">
                      <span className="text-[11px] text-[#747287] block">Seller Disbursements:</span>
                      <span className="font-bold text-[#6655C8]">
                        {formatLKR(financialSummary.sellerPayableTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] text-[11px] flex flex-wrap items-center justify-between gap-2 text-[#25233A]">
                    <span>
                      <strong>Courier Rule Guarantee:</strong> 0% platform commission on courier charges. 100% of collected shipping ({formatLKR(financialSummary.shippingTotal)}) is directly allocated to sellers for carrier reimbursement.
                    </span>
                    <span className="font-bold text-sm text-[#6655C8]">
                      Grand Total: {formatLKR(financialSummary.grandTotal)}
                    </span>
                  </div>
                </div>
              )}

              {/* Administrative Actions & Cancellation */}
              {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                <div className="border border-[#DCD6F5] rounded-2xl p-4 bg-[#FAF9FD] space-y-4">
                  <h4 className="text-xs font-bold text-[#25233A] uppercase tracking-wider">
                    Administrative Lifecycle Override
                  </h4>

                  <form onSubmit={handleUpdateOrderStatus} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                        Transition Order Status
                      </label>
                      <select
                        value={orderStatus}
                        onChange={(e) => setOrderStatus(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="DELIVERED">DELIVERED</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                        Mandatory Reason
                      </label>
                      <input
                        type="text"
                        value={orderReason}
                        onChange={(e) => setOrderReason(e.target.value)}
                        placeholder="Reason for administrative change"
                        className="w-full text-xs px-3 py-2 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                      />
                    </div>

                    <div>
                      <button
                        type="submit"
                        disabled={actionLoading || !orderReason.trim()}
                        className="w-full text-xs font-bold bg-[#6655C8] text-white py-2 px-4 rounded-xl hover:bg-[#5645B2] transition-colors disabled:opacity-50"
                      >
                        {actionLoading ? 'Updating...' : 'Apply Transition'}
                      </button>
                    </div>
                  </form>

                  <div className="pt-3 border-t border-[#DCD6F5] flex items-center justify-between">
                    <p className="text-[11px] text-[#747287]">
                      Need to cancel this order and restock seller products?
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowCancelConfirm(!showCancelConfirm)}
                      className="px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100 transition-colors"
                    >
                      Cancel Order
                    </button>
                  </div>

                  {showCancelConfirm && (
                    <form onSubmit={handleCancelOrder} className="p-3 bg-white border border-rose-200 rounded-xl space-y-2">
                      <p className="text-xs text-rose-800 font-semibold flex items-center space-x-1.5">
                        <AlertTriangle className="w-4 h-4 text-rose-600" />
                        <span>Warning: Cancelling this order will automatically restock product inventory.</span>
                      </p>
                      <input
                        type="text"
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder="Mandatory cancellation reason (min 5 characters)"
                        className="w-full text-xs px-3 py-2 rounded-xl border border-rose-300 focus:outline-none focus:border-rose-500"
                        required
                        minLength={5}
                      />
                      <div className="flex justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => setShowCancelConfirm(false)}
                          className="px-3 py-1 text-xs text-[#747287] hover:bg-gray-100 rounded-lg"
                        >
                          Abort
                        </button>
                        <button
                          type="submit"
                          disabled={actionLoading}
                          className="px-4 py-1 text-xs font-bold bg-rose-600 text-white rounded-lg hover:bg-rose-700 disabled:opacity-50"
                        >
                          {actionLoading ? 'Cancelling...' : 'Confirm Cancellation'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#DCD6F5] bg-white flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-[#747287] hover:text-[#25233A] bg-[#F3F0FF] rounded-xl hover:bg-[#EBE5FF] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
