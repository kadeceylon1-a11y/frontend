import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import sellerPortalService from '../../services/sellerPortalService.js';
import { formatLKR, formatDate } from '../../utils/formatters.js';
import {
  ShoppingBag,
  Truck,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Eye,
  X,
  AlertCircle,
  FileText,
  MapPin,
  Phone,
  User,
  ChevronRight,
  ShieldCheck,
  Send,
  Loader2,
  RefreshCw
} from 'lucide-react';

const SRI_LANKA_COURIERS = [
  'Domex Courier',
  'Pronto Lanka',
  'Koombiyo Delivery',
  'Prompt Xpress',
  'Fardar Express',
  'Certis Lanka',
  'Sri Lanka Post (Registered Mail)',
  'Merchant Private Courier'
];

export default function SellerOrdersView() {
  const { sellerProfile } = useAuth();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);

  // Selected Suborder for Detail Modal
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Fulfillment Dialog State (Processing -> Shipped)
  const [dispatchModalOrder, setDispatchModalOrder] = useState(null);
  const [courierName, setCourierName] = useState(SRI_LANKA_COURIERS[0]);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = { page, limit: 20 };
      if (selectedStatus !== 'ALL') params.status = selectedStatus;

      const res = await sellerPortalService.getOrders(params);
      const list = Array.isArray(res) ? res : res?.orders || [];
      setOrders(list);
    } catch (err) {
      console.error('Failed to load seller orders:', err);
      setError(err.message || 'Unable to load orders from backend.');
    } finally {
      setIsLoading(false);
    }
  }, [page, selectedStatus]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Extract seller suborder from order document
  const getMySubOrder = (order) => {
    if (!order.sellerOrders || order.sellerOrders.length === 0) return null;
    return (
      order.sellerOrders.find(
        (so) =>
          so.seller === sellerProfile?._id ||
          so.seller?._id === sellerProfile?._id ||
          so.storeName === sellerProfile?.storeName
      ) || order.sellerOrders[0]
    );
  };

  const handleUpdateStatus = async (orderId, targetStatus, tracking = '', courier = '') => {
    setIsUpdatingStatus(true);
    setUpdateError(null);
    try {
      await sellerPortalService.updateOrderStatus(orderId, {
        status: targetStatus,
        trackingNumber: tracking,
        courierName: courier
      });

      setDispatchModalOrder(null);
      setSelectedOrder(null);
      fetchOrders();
    } catch (err) {
      console.error('Failed to update order status:', err);
      setUpdateError(err.message || 'Status update failed.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Filter local search if needed
  const filteredOrders = orders.filter((o) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const orderNum = o.orderNumber?.toLowerCase() || '';
    const custName = o.shippingAddress?.fullName?.toLowerCase() || '';
    return orderNum.includes(q) || custName.includes(q);
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            Pending Payment
          </span>
        );
      case 'CONFIRMED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
            Confirmed / Paid
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
            Ready to Pack
          </span>
        );
      case 'SHIPPED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
            Dispatched
          </span>
        );
      case 'DELIVERED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Delivered
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
            Seller Suborders &amp; Fulfilment
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Every seller dispatches independently directly to the customer. No central warehouse hub.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl border border-[#EAE9F1] text-xs font-semibold text-[#747287] hover:bg-[#F8F8FC] self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
        {['ALL', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setSelectedStatus(tab);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-2xl font-bold whitespace-nowrap transition-all ${
              selectedStatus === tab
                ? 'bg-[#6655C8] text-white shadow-xs'
                : 'bg-white text-[#747287] border border-[#EAE9F1] hover:text-[#25233A]'
            }`}
          >
            {tab === 'ALL' ? 'All Orders' : tab}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-4 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-[#747287] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by order reference number or customer name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
          />
        </div>
      </div>

      {/* Suborders Table */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs">
        {isLoading ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-[#F8F8FC] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="py-12 text-center text-xs text-rose-600 space-y-2">
            <p>{error}</p>
            <button
              onClick={fetchOrders}
              className="px-3 py-1.5 bg-[#6655C8] text-white rounded-xl font-bold"
            >
              Retry
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-[#25233A]">No Orders Found</h3>
            <p className="text-xs text-[#747287] max-w-sm mx-auto">
              There are currently no orders under status &quot;{selectedStatus}&quot;.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8FC] text-[#747287] uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Order Ref</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Customer Destination</th>
                  <th className="px-4 py-3">Product Value</th>
                  <th className="px-4 py-3">Courier Reimbursement</th>
                  <th className="px-4 py-3">Seller Payable</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 rounded-r-xl text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE9F1]">
                {filteredOrders.map((ord) => {
                  const subOrder = getMySubOrder(ord);
                  const subtotal = subOrder?.subtotal || ord.totalAmount || 0;
                  const shipping = subOrder?.shippingCharge || ord.shippingFee || 0;
                  const earnings = subOrder?.sellerEarnings || subtotal * 0.9;
                  const totalPayable = earnings + shipping;
                  const currentStatus = subOrder?.status || ord.status;

                  return (
                    <tr key={ord._id} className="hover:bg-[#F8F8FC] transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-[#6655C8]">
                        {ord.orderNumber}
                      </td>
                      <td className="px-4 py-3 text-[#747287] text-[11px]">
                        {formatDate(ord.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#25233A] block">
                          {ord.shippingAddress?.fullName || 'Customer'}
                        </span>
                        <span className="text-[11px] text-[#747287] block">
                          {ord.shippingAddress?.city}, {ord.shippingAddress?.province}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#25233A]">
                        {formatLKR(subtotal / 100)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">
                        +{formatLKR(shipping / 100)}
                      </td>
                      <td className="px-4 py-3 font-black text-[#25233A]">
                        {formatLKR(totalPayable / 100)}
                      </td>
                      <td className="px-4 py-3">{getStatusBadge(currentStatus)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(ord)}
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold text-xs hover:bg-[#DCD6F5]/50 transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View &amp; Pack</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Suborder Detail & Action Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25233A]/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-[#EAE9F1] max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#EAE9F1]">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-extrabold text-base text-[#25233A]">
                    Suborder #{selectedOrder.orderNumber}
                  </h3>
                  {getStatusBadge(getMySubOrder(selectedOrder)?.status || selectedOrder.status)}
                </div>
                <p className="text-[11px] text-[#747287] mt-0.5">
                  Placed on {formatDate(selectedOrder.createdAt)} • Direct dispatch package
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-xl text-[#747287] hover:bg-[#F8F8FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Shipping Destination */}
            <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2 text-xs">
              <span className="font-bold text-[#25233A] block uppercase text-[10px] tracking-wider">
                Direct Delivery Destination
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#25233A]">
                <div className="space-y-1">
                  <div className="flex items-center space-x-1.5 text-[#747287]">
                    <User className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#25233A]">
                      {selectedOrder.shippingAddress?.fullName}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-[#747287]">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{selectedOrder.shippingAddress?.phone}</span>
                  </div>
                </div>

                <div className="flex items-start space-x-1.5 text-[#747287]">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>
                    {selectedOrder.shippingAddress?.streetAddress},{' '}
                    {selectedOrder.shippingAddress?.city},{' '}
                    {selectedOrder.shippingAddress?.district},{' '}
                    {selectedOrder.shippingAddress?.province} Province
                  </span>
                </div>
              </div>
            </div>

            {/* Package Items */}
            <div className="space-y-3">
              <span className="font-bold text-xs text-[#25233A] block uppercase tracking-wider text-[10px]">
                Package Items
              </span>
              <div className="divide-y divide-[#EAE9F1] border border-[#EAE9F1] rounded-2xl overflow-hidden">
                {(getMySubOrder(selectedOrder)?.items || []).map((item, idx) => (
                  <div key={idx} className="p-3 bg-white flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-4 h-4 text-[#6655C8]" />
                      </div>
                      <div>
                        <span className="font-bold text-[#25233A] block truncate max-w-xs">
                          {item.title}
                        </span>
                        <span className="text-[11px] text-[#747287]">
                          Qty: {item.quantity} &times; {formatLKR((item.price || 0) / 100)}
                        </span>
                      </div>
                    </div>
                    <span className="font-extrabold text-[#25233A]">
                      {formatLKR((item.itemTotal || 0) / 100)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Authoritative Financial Breakdown Box */}
            {(() => {
              const sub = getMySubOrder(selectedOrder);
              const pVal = (sub?.subtotal || 0) / 100;
              const rate = sub?.commissionRate || 10;
              const commAmt = (sub?.commissionAmount || 0) / 100;
              const netProd = (sub?.sellerEarnings || pVal - commAmt);
              const shipReimb = (sub?.shippingCharge || 0) / 100;
              const totalPayable = netProd + shipReimb;

              return (
                <div className="p-4 rounded-2xl bg-white border border-[#DCD6F5] space-y-2 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-[#EAE9F1]">
                    <span className="font-bold text-[#25233A]">Financial Ledger Breakdown</span>
                    <span className="text-[10px] text-[#6655C8] font-bold">
                      Zero Commission on Shipping
                    </span>
                  </div>

                  <div className="flex justify-between text-[#747287]">
                    <span>Eligible Product Value</span>
                    <span className="font-semibold text-[#25233A]">{formatLKR(pVal)}</span>
                  </div>

                  <div className="flex justify-between text-[#747287]">
                    <span>Platform Commission ({rate}%)</span>
                    <span className="font-semibold text-rose-600">-{formatLKR(commAmt)}</span>
                  </div>

                  <div className="flex justify-between text-[#747287] pt-1 border-t border-[#EAE9F1]">
                    <span>Net Product Earnings</span>
                    <span className="font-bold text-[#25233A]">{formatLKR(netProd)}</span>
                  </div>

                  <div className="flex justify-between text-emerald-700 bg-emerald-50/60 p-2 rounded-xl font-bold">
                    <span>100% Courier Fee Reimbursement</span>
                    <span>+{formatLKR(shipReimb)}</span>
                  </div>

                  <div className="flex justify-between text-sm font-black text-[#25233A] pt-2 border-t border-[#EAE9F1]">
                    <span>Total Seller Payable</span>
                    <span className="text-[#6655C8]">{formatLKR(totalPayable)}</span>
                  </div>
                </div>
              );
            })()}

            {/* Order Status Action Controls */}
            {(() => {
              const sub = getMySubOrder(selectedOrder);
              const st = sub?.status || selectedOrder.status;

              return (
                <div className="pt-2 border-t border-[#EAE9F1] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[11px] text-[#747287]">
                    Current Status: <strong className="text-[#25233A]">{st}</strong>
                  </div>

                  <div className="flex items-center space-x-2">
                    {st === 'CONFIRMED' && (
                      <button
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={() => handleUpdateStatus(selectedOrder._id, 'PROCESSING')}
                        className="px-4 py-2 rounded-xl bg-[#6655C8] text-white text-xs font-bold hover:bg-[#5846B7]"
                      >
                        Start Packing (Processing)
                      </button>
                    )}

                    {st === 'PROCESSING' && (
                      <button
                        type="button"
                        onClick={() => {
                          setDispatchModalOrder(selectedOrder);
                          setSelectedOrder(null);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#6655C8] text-white text-xs font-bold hover:bg-[#5846B7] flex items-center space-x-1.5"
                      >
                        <Truck className="w-4 h-4" />
                        <span>Dispatch with Courier</span>
                      </button>
                    )}

                    {st === 'SHIPPED' && (
                      <button
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={() => handleUpdateStatus(selectedOrder._id, 'DELIVERED')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                      >
                        Confirm Delivery
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Courier Dispatch Dialog */}
      {dispatchModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25233A]/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#EAE9F1] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE9F1]">
              <div className="flex items-center space-x-2">
                <Truck className="w-5 h-5 text-[#6655C8]" />
                <h3 className="font-extrabold text-sm text-[#25233A]">
                  Dispatch Package #{dispatchModalOrder.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDispatchModalOrder(null)}
                className="p-1 rounded-lg text-[#747287] hover:bg-[#F8F8FC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {updateError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-xs">
                {updateError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Selected Sri Lankan Courier Partner <span className="text-rose-500">*</span>
                </label>
                <select
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A]"
                >
                  {SRI_LANKA_COURIERS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Tracking / Waybill Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. DMX-8932019 / PRN-2026-90"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] font-mono"
                />
              </div>

              <p className="text-[11px] text-[#747287]">
                Once marked dispatched, the customer will receive a tracking notification with this tracking number.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDispatchModalOrder(null)}
                className="px-4 py-2 rounded-xl border border-[#EAE9F1] text-xs font-semibold text-[#747287]"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() =>
                  handleUpdateStatus(
                    dispatchModalOrder._id,
                    'SHIPPED',
                    trackingNumber.trim(),
                    courierName
                  )
                }
                className="px-5 py-2.5 rounded-xl bg-[#6655C8] text-white text-xs font-bold hover:bg-[#5846B7] disabled:opacity-50"
              >
                {isUpdatingStatus ? 'Confirming Dispatch...' : 'Confirm Dispatch'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
