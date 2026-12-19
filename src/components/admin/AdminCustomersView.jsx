import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Search,
  Filter,
  RefreshCw,
  Eye,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShoppingBag,
  CreditCard,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';
import AdminCustomerDetailsModal from './AdminCustomerDetailsModal.jsx';

export default function AdminCustomersView({ onShowToast }) {
  const [customers, setCustomers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [verifiedFilter, setVerifiedFilter] = useState('ALL');
  const [orderActivity, setOrderActivity] = useState('ALL');
  const [minSpent, setMinSpent] = useState('');
  const [maxSpent, setMaxSpent] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modals
  const [selectedCustomerData, setSelectedCustomerData] = useState(null);
  const [statusModalTarget, setStatusModalTarget] = useState(null);
  const [targetStatus, setTargetStatus] = useState('SUSPENDED');
  const [statusReason, setStatusReason] = useState('');
  const [submittingStatus, setSubmittingStatus] = useState(false);

  const fetchCustomers = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = { page, limit: 15 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (verifiedFilter !== 'ALL') params.verified = verifiedFilter;
      if (orderActivity === 'HAS_ORDERS') params.hasOrders = true;
      if (orderActivity === 'NO_ORDERS') params.hasOrders = false;
      if (minSpent) params.minSpent = minSpent;
      if (maxSpent) params.maxSpent = maxSpent;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const [res, stats] = await Promise.all([
        adminService.listAdminCustomers(params),
        adminService.getCustomerAnalytics().catch(() => null)
      ]);

      const customerList = res?.data?.customers || res?.customers || [];
      const paginationMeta = res?.meta || res?.data?.meta || { page: 1, limit: 15, total: 0, pages: 1 };

      setCustomers(customerList);
      setPagination(paginationMeta);
      if (stats) setAnalytics(stats?.data || stats);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, verifiedFilter, orderActivity, minSpent, maxSpent, startDate, endDate, onShowToast]);

  useEffect(() => {
    fetchCustomers(1);
  }, [fetchCustomers]);

  const openDetailsModal = async (customerId) => {
    try {
      const data = await adminService.getAdminCustomerDetails(customerId);
      setSelectedCustomerData(data);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to load customer profile details', 'error');
    }
  };

  const openStatusModal = (customer) => {
    setStatusModalTarget(customer);
    setTargetStatus(customer.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE');
    setStatusReason('');
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (targetStatus === 'SUSPENDED' && (!statusReason || statusReason.trim().length < 5)) {
      onShowToast?.('A mandatory suspension reason of at least 5 characters is required', 'error');
      return;
    }

    try {
      setSubmittingStatus(true);
      await adminService.updateAdminCustomerStatus(statusModalTarget._id, {
        status: targetStatus,
        reason: statusReason.trim() || undefined
      });

      onShowToast?.(`Customer account ${targetStatus === 'SUSPENDED' ? 'suspended' : 'reactivated'} successfully!`, 'success');
      setStatusModalTarget(null);
      if (selectedCustomerData && (selectedCustomerData.customer?._id === statusModalTarget._id || selectedCustomerData._id === statusModalTarget._id)) {
        openDetailsModal(statusModalTarget._id);
      }
      fetchCustomers(pagination.page);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to update account status', 'error');
    } finally {
      setSubmittingStatus(false);
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'ACTIVE':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'SUSPENDED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'INACTIVE':
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-black text-[#25233A] tracking-tight">
              Customer Management Command Centre
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Real Database Directory
            </span>
          </div>
          <p className="text-xs text-[#747287]">
            Monitor customer registrations, track lifetime spending, review delivery addresses and manage account statuses with immutable audit logs.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => fetchCustomers(pagination.page)}
            disabled={loading}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-white border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#25233A] hover:bg-[#F3F0FF] transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#6655C8] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Total Customers
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-[#25233A]">
            {analytics?.totalCustomers ?? pagination.total}
          </div>
          <span className="text-[10px] text-[#747287] font-semibold mt-1 block">
            {analytics?.newThisMonth || 0} registered this month
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Active Accounts
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-emerald-700">
            {analytics?.activeCustomers ?? 0}
          </div>
          <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
            Permitted full platform access
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Suspended Accounts
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-rose-700">
            {analytics?.suspendedCustomers ?? 0}
          </div>
          <span className="text-[10px] text-rose-700 font-semibold mt-1 block">
            Login and purchasing restricted
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Purchasing Customers
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-[#6655C8]">
            {analytics?.customersWithOrdersCount ?? 0}
          </div>
          <span className="text-[10px] text-[#747287] font-semibold mt-1 block">
            Have placed at least one order
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#747287]" />
            <input
              type="text"
              placeholder="Search by name, email, phone, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
            />
          </div>

          <div className="flex items-center space-x-1.5 border border-[#DCD6F5] rounded-xl px-2.5 py-1.5 bg-white">
            <Filter className="w-3.5 h-3.5 text-[#6655C8]" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs font-semibold text-[#25233A] bg-transparent focus:outline-none"
            >
              <option value="ALL">Status: All</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5 border border-[#DCD6F5] rounded-xl px-2.5 py-1.5 bg-white">
            <select
              value={orderActivity}
              onChange={(e) => setOrderActivity(e.target.value)}
              className="w-full text-xs font-semibold text-[#25233A] bg-transparent focus:outline-none"
            >
              <option value="ALL">Orders: All Customers</option>
              <option value="HAS_ORDERS">With Orders Only</option>
              <option value="NO_ORDERS">Zero Orders (Prospects)</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5 border border-[#DCD6F5] rounded-xl px-2.5 py-1.5 bg-white">
            <select
              value={verifiedFilter}
              onChange={(e) => setVerifiedFilter(e.target.value)}
              className="w-full text-xs font-semibold text-[#25233A] bg-transparent focus:outline-none"
            >
              <option value="ALL">Email: All</option>
              <option value="true">Verified Only</option>
              <option value="false">Unverified Only</option>
            </select>
          </div>
        </div>

        {/* Date & Spending Range Filter */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#F3F0FF] text-xs">
          <span className="text-[#747287] font-medium flex items-center">
            <Calendar className="w-3.5 h-3.5 text-[#6655C8] mr-1" />
            Registered:
          </span>
          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="text-xs px-2.5 py-1 rounded-xl border border-[#DCD6F5] bg-white text-[#25233A]"
            />
            <span className="text-[#747287]">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="text-xs px-2.5 py-1 rounded-xl border border-[#DCD6F5] bg-white text-[#25233A]"
            />
          </div>

          <span className="text-[#747287] font-medium flex items-center ml-2">
            Spend (Rs):
          </span>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              placeholder="Min"
              value={minSpent}
              onChange={(e) => setMinSpent(e.target.value)}
              className="w-20 text-xs px-2.5 py-1 rounded-xl border border-[#DCD6F5] bg-white text-[#25233A]"
            />
            <span className="text-[#747287]">to</span>
            <input
              type="number"
              placeholder="Max"
              value={maxSpent}
              onChange={(e) => setMaxSpent(e.target.value)}
              className="w-20 text-xs px-2.5 py-1 rounded-xl border border-[#DCD6F5] bg-white text-[#25233A]"
            />
          </div>

          {(startDate || endDate || search || statusFilter !== 'ALL' || verifiedFilter !== 'ALL' || orderActivity !== 'ALL' || minSpent || maxSpent) && (
            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
                setVerifiedFilter('ALL');
                setOrderActivity('ALL');
                setMinSpent('');
                setMaxSpent('');
                setStartDate('');
                setEndDate('');
              }}
              className="text-xs text-[#DC2626] font-semibold hover:underline ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Customer Directory Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCD6F5] bg-[#F8F8FC] text-[11px] font-bold uppercase tracking-wider text-[#747287]">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Orders</th>
                <th className="py-3 px-4 text-right">Lifetime Spend</th>
                <th className="py-3 px-4">Registered (SLST)</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F0FF] text-xs">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#747287]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                    Loading customer accounts...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#747287]">
                    <Users className="w-8 h-8 mx-auto text-[#DCD6F5] mb-2" />
                    No customers found matching the search criteria.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c._id} className="hover:bg-[#F3F0FF]/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#25233A]">{c.name}</div>
                      <div className="text-[10px] text-[#747287] font-mono">ID: {c._id}</div>
                    </td>

                    <td className="py-3 px-4 text-[11px]">
                      <div className="text-[#25233A]">{c.email}</div>
                      <div className="text-[#747287]">{c.phone || '-'}</div>
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(c.status)}`}>
                        {c.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap font-mono font-bold text-[#25233A]">
                      {c.totalOrders || 0}
                      <span className="text-[10px] text-[#747287] font-normal block">
                        {c.completedOrders || 0} delivered
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap font-mono font-black text-emerald-700">
                      {formatLKR(c.totalSpent || 0)}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-[11px] text-[#747287] font-mono">
                      {new Date(c.createdAt).toLocaleDateString('en-GB')}
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          onClick={() => openDetailsModal(c._id)}
                          className="p-1.5 rounded-lg text-[#6655C8] hover:bg-[#F3F0FF] transition-colors"
                          title="View Full Profile & History"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openStatusModal(c)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            c.status === 'ACTIVE'
                              ? 'text-rose-600 hover:bg-rose-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={c.status === 'ACTIVE' ? 'Suspend Customer Account' : 'Reactivate Account'}
                        >
                          {c.status === 'ACTIVE' ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-[#DCD6F5] bg-[#F8F8FC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
          <div className="text-[#747287]">
            Showing page <span className="font-bold text-[#25233A]">{pagination.page}</span> of{' '}
            <span className="font-bold text-[#25233A]">{pagination.pages || 1}</span> ({pagination.total} registered customers)
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => fetchCustomers(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-semibold text-[#25233A]">{pagination.page}</span>
            <button
              onClick={() => fetchCustomers(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Customer Full Profile Modal */}
      {selectedCustomerData && (
        <AdminCustomerDetailsModal
          customerData={selectedCustomerData}
          onClose={() => setSelectedCustomerData(null)}
          onOpenStatusModal={(cust) => {
            setSelectedCustomerData(null);
            openStatusModal(cust);
          }}
        />
      )}

      {/* Suspension / Status Modal */}
      {statusModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#DCD6F5] shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F0FF] pb-3">
              <div className="flex items-center space-x-2">
                {targetStatus === 'SUSPENDED' ? (
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                )}
                <h3 className="font-bold text-sm text-[#25233A]">
                  {targetStatus === 'SUSPENDED' ? 'Suspend Customer Account' : 'Reactivate Customer Account'}
                </h3>
              </div>
              <button
                onClick={() => setStatusModalTarget(null)}
                className="p-1 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
              <div className="p-3 bg-[#F8F8FC] rounded-2xl border border-[#DCD6F5] space-y-1">
                <span className="text-[10px] text-[#747287] uppercase font-bold block">Target Customer</span>
                <span className="font-bold text-sm text-[#25233A]">{statusModalTarget.name}</span>
                <span className="text-[11px] text-[#747287] block">{statusModalTarget.email}</span>
              </div>

              {targetStatus === 'SUSPENDED' && (
                <>
                  <div>
                    <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                      Mandatory Suspension Reason (Audit Log)
                    </label>
                    <textarea
                      rows="3"
                      placeholder="Specify rationale for suspending customer account..."
                      value={statusReason}
                      onChange={(e) => setStatusReason(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
                      required
                    />
                  </div>

                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-[11px] space-y-1">
                    <span className="font-bold block">Integrity Safeguards:</span>
                    <p className="leading-relaxed">
                      Suspension blocks customer sign-in and checkout. Historical orders, payments, refunds, and financial ledger records remain intact and will not be altered.
                    </p>
                  </div>
                </>
              )}

              {targetStatus === 'ACTIVE' && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-[11px]">
                  Reactivating will immediately restore the customer's ability to sign in, browse orders, and purchase from the marketplace.
                </div>
              )}

              <div className="pt-3 border-t border-[#F3F0FF] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setStatusModalTarget(null)}
                  className="px-4 py-2 border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#747287] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingStatus}
                  className={`px-4 py-2 text-white rounded-xl text-xs font-bold transition-colors ${
                    targetStatus === 'SUSPENDED'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {submittingStatus ? 'Updating...' : targetStatus === 'SUSPENDED' ? 'Confirm Suspension' : 'Reactivate Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
