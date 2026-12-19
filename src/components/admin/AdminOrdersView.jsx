import { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Store,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Truck,
  ArrowRight,
  Download
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import AdminOrderDetailsModal from './AdminOrderDetailsModal.jsx';
import { formatLKR, formatDateTime, downloadCsv } from '../../utils/formatters.js';

export default function AdminOrdersView({ onShowToast }) {
  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({
    TOTAL: 0,
    PENDING: 0,
    CONFIRMED: 0,
    PROCESSING: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    CANCELLED: 0,
    RETURNED: 0
  });
  const [meta, setMeta] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [courier, setCourier] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  // Selected Order for Modal
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 15
      };
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (paymentStatus) params.paymentStatus = paymentStatus;
      if (courier) params.courier = courier;
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;

      const res = await adminService.listOrders(params);
      setOrders(res.data?.orders || []);
      if (res.data?.counts) setCounts(res.data.counts);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to fetch orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, status, paymentStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPaymentStatus('');
    setCourier('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const handleExportCsv = () => {
    if (!orders.length) {
      onShowToast?.('No orders to export', 'error');
      return;
    }
    const headers = 'Order Number,Date,Customer,City,Sellers Count,Status,Payment,Grand Total (Cents)\n';
    const rows = orders.map((o) =>
      `"${o.orderNumber}","${o.createdAt}","${o.customerSnapshot?.name || o.customer?.name}","${o.shippingAddress?.city}","${o.sellerOrders?.length || 0}","${o.status}","${o.paymentStatus}","${o.grandTotal}"`
    ).join('\n');
    downloadCsv(`orders-export-${Date.now()}.csv`, headers + rows);
    onShowToast?.('Orders exported successfully');
  };

  const getStatusBadge = (s) => {
    switch (s) {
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
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#25233A] tracking-tight">
            Orders & Fulfilment Command Centre
          </h1>
          <p className="text-xs text-[#747287]">
            Global marketplace order supervision, multi-vendor parcel monitoring & lifecycle control
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-[#DCD6F5] text-[#25233A] hover:bg-[#F3F0FF] transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-[#6655C8]" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={fetchOrders}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] hover:bg-[#EBE5FF] transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Summary Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div
          onClick={() => { setStatus(''); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === ''
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === '' ? 'text-white/80' : 'text-[#747287]'}`}>
            All Orders
          </span>
          <span className="text-lg font-black">{counts.TOTAL}</span>
        </div>

        <div
          onClick={() => { setStatus('PENDING'); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'PENDING'
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'PENDING' ? 'text-white/80' : 'text-[#747287]'}`}>
            Pending
          </span>
          <span className="text-lg font-black text-amber-600">{counts.PENDING}</span>
        </div>

        <div
          onClick={() => { setStatus('CONFIRMED'); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'CONFIRMED'
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'CONFIRMED' ? 'text-white/80' : 'text-[#747287]'}`}>
            Confirmed
          </span>
          <span className="text-lg font-black text-[#6655C8]">{counts.CONFIRMED}</span>
        </div>

        <div
          onClick={() => { setStatus('PROCESSING'); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'PROCESSING'
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'PROCESSING' ? 'text-white/80' : 'text-[#747287]'}`}>
            Processing
          </span>
          <span className="text-lg font-black text-[#6655C8]">{counts.PROCESSING}</span>
        </div>

        <div
          onClick={() => { setStatus('SHIPPED'); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'SHIPPED'
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'SHIPPED' ? 'text-white/80' : 'text-[#747287]'}`}>
            In Transit
          </span>
          <span className="text-lg font-black text-[#6655C8]">{counts.SHIPPED}</span>
        </div>

        <div
          onClick={() => { setStatus('DELIVERED'); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'DELIVERED'
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'DELIVERED' ? 'text-white/80' : 'text-[#747287]'}`}>
            Delivered
          </span>
          <span className="text-lg font-black text-emerald-600">{counts.DELIVERED}</span>
        </div>

        <div
          onClick={() => { setStatus('CANCELLED'); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'CANCELLED'
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'CANCELLED' ? 'text-white/80' : 'text-[#747287]'}`}>
            Cancelled
          </span>
          <span className="text-lg font-black text-rose-600">{counts.CANCELLED}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-4 shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order #, Customer, Phone, SKU..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-[#FAF9FD]"
            />
          </div>

          <div>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-[#FAF9FD]"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">PENDING</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
              <option value="RETURNED">RETURNED</option>
            </select>
          </div>

          <div>
            <select
              value={paymentStatus}
              onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-[#FAF9FD]"
            >
              <option value="">All Payments</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="PENDING">PENDING</option>
              <option value="FAILED">FAILED</option>
              <option value="CANCELLED">CANCELLED</option>
              <option value="REFUNDED">REFUNDED</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-2 py-2 text-[11px] rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-[#FAF9FD]"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-2 py-2 text-[11px] rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-[#FAF9FD]"
            />
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2 text-xs font-bold bg-[#6655C8] text-white rounded-xl hover:bg-[#5645B2] transition-colors"
            >
              Apply Filter
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-2 text-xs font-semibold text-[#747287] hover:text-[#25233A] bg-[#F3F0FF] rounded-xl hover:bg-[#EBE5FF] transition-colors"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#25233A]">
            <thead className="bg-[#FAF9FD] border-b border-[#DCD6F5] text-[11px] font-bold text-[#747287] uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Order Ref</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Packages / Sellers</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5 text-right">Shipping</th>
                <th className="px-5 py-3.5 text-right">Grand Total</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F0FF]">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-16 text-center text-[#747287]">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#6655C8] border-t-transparent mb-2" />
                    <p>Loading marketplace orders...</p>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-16 text-center text-[#747287]">
                    <ShoppingBag className="w-10 h-10 text-[#DCD6F5] mx-auto mb-2" />
                    <p className="font-semibold text-sm text-[#25233A]">No orders found</p>
                    <p className="text-xs">Adjust your search criteria or date filters</p>
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id} className="hover:bg-[#FAF9FD] transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-[#25233A]">
                      <div className="flex items-center space-x-2">
                        <span>{o.orderNumber}</span>
                      </div>
                      <span className="text-[11px] text-[#747287] block font-sans font-normal">
                        {formatDateTime(o.createdAt)}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#25233A]">
                        {o.customerSnapshot?.name || o.customer?.name}
                      </p>
                      <p className="text-[11px] text-[#747287]">
                        {o.shippingAddress?.city}, {o.shippingAddress?.district}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                        <Store className="w-3 h-3" />
                        <span>{o.sellerOrders?.length || 1} {o.sellerOrders?.length === 1 ? 'Seller' : 'Sellers'}</span>
                      </span>
                      <p className="text-[10px] text-[#747287] mt-0.5 truncate max-w-[160px]">
                        {o.sellerOrders?.map((s) => s.storeName).join(', ')}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(o.status)}`}>
                        {o.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          o.paymentStatus === 'SUCCESS'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : o.paymentStatus === 'REFUNDED'
                            ? 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right font-medium text-emerald-700">
                      {formatLKR(o.shippingTotal || 0)}
                    </td>

                    <td className="px-5 py-4 text-right font-bold text-sm text-[#6655C8]">
                      {formatLKR(o.grandTotal)}
                    </td>

                    <td className="px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(o._id)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#EBE5FF] border border-[#DCD6F5] rounded-xl transition-colors shadow-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {meta.totalPages > 1 && (
          <div className="px-6 py-4 bg-[#FAF9FD] border-t border-[#DCD6F5] flex items-center justify-between text-xs text-[#747287]">
            <span>
              Showing Page {meta.page} of {meta.totalPages} ({meta.total} orders total)
            </span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                disabled={meta.page <= 1}
                onClick={() => setPage(meta.page - 1)}
                className="px-3 py-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#25233A] font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={meta.page >= meta.totalPages}
                onClick={() => setPage(meta.page + 1)}
                className="px-3 py-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#25233A] font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Details & Package Inspection Modal */}
      {selectedOrderId && (
        <AdminOrderDetailsModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
          onOrderUpdated={fetchOrders}
          onShowToast={onShowToast}
        />
      )}
    </div>
  );
}
