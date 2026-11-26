import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import orderService from '../../services/orderService.js';
import ProductCard from '../product/ProductCard.jsx';
import { formatLKR, formatDate, formatDateTime } from '../../utils/formatters.js';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  Package,
  Heart,
  User,
  RefreshCw,
  Store,
  Eye,
  MapPin,
  Phone,
  ArrowRight,
  Loader2
} from 'lucide-react';

// Status badge helper
function getOrderStatusPill(status) {
  switch (status) {
    case 'PENDING':
      return { label: 'Pending Payment', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' };
    case 'PROCESSING':
      return { label: 'Processing', bg: 'bg-[#F3F0FF]', text: 'text-[#6655C8]', border: 'border-[#DCD6F5]' };
    case 'SHIPPED':
      return { label: 'Dispatched / In Transit', bg: 'bg-sky-50', text: 'text-sky-800', border: 'border-sky-200' };
    case 'DELIVERED':
      return { label: 'Delivered', bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' };
    case 'CANCELLED':
      return { label: 'Cancelled', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' };
    default:
      return { label: status, bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' };
  }
}

// Sub-component: Customer Orders List
function CustomerOrdersList() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadOrders() {
      setIsLoading(true);
      try {
        const res = await orderService.listMyOrders();
        const list = Array.isArray(res) ? res : res?.orders || [];
        setOrders(list);
      } catch (err) {
        setError(err.message || 'Failed to load your orders.');
      } finally {
        setIsLoading(false);
      }
    }
    loadOrders();
  }, []);

  if (isLoading) {
    return (
      <div className="h-64 flex flex-col items-center justify-center space-y-2 bg-white rounded-3xl border border-[#EAE9F1]">
        <Loader2 className="w-6 h-6 text-[#6655C8] animate-spin" />
        <p className="text-xs text-[#747287]">Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-white rounded-3xl border border-[#EAE9F1] text-xs text-rose-600">
        {error}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8] mx-auto">
          <Package className="w-8 h-8 text-[#6655C8]" />
        </div>
        <h3 className="text-base font-bold text-[#25233A]">No orders placed yet</h3>
        <p className="text-xs text-[#747287] max-w-sm mx-auto">
          Explore our multi-vendor catalogue and place your first order with islandwide courier delivery.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
        >
          <span>Explore Products</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const badge = getOrderStatusPill(order.status);

        return (
          <div
            key={order._id}
            className="bg-white rounded-3xl border border-[#EAE9F1] hover:border-[#DCD6F5] p-6 shadow-xs space-y-4 transition-all"
          >
            {/* Order header row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#EAE9F1] gap-2">
              <div className="space-y-0.5">
                <span className="text-xs font-mono font-bold text-[#6655C8]">
                  #{order.orderNumber}
                </span>
                <p className="text-[11px] text-[#747287]">
                  Placed on {formatDateTime(order.createdAt)} • {order.totalItems || 1} items
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                >
                  {badge.label}
                </span>

                <Link
                  to={`/account/orders/${order._id}`}
                  className="px-3.5 py-1.5 rounded-xl border border-[#DCD6F5] text-[#6655C8] hover:bg-[#F3F0FF] text-xs font-bold transition-all flex items-center space-x-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Details</span>
                </Link>
              </div>
            </div>

            {/* Seller Packages Summary */}
            <div className="space-y-3">
              {order.sellerOrders?.map((suborder, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center space-x-2">
                    <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                    <span className="font-bold text-[#25233A]">
                      {suborder.storeName || 'Verified Merchant'}
                    </span>
                    <span className="text-[11px] text-[#747287]">
                      ({suborder.items?.length || 0} items)
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 text-[11px] text-[#747287]">
                    {suborder.trackingNumber ? (
                      <span className="font-mono text-[#6655C8]">
                        Track: {suborder.trackingNumber}
                      </span>
                    ) : (
                      <span>Preparing shipment</span>
                    )}
                    <span className="font-bold text-[#25233A]">
                      {formatLKR(suborder.subtotal + (suborder.shippingCharge || 0))}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total Footer */}
            <div className="pt-2 flex items-center justify-between text-xs">
              <span className="text-[#747287]">
                Delivering to {order.shippingAddress?.district || 'Western'}, Sri Lanka
              </span>
              <div className="flex items-baseline space-x-1.5">
                <span className="text-[#747287]">Grand Total:</span>
                <span className="text-sm font-extrabold text-[#25233A]">
                  {formatLKR(order.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Sub-component: Order Details View
function OrderDetailsView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadOrder() {
      setIsLoading(true);
      try {
        const res = await orderService.getOrder(id);
        setOrder(res);
      } catch (err) {
        setError(err.message || 'Unable to load order details');
      } finally {
        setIsLoading(false);
      }
    }
    loadOrder();
  }, [id]);

  if (isLoading) {
    return (
      <div className="h-64 flex flex-col items-center justify-center space-y-2 bg-white rounded-3xl border border-[#EAE9F1]">
        <Loader2 className="w-6 h-6 text-[#6655C8] animate-spin" />
        <p className="text-xs text-[#747287]">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="p-6 bg-white rounded-3xl border border-[#EAE9F1] text-xs text-rose-600">
        {error || 'Order not found'}
      </div>
    );
  }

  const badge = getOrderStatusPill(order.status);

  return (
    <div className="space-y-6">
      {/* Header with Back button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/account/orders')}
          className="text-xs font-bold text-[#6655C8] hover:underline flex items-center space-x-1"
        >
          <span>← Back to Orders</span>
        </button>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
        >
          {badge.label}
        </span>
      </div>

      {/* Main Order Card */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#EAE9F1] gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#25233A]">
              Order #{order.orderNumber}
            </h2>
            <p className="text-xs text-[#747287] mt-0.5">
              Placed on {formatDateTime(order.createdAt)} • Payment Status: {order.paymentStatus}
            </p>
          </div>
        </div>

        {/* Shipping Address */}
        <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2 text-xs">
          <div className="flex items-center space-x-2 font-bold text-[#25233A]">
            <MapPin className="w-4 h-4 text-[#6655C8]" />
            <span>Delivery Destination (Sri Lanka)</span>
          </div>
          <div className="text-[#747287] space-y-0.5">
            <p className="font-semibold text-[#25233A]">{order.shippingAddress?.fullName}</p>
            <p>{order.shippingAddress?.street}</p>
            <p>
              {order.shippingAddress?.city}, {order.shippingAddress?.district},{' '}
              {order.shippingAddress?.province} Province
            </p>
            <p className="flex items-center space-x-1 pt-1 text-[#25233A]">
              <Phone className="w-3.5 h-3.5 text-[#6655C8]" />
              <span>{order.shippingAddress?.phone}</span>
            </p>
          </div>
        </div>

        {/* Seller Suborders */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#25233A] uppercase tracking-wider">
            Merchant Shipments
          </h3>
          {order.sellerOrders?.map((suborder, idx) => (
            <div
              key={idx}
              className="border border-[#EAE9F1] rounded-2xl overflow-hidden shadow-xs"
            >
              <div className="bg-[#F8F8FC] px-4 py-3 flex items-center justify-between border-b border-[#EAE9F1] text-xs">
                <div className="flex items-center space-x-2">
                  <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                  <span className="font-bold text-[#25233A]">{suborder.storeName}</span>
                </div>
                {suborder.trackingNumber && (
                  <span className="font-mono text-[#6655C8] font-bold">
                    Tracking: {suborder.trackingNumber} ({suborder.courierName || 'Islandwide Courier'})
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#EAE9F1] px-4">
                {suborder.items?.map((item, itemIdx) => (
                  <div key={itemIdx} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-3">
                      {item.productImage && (
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-12 h-12 rounded-xl object-cover bg-[#F8F8FC] border border-[#EAE9F1]"
                        />
                      )}
                      <div>
                        <p className="font-bold text-[#25233A]">{item.productName}</p>
                        <p className="text-[10px] text-[#747287]">
                          SKU: {item.sku} • Qty: {item.quantity}
                        </p>
                      </div>
                    </div>

                    <span className="font-bold text-[#25233A]">
                      {formatLKR(item.itemTotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Financial Summary */}
        <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2 text-xs max-w-md ml-auto">
          <div className="flex justify-between text-[#747287]">
            <span>Items Subtotal</span>
            <span className="font-bold text-[#25233A]">{formatLKR(order.subtotal)}</span>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between text-[#15803D] font-semibold">
              <span>Coupon Discount ({order.couponCode})</span>
              <span>-{formatLKR(order.discountTotal)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#747287]">
            <span>Shipping Total</span>
            <span className="font-bold text-[#25233A]">{formatLKR(order.shippingTotal)}</span>
          </div>
          <div className="pt-2 border-t border-[#EAE9F1] flex justify-between text-sm font-extrabold text-[#25233A]">
            <span>Grand Total</span>
            <span className="text-[#6655C8]">{formatLKR(order.grandTotal)}</span>
          </div>
        </div>

        {/* Return Guarantee Notice */}
        <div className="p-4 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-[#6655C8]">
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span>Need to return an item from this order? 7-day hub inspection applies.</span>
          </div>
          <Link
            to="/customer/returns"
            className="px-3.5 py-1.5 bg-[#6655C8] hover:bg-[#5846B7] text-white font-bold rounded-xl shrink-0"
          >
            Request Return
          </Link>
        </div>
      </div>
    </div>
  );
}

// Sub-component: Wishlist
function CustomerWishlistView() {
  const { wishlist, clearWishlist } = useWishlist();

  if (wishlist.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#DC2626] mx-auto">
          <Heart className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-[#25233A]">Your wishlist is empty</h3>
        <p className="text-xs text-[#747287] max-w-sm mx-auto">
          Save your favorite luxury Ceylon perfumes, watches, and collectibles while you browse.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-[#6655C8] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
        >
          <span>Explore Catalogue</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[#25233A]">
          Saved Items ({wishlist.length})
        </h3>
        <button
          type="button"
          onClick={clearWishlist}
          className="text-xs font-semibold text-[#747287] hover:text-[#DC2626]"
        >
          Clear Wishlist
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {wishlist.map((product) => (
          <ProductCard key={product._id || product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

// Sub-component: Profile
function CustomerProfileView() {
  const { user } = useAuth();

  return (
    <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs space-y-6">
      <h3 className="text-base font-bold text-[#25233A] pb-3 border-b border-[#EAE9F1]">
        Profile Information
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
          <span className="text-[10px] text-[#747287] uppercase font-bold">Full Name</span>
          <p className="text-sm font-bold text-[#25233A]">{user?.name || 'Customer'}</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
          <span className="text-[10px] text-[#747287] uppercase font-bold">Email Address</span>
          <p className="text-sm font-bold text-[#25233A]">{user?.email}</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
          <span className="text-[10px] text-[#747287] uppercase font-bold">Account Role</span>
          <p className="text-sm font-bold text-[#6655C8] capitalize">
            {user?.role?.toLowerCase() || 'Customer'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
          <span className="text-[10px] text-[#747287] uppercase font-bold">Member Since</span>
          <p className="text-sm font-bold text-[#25233A]">
            {user?.createdAt ? formatDate(user.createdAt) : 'November 2026'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CustomerAccountPage() {
  useDocumentTitle('My Account • Kade Ceylon', 'Manage your orders, returns, wishlist, and profile on Kade Ceylon.');

  return (
    <div className="space-y-8 pb-16">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight">
          Customer Portal
        </h1>
        <p className="text-xs text-[#747287] mt-1">
          Manage your shipments, return requests, saved items, and settings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Navigation Sidebar (3 Cols) */}
        <aside className="lg:col-span-3 bg-white rounded-3xl border border-[#EAE9F1] p-4 shadow-xs space-y-1 text-xs">
          <NavLink
            to="/account/orders"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-4 py-3 rounded-2xl font-bold transition-colors ${
                isActive
                  ? 'bg-[#F3F0FF] text-[#6655C8]'
                  : 'text-[#747287] hover:bg-[#F8F8FC] hover:text-[#25233A]'
              }`
            }
          >
            <Package className="w-4 h-4" />
            <span>My Orders & Shipments</span>
          </NavLink>

          <NavLink
            to="/customer/returns"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-4 py-3 rounded-2xl font-bold transition-colors ${
                isActive
                  ? 'bg-[#F3F0FF] text-[#6655C8]'
                  : 'text-[#747287] hover:bg-[#F8F8FC] hover:text-[#25233A]'
              }`
            }
          >
            <RefreshCw className="w-4 h-4" />
            <span>Return Order Requests</span>
          </NavLink>

          <NavLink
            to="/account/wishlist"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-4 py-3 rounded-2xl font-bold transition-colors ${
                isActive
                  ? 'bg-[#F3F0FF] text-[#6655C8]'
                  : 'text-[#747287] hover:bg-[#F8F8FC] hover:text-[#25233A]'
              }`
            }
          >
            <Heart className="w-4 h-4" />
            <span>Saved Wishlist</span>
          </NavLink>

          <NavLink
            to="/account/profile"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-4 py-3 rounded-2xl font-bold transition-colors ${
                isActive
                  ? 'bg-[#F3F0FF] text-[#6655C8]'
                  : 'text-[#747287] hover:bg-[#F8F8FC] hover:text-[#25233A]'
              }`
            }
          >
            <User className="w-4 h-4" />
            <span>Account Profile</span>
          </NavLink>
        </aside>

        {/* Right Content Area (9 Cols) */}
        <section className="lg:col-span-9">
          <Routes>
            <Route index element={<CustomerOrdersList />} />
            <Route path="orders" element={<CustomerOrdersList />} />
            <Route path="orders/:id" element={<OrderDetailsView />} />
            <Route path="wishlist" element={<CustomerWishlistView />} />
            <Route path="profile" element={<CustomerProfileView />} />
          </Routes>
        </section>
      </div>
    </div>
  );
}
