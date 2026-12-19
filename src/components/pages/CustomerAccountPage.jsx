import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, NavLink, Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import orderService from '../../services/orderService.js';
import customerService from '../../services/customerService.js';
import shippingService from '../../services/shippingService.js';
import authService from '../../services/authService.js';
import ProductCard from '../product/ProductCard.jsx';
import { formatLKR, formatDate, formatDateTime } from '../../utils/formatters.js';
import {
  SRI_LANKA_PROVINCES,
  SRI_LANKA_DISTRICTS,
  isValidProvinceDistrictPair
} from '../../utils/sriLankaLocations.js';
import { detectDeviceDeliveryLocation, formatGpsSuggestionText } from '../../utils/sriLankaGeocoder.js';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  Package,
  Heart,
  User,
  RotateCcw,
  ChevronRight,
  Store,
  MapPin,
  CreditCard,
  Loader2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  LayoutDashboard,
  Bookmark,
  Plus,
  Trash2,
  CheckCircle2,
  Truck,
  Search,
  Lock,
  Bell,
  Navigation,
  Check
} from 'lucide-react';

function getOrderStatusPill(status) {
  switch (status) {
    case 'COMPLETED':
    case 'DELIVERED':
      return {
        label: status,
        bg: 'bg-emerald-50',
        text: 'text-[#15803D]',
        border: 'border-emerald-200'
      };
    case 'CANCELLED':
    case 'PAYMENT_FAILED':
      return {
        label: status.replace(/_/g, ' '),
        bg: 'bg-rose-50',
        text: 'text-[#DC2626]',
        border: 'border-rose-200'
      };
    case 'SHIPPED':
    case 'IN_TRANSIT':
      return {
        label: status.replace(/_/g, ' '),
        bg: 'bg-[#F3F0FF]',
        text: 'text-[#6655C8]',
        border: 'border-[#DCD6F5]'
      };
    default:
      return {
        label: (status || 'PENDING').replace(/_/g, ' '),
        bg: 'bg-[#F3F0FF]',
        text: 'text-[#6655C8]',
        border: 'border-[#DCD6F5]'
      };
  }
}

function getAddressStorageKey(user) {
  const uid = user?._id || user?.id;
  return uid ? `kc_saved_addresses_${uid}` : null;
}

