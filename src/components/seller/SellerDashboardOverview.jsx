import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import sellerPortalService from '../../services/sellerPortalService.js';
import { formatLKR, formatDate } from '../../utils/formatters.js';
import {
  DollarSign,
  TrendingUp,
  Package,
  ShoppingBag,
  RotateCcw,
  Boxes,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Truck,
  ArrowRight,
  PlusCircle,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  Wallet
} from 'lucide-react';

export default function SellerDashboardOverview() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await sellerPortalService.getDashboard();
      setData(response);
    } catch (err) {
      console.error('Failed to load seller dashboard:', err);
      setError(err.message || 'Unable to load seller metrics from backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-white rounded-3xl border border-[#EAE9F1] p-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white rounded-3xl border border-[#EAE9F1]" />
          ))}
        </div>
        <div className="h-64 bg-white rounded-3xl border border-[#EAE9F1]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-3xl border border-rose-200 p-8 text-center space-y-4 shadow-xs">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-base text-[#25233A]">Failed to Load Dashboard</h3>
        <p className="text-xs text-[#747287] max-w-md mx-auto">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#6655C8] text-white text-xs font-semibold hover:bg-[#5846B7] transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Loading</span>
        </button>
      </div>
    );
  }

  const {
    totalSales = 0,
    pendingEarnings = 0,
    availableEarnings = 0,
    paidSettlements = 0,
    totalProducts = 0,
    activeProducts = 0,
    lowStockProducts = 0,
    outOfStockProducts = 0,
    pendingOrders = 0,
    confirmedOrders = 0,
    processingOrders = 0,
    dispatchedOrders = 0,
    deliveredOrders = 0,
    cancelledOrders = 0,
    returnRequests = 0,
    recentOrders = [],
    salesTrend = [],
    alerts = []
  } = data || {};

  // Maximum value for SVG sales trend visualization
  const maxSalesInTrend = Math.max(...salesTrend.map((t) => t.sales || 0), 1000);

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Operations */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
              Merchant Operations Hub
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Active Store
            </span>
          </div>
          <p className="text-xs text-[#747287] mt-1.5 leading-relaxed">
            Direct-to-consumer merchant dispatch model. Zero platform commission on courier charges.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/seller/products/new"
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-[#6655C8] text-white text-xs font-bold hover:bg-[#5846B7] shadow-xs transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>List Product</span>
          </Link>

          <Link
            to="/seller/orders"
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] text-xs font-bold hover:bg-[#DCD6F5]/50 transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Fulfill Orders</span>
          </Link>
        </div>
      </div>

      {/* Critical Actionable Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alt, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-4 ${
                alt.type === 'OUT_OF_STOCK'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : alt.type === 'LOW_STOCK'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-[#F3F0FF] border-[#DCD6F5] text-[#25233A]'
              }`}
            >
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span className="font-semibold text-xs">{alt.message}</span>
              </div>
              <Link
                to={
                  alt.type === 'OUT_OF_STOCK' || alt.type === 'LOW_STOCK'
                    ? '/seller/inventory'
                    : '/seller/orders'
                }
                className="text-xs font-bold underline shrink-0 hover:opacity-80"
              >
                Resolve Now &rarr;
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#747287]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Gross Sales</span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-[#25233A]">
            {formatLKR(totalSales / 100)}
          </div>
          <p className="text-[11px] text-[#747287]">Total settled & confirmed orders</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#747287]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Available Earnings</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-emerald-700">
            {formatLKR(availableEarnings / 100)}
          </div>
          <p className="text-[11px] text-[#747287]">Ready for weekly bank settlement</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#747287]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pending Earnings</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-[#25233A]">
            {formatLKR(pendingEarnings / 100)}
          </div>
          <p className="text-[11px] text-[#747287]">In transit & 7-day hub return hold</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#747287]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Paid Payouts</span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-[#25233A]">
            {formatLKR(paidSettlements / 100)}
          </div>
          <p className="text-[11px] text-[#747287]">Transferred to verified bank account</p>
        </div>
      </div>

      {/* Operational Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/seller/orders?status=PROCESSING"
          className="bg-white rounded-3xl p-5 border border-[#EAE9F1] hover:border-[#DCD6F5] transition-all shadow-xs flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287] block">
              Pending Dispatch
            </span>
            <span className="text-2xl font-black text-[#25233A] mt-1 block">
              {processingOrders + confirmedOrders}
            </span>
            <span className="text-[11px] text-[#6655C8] font-medium">Assign couriers &rarr;</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/seller/inventory"
          className="bg-white rounded-3xl p-5 border border-[#EAE9F1] hover:border-[#DCD6F5] transition-all shadow-xs flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287] block">
              Low / Out of Stock
            </span>
            <span className="text-2xl font-black text-rose-600 mt-1 block">
              {lowStockProducts + outOfStockProducts}
            </span>
            <span className="text-[11px] text-[#747287]">Restock inventory &rarr;</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Boxes className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/seller/products"
          className="bg-white rounded-3xl p-5 border border-[#EAE9F1] hover:border-[#DCD6F5] transition-all shadow-xs flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287] block">
              Total Products
            </span>
            <span className="text-2xl font-black text-[#25233A] mt-1 block">
              {totalProducts}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium">
              {activeProducts} live on marketplace
            </span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/seller/returns"
          className="bg-white rounded-3xl p-5 border border-[#EAE9F1] hover:border-[#DCD6F5] transition-all shadow-xs flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287] block">
              Return Requests
            </span>
            <span className="text-2xl font-black text-[#25233A] mt-1 block">
              {returnRequests}
            </span>
            <span className="text-[11px] text-[#747287]">Hub inspection tracking &rarr;</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <RotateCcw className="w-5 h-5" />
          </div>
        </Link>
      </div>

      {/* 7-Day Sales Trend & Order Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EAE9F1]">
            <div>
              <h3 className="font-extrabold text-sm text-[#25233A]">7-Day Product Revenue</h3>
              <p className="text-[11px] text-[#747287]">Real merchant earnings across confirmed packages</p>
            </div>
            <span className="text-xs font-bold text-[#6655C8] bg-[#F3F0FF] px-2.5 py-1 rounded-full">
              LKR Daily
            </span>
          </div>

          {salesTrend.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#747287]">
              No sales records for the past 7 days.
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
                {salesTrend.map((trend, i) => {
                  const heightPercent = Math.min(100, Math.max(10, (trend.sales / maxSalesInTrend) * 100));
                  return (
                    <div key={i} className="flex flex-col items-center h-full justify-end group">
                      <div className="text-[9px] font-bold text-[#747287] mb-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {formatLKR(trend.sales / 100)}
                      </div>
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className="w-full max-w-[32px] bg-[#6655C8] group-hover:bg-[#5846B7] rounded-t-xl transition-all shadow-xs"
                      />
                      <span className="text-[10px] text-[#747287] mt-2 font-medium">
                        {trend.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Order Lifecycle Distribution */}
        <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h3 className="font-extrabold text-sm text-[#25233A]">Fulfillment Pipeline</h3>
            <p className="text-[11px] text-[#747287]">Suborder status breakdown</p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#F8F8FC]">
              <span className="text-[#747287] font-medium">Pending Confirmation</span>
              <span className="font-extrabold text-[#25233A]">{pendingOrders}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-amber-50 text-amber-900">
              <span className="font-medium">Confirmed / Processing</span>
              <span className="font-extrabold">{confirmedOrders + processingOrders}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#F3F0FF] text-[#25233A]">
              <span className="font-medium">Dispatched with Courier</span>
              <span className="font-extrabold">{dispatchedOrders}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-emerald-50 text-emerald-900">
              <span className="font-medium">Delivered to Customer</span>
              <span className="font-extrabold">{deliveredOrders}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-rose-50 text-rose-900">
              <span className="font-medium">Cancelled Suborders</span>
              <span className="font-extrabold">{cancelledOrders}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Suborders Table */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#EAE9F1]">
          <div>
            <h3 className="font-extrabold text-sm text-[#25233A]">Recent Store Suborders</h3>
            <p className="text-[11px] text-[#747287]">Direct seller package commitments</p>
          </div>
          <Link
            to="/seller/orders"
            className="text-xs font-bold text-[#6655C8] hover:text-[#5846B7] flex items-center space-x-1"
          >
            <span>All Orders</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#747287]">
            No recent orders received yet. Once customers purchase your items, packages will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8FC] text-[#747287] uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Order Ref</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Product Value</th>
                  <th className="px-4 py-3">Courier Reimbursement</th>
                  <th className="px-4 py-3">Net Earnings</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 rounded-r-xl text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE9F1]">
                {recentOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-[#F8F8FC] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#6655C8]">
                      {ord.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-[#747287]">
                      {formatDate(ord.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#25233A]">
                      {formatLKR((ord.subtotal || 0) / 100)}
                    </td>
                    <td className="px-4 py-3 text-emerald-600 font-medium">
                      +{formatLKR((ord.shippingCharge || 0) / 100)}
                    </td>
                    <td className="px-4 py-3 font-black text-[#25233A]">
                      {formatLKR(((ord.sellerEarnings || 0) + (ord.shippingCharge || 0)) / 100)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8]">
                        {ord.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to="/seller/orders"
                        className="text-xs font-semibold text-[#6655C8] hover:underline"
                      >
                        Manage &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
