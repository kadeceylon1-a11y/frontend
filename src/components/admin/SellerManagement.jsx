import { useState, useEffect } from 'react';
import {
  Store,
  Search,
  Filter,
  Eye,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Percent,
  SlidersHorizontal,
  Package,
  ShoppingBag,
  ExternalLink
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import SellerDetailsModal from './SellerDetailsModal.jsx';
import SellerKycReviewModal from './SellerKycReviewModal.jsx';
import SellerStatusDialog from './SellerStatusDialog.jsx';
import CommissionPolicyModal from './CommissionPolicyModal.jsx';

const STATUS_FILTERS = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Approved Active', value: 'APPROVED' },
  { label: 'Pending Review', value: 'PENDING_REVIEW' },
  { label: 'Under Review', value: 'UNDER_REVIEW' },
  { label: 'Docs Required', value: 'ADDITIONAL_INFORMATION_REQUIRED' },
  { label: 'Suspended', value: 'SUSPENDED' },
  { label: 'Rejected', value: 'REJECTED' }
];

const BUSINESS_TYPE_FILTERS = [
  { label: 'All Business Types', value: 'ALL' },
  { label: 'Individual', value: 'INDIVIDUAL' },
  { label: 'Sole Proprietorship', value: 'SOLE_PROPRIETORSHIP' },
  { label: 'Partnership', value: 'PARTNERSHIP' },
  { label: 'Private Limited', value: 'PRIVATE_LIMITED' }
];