function loadSavedAddresses(user) {
  const key = getAddressStorageKey(user);
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/* ============================================================================
 * 1. Dashboard Overview View (/account)
 * ============================================================================ */
function CustomerOverview() {
  const { user } = useAuth();
  const { wishlistCount } = useWishlist();
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [trackingQuery, setTrackingQuery] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await customerService.getDashboard();
        if (active) setDashboard(res || null);
      } catch {
        if (active) setDashboard(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleTrackLookup = async (e) => {
    e.preventDefault();
    if (!trackingQuery.trim()) return;
    setIsTracking(true);
    setTrackingError('');
    setTrackingResult(null);
    try {
      const res = await shippingService.track(trackingQuery.trim());
      setTrackingResult(res);
    } catch (err) {
      setTrackingError(err?.message || 'No shipment matched that tracking number.');
    } finally {
      setIsTracking(false);
    }
  };

  const metrics = dashboard?.metrics || {};
  const recentOrders = dashboard?.recentOrders || [];

  return (
    <div className="space-y-6">
      {/* Welcome Obsidian Banner */}
      <div className="rounded-3xl bg-[#141028] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#DCD6F5]">
            Customer Command Center
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Hello, {user?.name || 'Valued Shopper'}
          </h2>
          <p className="text-xs text-white/75">
            Track multi-vendor orders, manage saved delivery addresses, and monitor refund tickets.
          </p>
        </div>

        <Link
          to="/products"
          className="px-5 py-2.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold inline-flex items-center gap-2 self-start sm:self-auto shrink-0 transition-colors"
        >
          <span>Continue Shopping</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-[#EAE9F1] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#747287]">
            <span className="font-semibold">Orders Placed</span>
            <Package className="w-4 h-4 text-[#6655C8]" />
          </div>
          <p className="text-2xl font-extrabold text-[#25233A] tabular-nums">
            {isLoading ? '—' : metrics.totalOrders ?? recentOrders.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE9F1] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#747287]">
            <span className="font-semibold">Saved Wishlist</span>
            <Heart className="w-4 h-4 text-[#DC2626]" />
          </div>
          <p className="text-2xl font-extrabold text-[#25233A] tabular-nums">{wishlistCount}</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE9F1] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#747287]">
            <span className="font-semibold">Return Tickets</span>
            <RotateCcw className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="text-2xl font-extrabold text-[#25233A] tabular-nums">
            {isLoading ? '—' : metrics.refundRequestsCount ?? 0}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE9F1] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#747287]">
            <span className="font-semibold">Account Alerts</span>
            <Bell className="w-4 h-4 text-[#15803D]" />
          </div>
          <p className="text-2xl font-extrabold text-[#25233A] tabular-nums">
            {isLoading ? '—' : metrics.unreadNotifications ?? 0}
          </p>
        </div>
      </div>

      {/* Live Courier Tracking Tool */}
      <div className="bg-white rounded-2xl border border-[#EAE9F1] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#6655C8]" />
          <h3 className="text-sm font-extrabold text-[#25233A]">Quick Parcel Tracking</h3>
        </div>
        <form onSubmit={handleTrackLookup} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={trackingQuery}
              onChange={(e) => setTrackingQuery(e.target.value)}
              placeholder="Enter courier tracking reference (e.g. TRK-...) "
              aria-label="Courier tracking number"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-xs font-medium text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
            />
          </div>
          <button
            type="submit"
            disabled={isTracking}
            className="px-5 py-2.5 rounded-xl bg-[#141028] hover:bg-[#25233A] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            {isTracking && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Track Parcel
          </button>
        </form>

        {trackingError && (
          <p className="text-xs font-semibold text-[#DC2626]">{trackingError}</p>
        )}

        {trackingResult && (
          <div className="rounded-xl bg-[#F3F0FF]/70 border border-[#DCD6F5] p-3.5 text-xs space-y-1">
            <div className="flex items-center justify-between font-extrabold text-[#25233A]">
              <span>Courier: {trackingResult.courierName || 'Sri Lanka Express'}</span>
              <span className="text-[#6655C8]">
                {trackingResult.status || trackingResult.currentStatus || 'IN_TRANSIT'}
              </span>
            </div>
            {trackingResult.estimatedDelivery && (
              <p className="text-[#747287]">
                Estimated Delivery: {formatDate(trackingResult.estimatedDelivery)}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Recent Orders Snapshot */}
      <div className="bg-white rounded-2xl border border-[#EAE9F1] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#25233A]">Recent Marketplace Orders</h3>
          <Link to="/account/orders" className="text-xs font-bold text-[#6655C8] hover:underline">
            View All Orders →
          </Link>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-[#747287]">Loading recent orders...</div>
        ) : recentOrders.length === 0 ? (
          <div className="py-8 text-center space-y-2 text-xs text-[#747287]">
            <p>You have not placed any marketplace orders yet.</p>
            <Link to="/products" className="inline-block font-bold text-[#6655C8] hover:underline">
              Explore Featured Products →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#EAE9F1]">
            {recentOrders.slice(0, 4).map((ord) => {
              const pill = getOrderStatusPill(ord.status);
              return (
                <div
                  key={ord._id || ord.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <Link
                      to={`/account/orders/${ord._id || ord.id}`}
                      className="font-extrabold text-[#25233A] hover:text-[#6655C8] font-mono"
                    >
                      #{ord.orderNumber}
                    </Link>
                    <p className="text-[11px] text-[#747287]">
                      {ord.createdAt ? formatDate(ord.createdAt) : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${pill.bg} ${pill.text} ${pill.border}`}
                    >
                      {pill.label}
                    </span>
                    <span className="font-extrabold text-[#25233A] tabular-nums">
                      {formatLKR(ord.grandTotal)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. Customer Orders History View (/account/orders)
 * ============================================================================ */
function CustomerOrdersList() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      try {
        const res = await orderService.listMyOrders();
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.orders || [];
        setOrders(list);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load orders');
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-2 bg-white rounded-2xl border border-[#EAE9F1]">
        <Loader2 className="w-6 h-6 text-[#6655C8] animate-spin" />
        <p className="text-xs text-[#747287]">Loading your marketplace orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 text-[#DC2626] p-6 rounded-2xl flex items-center gap-3 text-sm">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const filteredOrders =
    statusFilter === 'ALL' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-[#25233A]">My Orders ({orders.length})</h2>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {['ALL', 'PENDING', 'CONFIRMED', 'DELIVERED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-full font-bold border transition-colors ${
                statusFilter === st
                  ? 'bg-[#6655C8] text-white border-[#6655C8]'
                  : 'bg-white text-[#747287] border-[#EAE9F1] hover:border-[#DCD6F5]'
              }`}
            >
              {st === 'ALL' ? 'All' : st}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAE9F1] p-12 text-center space-y-4">
          <Package className="w-10 h-10 text-[#6655C8] mx-auto" />
          <div>
            <h3 className="text-base font-extrabold text-[#25233A]">No Matching Orders</h3>
            <p className="text-xs text-[#747287] mt-1">
              Explore our catalogue to start shopping across verified Sri Lankan sellers.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex px-5 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold rounded-xl"
          >
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const pill = getOrderStatusPill(order.status);
            const suborders = order.subOrders || [];

            return (
              <div
                key={order._id || order.id}
                className="bg-white rounded-2xl border border-[#EAE9F1] p-5 shadow-xs space-y-3 hover:border-[#DCD6F5] transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EAE9F1]">
                  <div className="flex items-center flex-wrap gap-2.5">
                    <span className="font-extrabold text-sm text-[#25233A] font-mono">
                      #{order.orderNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${pill.bg} ${pill.text} ${pill.border}`}
                    >
                      {pill.label}
                    </span>
                    <span className="text-[11px] text-[#747287]">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>

                  <Link
                    to={`/account/orders/${order._id || order.id}`}
                    className="text-xs font-extrabold text-[#6655C8] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Order Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {suborders.length > 0 && (
                  <div className="space-y-2">
                    {suborders.map((sub, idx) => (
                      <div
                        key={sub._id || idx}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs px-3 py-2 bg-[#F8F8FC] rounded-xl border border-[#EAE9F1]"
                      >
                        <div className="flex items-center gap-2">
                          <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span className="font-bold text-[#25233A]">
                            {sub.storeName || 'Verified Merchant'}
                          </span>
                          <span className="text-[#747287]">({sub.items?.length || 0} items)</span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px]">
                          {sub.trackingNumber && (
                            <span className="font-mono text-[#6655C8] font-bold">
                              Track: {sub.trackingNumber}
                            </span>
                          )}
                          <span className="font-extrabold text-[#25233A] tabular-nums">
                            {formatLKR((sub.subtotal || 0) + (sub.shippingCharge || 0))}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <span className="text-[#747287]">
                    Delivering to {order.shippingAddress?.district || 'Colombo'}, Sri Lanka
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[#747287]">Grand Total:</span>
                    <span className="text-base font-extrabold text-[#6655C8] tabular-nums">
                      {formatLKR(order.grandTotal)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. Order Details & Shipment Tracking View (/account/orders/:id)
 * ============================================================================ */
function OrderDetailsView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      const res = await orderService.getOrder(id);
      setOrder(res);
    } catch (err) {
      setError(err.message || 'Unable to load order details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    async function init() {
      await Promise.resolve();
      if (active) await loadOrder();
    }
    init();
    return () => {
      active = false;
    };
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    if (!order || cancelling) return;
    setCancelling(true);
    try {
      await orderService.cancelOrder(order._id || order.id, 'Cancelled by customer from My Account');
      await loadOrder();
    } catch (err) {
      setError(err.message || 'Could not cancel this order at its current stage.');
    } finally {
      setCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-2 bg-white rounded-2xl border border-[#EAE9F1]">
        <Loader2 className="w-6 h-6 text-[#6655C8] animate-spin" />
        <p className="text-xs text-[#747287]">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-rose-50 border border-rose-200 text-[#DC2626] p-6 rounded-2xl text-sm space-y-2">
        <p className="font-bold">{error || 'Order not found'}</p>
        <button
          type="button"
          onClick={() => navigate('/account/orders')}
          className="text-xs font-bold underline"
        >
          Return to My Orders
        </button>
      </div>
    );
  }

  const badge = getOrderStatusPill(order.status);
  const canCancel = ['PENDING', 'PAYMENT_PENDING', 'PAID'].includes(order.status);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/account/orders')}
          className="text-xs font-extrabold text-[#6655C8] hover:underline inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Orders</span>
        </button>

        <span
          className={`text-xs font-bold px-3 py-1 rounded-full border ${badge.bg} ${badge.text} ${badge.border}`}
        >
          {badge.label}
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE9F1] p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#EAE9F1] gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#25233A] font-mono">
              Order #{order.orderNumber}
            </h2>
            <p className="text-xs text-[#747287] mt-0.5">
              Placed on {formatDateTime(order.createdAt)} • Payment: {order.paymentStatus}
            </p>
          </div>
          {canCancel && (
            <button
              type="button"
              onClick={handleCancelOrder}
              disabled={cancelling}
              className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-[#DC2626] self-start sm:self-auto"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>

        {/* Shipping Address */}
        <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1.5 text-xs">
          <div className="flex items-center gap-2 font-extrabold text-[#25233A]">
            <MapPin className="w-4 h-4 text-[#6655C8]" />
            <span>Delivery Destination</span>
          </div>
          <p className="text-[#25233A] font-bold">{order.shippingAddress?.fullName}</p>
          <p className="text-[#747287]">
            {order.shippingAddress?.street}, {order.shippingAddress?.city},{' '}
            {order.shippingAddress?.district}, {order.shippingAddress?.province}{' '}
            {order.shippingAddress?.postalCode}
          </p>
          <p className="text-[#747287]">Phone: {order.shippingAddress?.phone}</p>
        </div>

        {/* Seller Parcels & Line Items */}
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-[#25233A]">Merchant Fulfillment Parcels</h3>
          {(order.subOrders || []).map((sub, sIdx) => (
            <div
              key={sub._id || sIdx}
              className="border border-[#EAE9F1] rounded-2xl p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EAE9F1] text-xs">
                <div className="flex items-center gap-2 font-extrabold text-[#25233A]">
                  <Store className="w-4 h-4 text-[#6655C8]" />
                  <span>{sub.storeName || 'Verified Merchant'}</span>
                </div>
                <span className="font-mono text-[#6655C8] font-bold">
                  {sub.trackingNumber ? `Tracking: ${sub.trackingNumber}` : sub.status || 'PREPARING'}
                </span>
              </div>

              <div className="divide-y divide-[#EAE9F1]">
                {(sub.items || []).map((item, iIdx) => (
                  <div
                    key={item._id || iIdx}
                    className="py-2.5 flex items-center justify-between text-xs gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#25233A] truncate">{item.productName}</p>
                      <p className="text-[#747287]">
                        Qty: {item.quantity} × {formatLKR(item.unitPrice)}
                      </p>
                    </div>
                    <span className="font-extrabold text-[#25233A] tabular-nums">
                      {formatLKR(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Totals Breakdown */}
        <div className="p-4 rounded-2xl bg-[#F3F0FF]/50 border border-[#DCD6F5] space-y-2 text-xs">
          <div className="flex justify-between text-[#747287]">
            <span>Merchandise Total</span>
            <span className="font-bold text-[#25233A] tabular-nums">
              {formatLKR(order.subtotal || order.grandTotal)}
            </span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-[#15803D]">
              <span>Promo Discount</span>
              <span className="font-bold tabular-nums">-{formatLKR(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#747287]">
            <span>Shipping Charge</span>
            <span className="font-bold text-[#25233A] tabular-nums">
              {order.totalShippingFee === 0 ? 'FREE' : formatLKR(order.totalShippingFee || 0)}
            </span>
          </div>
          <div className="pt-2 border-t border-[#DCD6F5] flex justify-between items-baseline text-sm font-extrabold text-[#25233A]">
            <span className="flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-[#6655C8]" />
              <span>Total Paid</span>
            </span>
            <span className="text-lg text-[#6655C8] tabular-nums">{formatLKR(order.grandTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. Saved Address Book View (/account/addresses)
 * ============================================================================ */
function createSavedAddressEntry(form, isDefault) {
  return {
    id: `addr-${Date.now()}`,
    ...form,
    isDefault
  };
}

function CustomerAddressesView() {
  const { user } = useAuth();
  const { destination } = useMarketplace();
  const storageKey = getAddressStorageKey(user);

  const [addresses, setAddresses] = useState(() => loadSavedAddresses(user));
  const [showAddForm, setShowAddForm] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsNotice, setGpsNotice] = useState(null);
  const [pendingSuggestion, setPendingSuggestion] = useState(null);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    locality: '',
    province: destination.province || 'Western',
    district: destination.district || 'Colombo',
    postalCode: '00300'
  });

  const persist = (next) => {
    setAddresses(next);
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // non-blocking
      }
    }
  };

  const handleUseLocation = async () => {
    setIsDetectingGps(true);
    setGpsNotice(null);
    setPendingSuggestion(null);
    setFormError('');
    const result = await detectDeviceDeliveryLocation();
    setIsDetectingGps(false);
    if (result.status === 'suggested' && result.suggestion) {
      setPendingSuggestion(result.suggestion);
    } else {
      setGpsNotice(result.message);
    }
  };

  const handleConfirmSuggestion = () => {
    if (!pendingSuggestion) return;
    setForm((prev) => ({
      ...prev,
      province: pendingSuggestion.province,
      district: pendingSuggestion.district,
      city: pendingSuggestion.city || pendingSuggestion.district,
      locality: pendingSuggestion.locality || '',
      postalCode: pendingSuggestion.postalCode || prev.postalCode || ''
    }));
    setPendingSuggestion(null);
    setGpsNotice(null);
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    setFormError('');
    if (!isValidProvinceDistrictPair(form.province, form.district)) {
      setFormError(`District '${form.district}' does not belong to ${form.province} Province.`);
      return;
    }
    const trimmedPostal = form.postalCode.trim();
    if (trimmedPostal && !/^\d{5}$/.test(trimmedPostal)) {
      setFormError('Postal code must be a valid 5-digit Sri Lankan postal code.');
      return;
    }
    const newEntry = createSavedAddressEntry(
      { ...form, postalCode: trimmedPostal, country: 'Sri Lanka', countryCode: 'LK' },
      addresses.length === 0
    );
    persist([newEntry, ...addresses]);
    setShowAddForm(false);
    setPendingSuggestion(null);
    setForm((prev) => ({ ...prev, street: '', city: '', locality: '' }));
  };

  const handleSetDefault = (id) => {
    persist(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const handleDelete = (id) => {
    persist(addresses.filter((a) => a.id !== id));
  };

  const districts = SRI_LANKA_DISTRICTS[form.province] || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-[#25233A]">Saved Sri Lanka Addresses</h2>
          <p className="text-xs text-[#747287]">Quick-fill delivery addresses at checkout</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="px-4 py-2 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Add New Address
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddAddress}
          className="bg-white rounded-2xl border border-[#EAE9F1] p-5 space-y-4 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EAE9F1]">
            <span className="font-bold text-[#25233A]">New Sri Lankan Postal Address</span>
            <button
              type="button"
              onClick={handleUseLocation}
              disabled={isDetectingGps}
              className="px-3 py-1.5 rounded-xl bg-[#F3F0FF] hover:bg-[#EAE5FF] border border-[#DCD6F5] text-[#6655C8] font-bold inline-flex items-center gap-1.5"
            >
              {isDetectingGps ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
              <span>{isDetectingGps ? 'Detecting location...' : 'Use my current location'}</span>
            </button>
          </div>

          {gpsNotice && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[#DC2626] font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{gpsNotice}</span>
            </div>
          )}

          {pendingSuggestion && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <p className="font-bold text-[#15803D]">{formatGpsSuggestionText(pendingSuggestion)}</p>
              <p className="text-[11px] text-[#747287]">Confirm to populate province, district, city, locality and postal code, then add your street &amp; building number.</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmSuggestion}
                  className="px-3 py-1 rounded-lg bg-[#15803D] text-white font-bold inline-flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirm Location</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingSuggestion(null)}
                  className="text-[#747287] font-semibold"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {formError && (
            <p className="text-[#DC2626] font-semibold">{formError}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="addr-label" className="block font-bold text-[#25233A] mb-1">
                Address Label
              </label>
              <input
                id="addr-label"
                required
                value={form.label}
                onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
                placeholder="Home / Office"
                className="w-full px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
              />
            </div>
            <div>
              <label htmlFor="addr-fullname" className="block font-bold text-[#25233A] mb-1">
                Recipient Name
              </label>
              <input
                id="addr-fullname"
                required
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
              />
            </div>
            <div>
              <label htmlFor="addr-phone" className="block font-bold text-[#25233A] mb-1">
                Mobile Number
              </label>
              <input
                id="addr-phone"
                required
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="0771234567"
                className="w-full px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
              />
            </div>
            <div>
              <label htmlFor="addr-postal" className="block font-bold text-[#25233A] mb-1">
                Postal Code
              </label>
              <input
                id="addr-postal"
                value={form.postalCode}
                onChange={(e) => setForm((p) => ({ ...p, postalCode: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="addr-street" className="block font-bold text-[#25233A] mb-1">
                Street Address
              </label>
              <input
                id="addr-street"
                required
                value={form.street}
                onChange={(e) => setForm((p) => ({ ...p, street: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
              />
            </div>
            <div>
              <label htmlFor="addr-province" className="block font-bold text-[#25233A] mb-1">
                Province
              </label>
              <select
                id="addr-province"
                value={form.province}
                onChange={(e) => {
                  const prov = e.target.value;
                  const first = (SRI_LANKA_DISTRICTS[prov] || ['Colombo'])[0];
                  setForm((p) => ({ ...p, province: prov, district: first }));
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
              >
                {SRI_LANKA_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="addr-district" className="block font-bold text-[#25233A] mb-1">
                District
              </label>
              <select
                id="addr-district"
                value={form.district}
                onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="addr-city" className="block font-bold text-[#25233A] mb-1">
                City / Town
              </label>
              <input
                id="addr-city"
                required
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
              />
            </div>
            <div>
              <label htmlFor="addr-locality" className="block font-bold text-[#25233A] mb-1">
                Locality / Area
              </label>
              <input
                id="addr-locality"
                value={form.locality}
                onChange={(e) => setForm((p) => ({ ...p, locality: e.target.value }))}
                placeholder="e.g. Town Centre / Suburb"
                className="w-full px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] font-bold text-[#747287]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#6655C8] text-white font-extrabold"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAE9F1] p-10 text-center text-xs text-[#747287] space-y-2">
          <Bookmark className="w-9 h-9 text-[#6655C8] mx-auto" />
          <p className="font-bold text-[#25233A]">No saved delivery addresses yet</p>
          <p>Add an address here or save one during checkout for faster ordering.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`bg-white rounded-2xl border p-4 space-y-2 text-xs ${
                addr.isDefault ? 'border-[#6655C8] ring-1 ring-[#6655C8]/20' : 'border-[#EAE9F1]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[#25233A]">{addr.label}</span>
                {addr.isDefault && (
                  <span className="px-2 py-0.5 rounded-full bg-[#F3F0FF] text-[#6655C8] text-[10px] font-bold">
                    Default
                  </span>
                )}
              </div>
              <p className="font-bold text-[#25233A]">{addr.fullName}</p>
              <p className="text-[#747287]">
                {addr.street}, {addr.city}, {addr.district}, {addr.province}
              </p>
              <p className="text-[#747287]">Phone: {addr.phone}</p>
              <div className="pt-2 border-t border-[#EAE9F1] flex items-center justify-between">
                {!addr.isDefault ? (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr.id)}
                    className="font-bold text-[#6655C8] hover:underline"
                  >
                    Set as Default
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(addr.id)}
                  className="text-[#747287] hover:text-[#DC2626] inline-flex items-center gap-1 font-bold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 5. Saved Wishlist View (/account/wishlist)
 * ============================================================================ */
function CustomerWishlistView() {
  const { wishlist, clearWishlist } = useWishlist();

  if (wishlist.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#EAE9F1] p-12 text-center space-y-4">
        <Heart className="w-10 h-10 text-[#6655C8] mx-auto" />
        <div>
          <h2 className="text-lg font-extrabold text-[#25233A]">Your Wishlist Is Empty</h2>
          <p className="text-xs text-[#747287] mt-1">
            Tap the heart icon on any marketplace listing to save items for later.
          </p>
        </div>
        <Link
          to="/products"
          className="inline-flex px-5 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold rounded-xl"
        >
          Discover Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-[#25233A]">
          Saved Favorites ({wishlist.length})
        </h2>
        <button
          type="button"
          onClick={clearWishlist}
          className="text-xs font-bold text-[#747287] hover:text-[#DC2626]"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {wishlist.map((prod) => (
          <ProductCard key={prod._id || prod.id} product={prod} />
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. Editable Profile & Security Password View (/account/profile)
 * ============================================================================ */
function CustomerProfileView() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState({ type: '', text: '' });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwFeedback, setPwFeedback] = useState({ type: '', text: '' });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileFeedback({ type: '', text: '' });
    try {
      await customerService.updateProfile({ name: name.trim(), phone: phone.trim() });
      await refreshUser?.();
      setProfileFeedback({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileFeedback({ type: 'error', text: err?.message || 'Failed to save profile.' });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwSaving(true);
    setPwFeedback({ type: '', text: '' });
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setPwFeedback({ type: 'success', text: 'Password updated securely.' });
    } catch (err) {
      setPwFeedback({ type: 'error', text: err?.message || 'Unable to change password.' });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-2xl border border-[#EAE9F1] p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-[#EAE9F1]">
          <div className="w-12 h-12 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8] font-extrabold text-lg">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#25233A]">Account Profile</h2>
            <p className="text-xs text-[#747287]">Update your contact details for courier dispatch</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div>
            <label htmlFor="prof-name" className="block font-bold text-[#25233A] mb-1">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] focus:outline-none focus:bg-white focus:border-[#6655C8]"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="block font-bold text-[#25233A] mb-1">
              Email Address
            </label>
            <input
              id="prof-email"
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-[#EAE9F1] text-[#747287] cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block font-bold text-[#25233A] mb-1">
              Sri Lanka Mobile Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0771234567"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] focus:outline-none focus:bg-white focus:border-[#6655C8]"
            />
          </div>

          <div>
            <span className="block font-bold text-[#25233A] mb-1">Marketplace Role</span>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] flex items-center gap-2 font-bold text-[#6655C8]">
              <ShieldCheck className="w-4 h-4" />
              <span>{user?.role || 'CUSTOMER'}</span>
            </div>
          </div>
        </div>

        {profileFeedback.text && (
          <div
            className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              profileFeedback.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-[#15803D]'
                : 'bg-rose-50 border border-rose-200 text-[#DC2626]'
            }`}
          >
            {profileFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            <span>{profileFeedback.text}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={profileSaving}
            className="px-5 py-2.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            {profileSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Profile Changes
          </button>
        </div>
      </form>

      {/* Change Password Card */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-2xl border border-[#EAE9F1] p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#6655C8]" />
          <h3 className="text-sm font-extrabold text-[#25233A]">Security &amp; Password</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label htmlFor="prof-curr-pw" className="block font-bold text-[#25233A] mb-1">
              Current Password
            </label>
            <input
              id="prof-curr-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
            />
          </div>
          <div>
            <label htmlFor="prof-new-pw" className="block font-bold text-[#25233A] mb-1">
              New Password (min 6 chars)
            </label>
            <input
              id="prof-new-pw"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
            />
          </div>
        </div>

        {pwFeedback.text && (
          <div
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              pwFeedback.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-[#15803D]'
                : 'bg-rose-50 border border-rose-200 text-[#DC2626]'
            }`}
          >
            {pwFeedback.text}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pwSaving}
            className="px-5 py-2.5 rounded-xl bg-[#141028] hover:bg-[#25233A] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            {pwSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}

/* ============================================================================
 * Main Customer Account Portal
 * ============================================================================ */
export default function CustomerAccountPage() {
  useDocumentTitle(
    'My Account • Kade Ceylon',
    'Manage your orders, tracking, saved addresses, returns, wishlist, and profile.'
  );

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
      isActive
        ? 'bg-[#6655C8] text-white shadow-xs'
        : 'text-[#747287] hover:bg-[#F3F0FF] hover:text-[#6655C8]'
    }`;

  return (
    <div className="py-2 sm:py-4">
      <div className="w-full space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight">
            My Kade Ceylon Account
          </h1>
          <p className="text-xs sm:text-sm text-[#747287] mt-0.5">
            Track deliveries, manage saved addresses, view favorites, and request returns
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#EAE9F1] p-3.5 space-y-1 shadow-xs">
            <NavLink to="/account" end className={navClass}>
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/account/orders" className={navClass}>
              <Package className="w-4 h-4" />
              <span>Orders &amp; Tracking</span>
            </NavLink>
            <NavLink to="/account/addresses" className={navClass}>
              <MapPin className="w-4 h-4" />
              <span>Address Book</span>
            </NavLink>
            <NavLink to="/account/wishlist" className={navClass}>
              <Heart className="w-4 h-4" />
              <span>Saved Wishlist</span>
            </NavLink>
            <NavLink to="/account/profile" className={navClass}>
              <User className="w-4 h-4" />
              <span>Profile &amp; Security</span>
            </NavLink>
            <div className="pt-2 mt-2 border-t border-[#EAE9F1]">
              <Link
                to="/customer/returns"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-[#747287] hover:bg-[#FFFBF5] hover:text-[#D97706] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Returns &amp; Refunds</span>
              </Link>
            </div>
          </aside>

          {/* Main Tab Content */}
          <div className="lg:col-span-9">
            <Routes>
              <Route index element={<CustomerOverview />} />
              <Route path="orders" element={<CustomerOrdersList />} />
              <Route path="orders/:id" element={<OrderDetailsView />} />
              <Route path="addresses" element={<CustomerAddressesView />} />
              <Route path="wishlist" element={<CustomerWishlistView />} />
              <Route path="profile" element={<CustomerProfileView />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
}