export default function SellerManagement({ onShowToast }) {
  const [sellers, setSellers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [businessTypeFilter, setBusinessTypeFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal triggers
  const [selectedSellerForDetails, setSelectedSellerForDetails] = useState(null);
  const [selectedSellerForKyc, setSelectedSellerForKyc] = useState(null);
  const [selectedSellerForStatus, setSelectedSellerForStatus] = useState(null);
  const [showCommissionModal, setShowCommissionModal] = useState(false);

  const fetchSellers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listSellers({
        page: currentPage,
        limit: 10,
        search: search.trim() || undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        businessType: businessTypeFilter !== 'ALL' ? businessTypeFilter : undefined
      });
      setSellers(res.data?.sellers || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to load seller directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSellers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, statusFilter, businessTypeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchSellers();
  };

  const formatLkr = (amount) => {
    if (amount === undefined || amount === null) return 'LKR 0';
    return `LKR ${Number(amount).toLocaleString('en-US')}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Phase 4.1 Seller Engine
            </span>
            <span className="text-xs text-[#747287]">
              Total Merchants: {meta.total}
            </span>
          </div>
          <h1 className="text-xl font-extrabold text-[#25233A] tracking-tight mt-1">
            Seller Management & KYC Verification
          </h1>
          <p className="text-xs text-[#747287]">
            Directory search, KYC document inspection, status suspension/reactivation, and merchant compliance.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowCommissionModal(true)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-2xl bg-[#F3F0FF] text-[#6655C8] hover:bg-[#DCD6F5] border border-[#DCD6F5] text-xs font-bold transition-all shadow-2xs"
          >
            <Percent className="w-3.5 h-3.5" />
            <span>Commission Policy</span>
          </button>

          <button
            onClick={fetchSellers}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-2xl bg-white border border-[#DCD6F5] hover:bg-[#F3F0FF] text-[#747287] text-xs font-bold transition-all shadow-2xs"
            title="Refresh directory"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#6655C8]' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by store name, business email, phone, BRN, or seller ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-10 pr-20 py-2.5 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] focus:bg-white focus:border-[#6655C8] focus:outline-hidden transition-all text-[#25233A]"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#6655C8] text-white text-[11px] font-bold rounded-xl hover:bg-[#5846B7]"
            >
              Search
            </button>
          </form>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <div className="flex items-center space-x-1 px-3 py-1.5 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] text-xs">
              <Filter className="w-3.5 h-3.5 text-[#6655C8]" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent font-semibold text-[#25233A] focus:outline-hidden cursor-pointer"
              >
                {STATUS_FILTERS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Business Type Filter */}
            <div className="flex items-center space-x-1 px-3 py-1.5 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] text-xs">
              <Building2 className="w-3.5 h-3.5 text-[#6655C8]" />
              <select
                value={businessTypeFilter}
                onChange={(e) => {
                  setBusinessTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent font-semibold text-[#25233A] focus:outline-hidden cursor-pointer"
              >
                {BUSINESS_TYPE_FILTERS.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Seller Directory Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl shadow-xs overflow-hidden">
        {loading && sellers.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center space-y-2">
            <RefreshCw className="w-8 h-8 text-[#6655C8] animate-spin" />
            <span className="text-xs font-semibold text-[#747287]">Querying seller records...</span>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-rose-600 text-xs">{error}</div>
        ) : sellers.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Store className="w-10 h-10 text-[#DCD6F5] mx-auto" />
            <h3 className="text-sm font-bold text-[#25233A]">No Sellers Match Your Filter</h3>
            <p className="text-xs text-[#747287]">Try adjusting search keywords or clearing active filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8F8FC] border-b border-[#DCD6F5] text-[#747287] font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Merchant & Store</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">KYC / Registration</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Catalog / Orders</th>
                  <th className="py-3 px-4">Gross Sales</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE9F1] text-[#25233A]">
                {sellers.map((s) => {
                  const isApproved = s.status === 'APPROVED';
                  const isSuspended = s.status === 'SUSPENDED';
                  const isPending = s.status === 'PENDING_REVIEW' || s.status === 'UNDER_REVIEW';

                  return (
                    <tr key={s._id} className="hover:bg-[#F3F0FF]/30 transition-colors">
                      {/* Merchant & Store */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold flex items-center justify-center shrink-0">
                            {s.storeName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-extrabold text-[#25233A] text-xs flex items-center space-x-1.5">
                              <span>{s.storeName}</span>
                              {s.sellerIdNumber && (
                                <span className="font-mono text-[10px] text-[#747287]">
                                  ({s.sellerIdNumber})
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[#747287]">
                              Owner: {s.user?.name || 'N/A'} • /{s.storeSlug}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-4 text-[11px]">
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-1 text-[#25233A]">
                            <Mail className="w-3 h-3 text-[#747287]" />
                            <span className="truncate max-w-[150px]">{s.businessEmail}</span>
                          </div>
                          <div className="flex items-center space-x-1 text-[#747287]">
                            <Phone className="w-3 h-3" />
                            <span>{s.businessPhone}</span>
                          </div>
                        </div>
                      </td>

                      {/* KYC & Registration */}
                      <td className="py-3.5 px-4 text-[11px]">
                        <div className="space-y-0.5">
                          <div>
                            <span className="text-[#747287]">BRN:</span>{' '}
                            <span className="font-mono font-semibold">
                              {s.businessRegistrationNumber || 'Individual'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#747287]">NIC:</span>{' '}
                            <span className="font-mono">{s.maskedNicNumber || 'Pending'}</span>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isApproved
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isSuspended
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : isPending
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>

                      {/* Products & Orders */}
                      <td className="py-3.5 px-4 text-[11px]">
                        <div className="space-y-0.5">
                          <div className="font-semibold text-[#25233A]">
                            {s.productCount || 0} product(s)
                          </div>
                          <div className="text-[#747287]">{s.orderCount || 0} order(s)</div>
                        </div>
                      </td>

                      {/* Gross Sales */}
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-[#25233A] text-xs">
                          {formatLkr(s.salesSummary?.totalSales)}
                        </div>
                        <span className="text-[10px] text-emerald-600 font-semibold">
                          Earned: {formatLkr(s.salesSummary?.totalEarned)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {/* View Full Dossier */}
                          <button
                            onClick={() => setSelectedSellerForDetails(s._id)}
                            className="p-1.5 rounded-xl text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] transition-all"
                            title="View Full Profile Dossier"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Review KYC / Approval */}
                          <button
                            onClick={() => setSelectedSellerForKyc(s._id)}
                            className="px-2.5 py-1 rounded-xl bg-[#F3F0FF] text-[#6655C8] hover:bg-[#DCD6F5] text-[11px] font-bold transition-all flex items-center space-x-1"
                            title="Review KYC Documents"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>KYC</span>
                          </button>

                          {/* Suspend or Reactivate */}
                          <button
                            onClick={() => setSelectedSellerForStatus(s)}
                            className={`p-1.5 rounded-xl transition-all ${
                              isApproved
                                ? 'text-rose-600 hover:bg-rose-50'
                                : isSuspended
                                ? 'text-emerald-600 hover:bg-emerald-50'
                                : 'text-[#747287] hover:bg-[#F8F8FC]'
                            }`}
                            title={isApproved ? 'Suspend Seller Store' : 'Reactivate Seller Store'}
                          >
                            {isApproved ? (
                              <XCircle className="w-4 h-4" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Server-Side Pagination Bar */}
        {meta.totalPages > 1 && (
          <div className="p-4 border-t border-[#EAE9F1] bg-[#F8F8FC] flex items-center justify-between text-xs text-[#747287]">
            <span>
              Showing page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> ({meta.total} sellers)
            </span>
            <div className="flex items-center space-x-1">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-xl border border-[#DCD6F5] bg-white text-[#25233A] disabled:opacity-40 hover:bg-[#F3F0FF] transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={currentPage >= meta.totalPages}
                onClick={() => setCurrentPage((p) => Math.min(meta.totalPages, p + 1))}
                className="p-1.5 rounded-xl border border-[#DCD6F5] bg-white text-[#25233A] disabled:opacity-40 hover:bg-[#F3F0FF] transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals & Dialogs */}
      {selectedSellerForDetails && (
        <SellerDetailsModal
          sellerId={selectedSellerForDetails}
          onClose={() => setSelectedSellerForDetails(null)}
        />
      )}

      {selectedSellerForKyc && (
        <SellerKycReviewModal
          sellerId={selectedSellerForKyc}
          onClose={() => setSelectedSellerForKyc(null)}
          onSuccess={() => {
            fetchSellers();
            onShowToast?.('Seller KYC state updated successfully!', 'success');
          }}
          onShowToast={onShowToast}
        />
      )}

      {selectedSellerForStatus && (
        <SellerStatusDialog
          seller={selectedSellerForStatus}
          onClose={() => setSelectedSellerForStatus(null)}
          onSuccess={() => {
            fetchSellers();
          }}
          onShowToast={onShowToast}
        />
      )}

      {showCommissionModal && (
        <CommissionPolicyModal
          onClose={() => setShowCommissionModal(false)}
          onShowToast={onShowToast}
        />
      )}
    </div>
  );
}
