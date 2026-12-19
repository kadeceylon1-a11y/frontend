import { useState, useEffect, useCallback } from 'react';
import {
  Wallet,
  Search,
  RefreshCw,
  Sliders,
  DollarSign,
  TrendingUp,
  Truck,
  Building2,
  CheckCircle2,
  AlertCircle,
  FileText,
  X,
  PlusCircle,
  MinusCircle,
  ArrowRight,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';
import AdminFinanceNav from './AdminFinanceNav.jsx';

export default function AdminSellerWalletsView({ onShowToast }) {
  const [wallets, setWallets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Drawer & Modal State
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [sellerDetails, setSellerDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Adjustment Modal
  const [adjustmentModalOpen, setAdjustmentModalOpen] = useState(false);
  const [adjustmentTarget, setAdjustmentTarget] = useState(null);
  const [adjType, setAdjType] = useState('CREDIT');
  const [adjAmount, setAdjAmount] = useState('');
  const [adjReason, setAdjReason] = useState('');
  const [adjSubmitting, setAdjSubmitting] = useState(false);

  const fetchWallets = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = { page, limit: 15 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'ALL') params.status = statusFilter;

      const res = await adminService.listSellerWallets(params);
      setWallets(res.data?.wallets || []);
      setSummary(res.data?.summary || null);
      setPagination(res.data?.pagination || { page: 1, limit: 15, total: 0, pages: 1 });
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to load seller wallets', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, onShowToast]);

  useEffect(() => {
    fetchWallets(1);
  }, [fetchWallets]);

  const openSellerDrawer = async (seller) => {
    setSelectedSeller(seller);
    setLoadingDetails(true);
    try {
      const data = await adminService.getSellerWalletDetails(seller.sellerId);
      setSellerDetails(data);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to load seller wallet details', 'error');
    } finally {
      setLoadingDetails(false);
    }
  };

  const openAdjustmentModal = (seller) => {
    setAdjustmentTarget(seller);
    setAdjType('CREDIT');
    setAdjAmount('');
    setAdjReason('');
    setAdjustmentModalOpen(true);
  };

  const handleCreateAdjustment = async (e) => {
    e.preventDefault();
    if (!adjAmount || isNaN(adjAmount) || Number(adjAmount) <= 0) {
      onShowToast?.('Please enter a valid positive adjustment amount', 'error');
      return;
    }
    if (!adjReason.trim()) {
      onShowToast?.('Please provide an authoritative reason for this ledger adjustment', 'error');
      return;
    }

    try {
      setAdjSubmitting(true);
      await adminService.createFinancialAdjustment({
        sellerId: adjustmentTarget.sellerId,
        type: adjType,
        amount: Number(adjAmount),
        account: 'SELLER_PAYABLE',
        reason: adjReason.trim()
      });

      onShowToast?.(`Ledger adjustment of ${formatLKR(Number(adjAmount))} posted successfully!`, 'success');
      setAdjustmentModalOpen(false);
      fetchWallets(pagination.page);
      if (selectedSeller && selectedSeller.sellerId === adjustmentTarget.sellerId) {
        openSellerDrawer(adjustmentTarget);
      }
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to post adjustment', 'error');
    } finally {
      setAdjSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminFinanceNav />

      {/* Header and Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-black text-[#25233A] tracking-tight">
              Seller Wallets & Balances
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Authoritative Balances
            </span>
          </div>
          <p className="text-xs text-[#747287]">
            Real-time merchant balances calculated strictly from append-only ledger entries.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => fetchWallets(pagination.page)}
            disabled={loading}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#25233A] hover:bg-[#F3F0FF] transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#6655C8] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Aggregate KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Total Seller Payable
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-[#25233A] font-mono">
            {formatLKR(summary?.totalAvailableBalance || 0)}
          </div>
          <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
            Net balance owed to marketplace merchants
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Pending Fulfillment
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-[#25233A] font-mono">
            {formatLKR(summary?.totalPendingBalance || 0)}
          </div>
          <span className="text-[10px] text-amber-700 font-semibold mt-1 block">
            In escrow awaiting order delivery
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Total Settled Payouts
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-[#25233A] font-mono">
            {formatLKR(summary?.totalSettledAllTime || 0)}
          </div>
          <span className="text-[10px] text-[#747287] font-semibold mt-1 block">
            Historically disbursed to bank accounts
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Active Merchants
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-[#25233A]">
            {summary?.activeSellersCount || wallets.length}
          </div>
          <span className="text-[10px] text-[#747287] font-semibold mt-1 block">
            Registered marketplace sellers
          </span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#747287]" />
          <input
            type="text"
            placeholder="Search seller by store, owner, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold text-[#25233A] border border-[#DCD6F5] rounded-xl px-3 py-2 bg-white focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="APPROVED">Active (Approved)</option>
            <option value="PENDING">Pending Verification</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      {/* Wallets Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCD6F5] bg-[#F8F8FC] text-[11px] font-bold uppercase tracking-wider text-[#747287]">
                <th className="py-3 px-4">Merchant Store</th>
                <th className="py-3 px-4 text-right">Available Balance</th>
                <th className="py-3 px-4 text-right">Pending Balance</th>
                <th className="py-3 px-4 text-right">Gross Sales</th>
                <th className="py-3 px-4 text-right">Courier Reimbursements</th>
                <th className="py-3 px-4 text-right">Total Settled</th>
                <th className="py-3 px-4 text-center">Bank KYC</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F0FF] text-xs">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-[#747287]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                    Calculating authoritative merchant balances...
                  </td>
                </tr>
              ) : wallets.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-[#747287]">
                    <Wallet className="w-8 h-8 mx-auto text-[#DCD6F5] mb-2" />
                    No merchant wallets found matching the criteria.
                  </td>
                </tr>
              ) : (
                wallets.map((w) => {
                  const hasBank = !!(w.bankAccount?.accountNumber || w.bankDetails?.accountNumber);
                  return (
                    <tr key={w.sellerId} className="hover:bg-[#F3F0FF]/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#25233A]">{w.storeName}</div>
                        <div className="text-[10px] text-[#747287]">{w.ownerName || w.email}</div>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span className="font-black font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                          {formatLKR(w.availableBalance || 0)}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap font-mono text-[#747287]">
                        {formatLKR(w.pendingBalance || 0)}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap font-mono font-medium text-[#25233A]">
                        {formatLKR(w.grossProductSales || 0)}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap font-mono text-[#6655C8]">
                        {formatLKR(w.courierReimbursements || 0)}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap font-mono text-[#747287]">
                        {formatLKR(w.settledToDate || 0)}
                      </td>

                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {hasBank ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Missing
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            onClick={() => openSellerDrawer(w)}
                            className="p-1.5 rounded-lg text-[#6655C8] hover:bg-[#F3F0FF] transition-colors"
                            title="View Statement & Breakdown"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openAdjustmentModal(w)}
                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors"
                            title="Post Ledger Adjustment"
                          >
                            <Sliders className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-[#DCD6F5] bg-[#F8F8FC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
          <div className="text-[#747287]">
            Showing page <span className="font-bold text-[#25233A]">{pagination.page}</span> of{' '}
            <span className="font-bold text-[#25233A]">{pagination.pages || 1}</span> ({pagination.total} merchants)
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => fetchWallets(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-semibold text-[#25233A]">{pagination.page}</span>
            <button
              onClick={() => fetchWallets(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Seller Statement Drawer */}
      {selectedSeller && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col overflow-y-auto">
            <div className="p-5 border-b border-[#DCD6F5] flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h3 className="font-black text-[#25233A] text-base">
                  {selectedSeller.storeName}
                </h3>
                <p className="text-xs text-[#747287]">Authoritative Wallet Statement</p>
              </div>
              <button
                onClick={() => setSelectedSeller(null)}
                className="p-1.5 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              {loadingDetails ? (
                <div className="py-16 text-center text-[#747287]">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                  Compiling detailed ledger breakdown...
                </div>
              ) : (
                <>
                  {/* Balance Formula Box */}
                  <div className="p-4 bg-[#F8F8FC] border border-[#DCD6F5] rounded-2xl space-y-3">
                    <span className="text-xs font-bold text-[#25233A] block uppercase tracking-wide">
                      Balance Reconciliation Equation
                    </span>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b border-[#F3F0FF]">
                        <span className="text-[#747287]">Gross Product Sales:</span>
                        <span className="font-mono font-bold text-[#25233A]">
                          + {formatLKR(sellerDetails?.breakdown?.grossSales || selectedSeller.grossProductSales || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#F3F0FF]">
                        <span className="text-[#747287]">Platform Commission Deducted:</span>
                        <span className="font-mono font-bold text-rose-700">
                          - {formatLKR(sellerDetails?.breakdown?.commissionDeducted || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#F3F0FF]">
                        <span className="text-[#747287]">100% Courier Reimbursement:</span>
                        <span className="font-mono font-bold text-[#6655C8]">
                          + {formatLKR(sellerDetails?.breakdown?.courierReimbursement || selectedSeller.courierReimbursements || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#F3F0FF]">
                        <span className="text-[#747287]">Refund Deductions:</span>
                        <span className="font-mono font-bold text-rose-700">
                          - {formatLKR(sellerDetails?.breakdown?.refundDeductions || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#F3F0FF]">
                        <span className="text-[#747287]">Settlements Disbursed:</span>
                        <span className="font-mono font-bold text-[#747287]">
                          - {formatLKR(sellerDetails?.breakdown?.settlementsDisbursed || selectedSeller.settledToDate || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 text-sm font-black text-[#25233A]">
                        <span>Available Balance:</span>
                        <span className="font-mono text-emerald-700">
                          {formatLKR(sellerDetails?.breakdown?.availableBalance || selectedSeller.availableBalance || 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bank Account Details */}
                  <div className="p-4 bg-white border border-[#DCD6F5] rounded-2xl space-y-2">
                    <span className="text-xs font-bold text-[#25233A] block uppercase tracking-wide">
                      Registered Bank Account
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[#747287] block text-[10px]">Bank Name</span>
                        <span className="font-semibold text-[#25233A]">
                          {selectedSeller.bankAccount?.bankName || selectedSeller.bankDetails?.bankName || 'Not Provided'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#747287] block text-[10px]">Branch</span>
                        <span className="font-semibold text-[#25233A]">
                          {selectedSeller.bankAccount?.branchName || selectedSeller.bankDetails?.branchName || '-'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#747287] block text-[10px]">Account Number</span>
                        <span className="font-mono font-semibold text-[#25233A]">
                          {selectedSeller.bankAccount?.accountNumber || selectedSeller.bankDetails?.accountNumber || '-'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#747287] block text-[10px]">Account Holder</span>
                        <span className="font-semibold text-[#25233A]">
                          {selectedSeller.bankAccount?.accountHolderName || selectedSeller.bankDetails?.accountHolderName || '-'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Recent Ledger Entries for this Seller */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#25233A] block uppercase tracking-wide">
                      Recent Ledger Transactions
                    </span>
                    {sellerDetails?.recentTransactions?.length === 0 ? (
                      <div className="text-xs text-[#747287] p-3 text-center border border-dashed border-[#DCD6F5] rounded-xl">
                        No transactions recorded for this seller.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#F3F0FF] border border-[#DCD6F5] rounded-xl overflow-hidden text-xs">
                        {sellerDetails?.recentTransactions?.map((t) => (
                          <div key={t._id} className="p-3 flex items-center justify-between hover:bg-[#F8F8FC]">
                            <div className="space-y-0.5">
                              <span className="font-bold text-[#25233A]">{t.type}</span>
                              <div className="text-[10px] text-[#747287]">{t.description || '-'}</div>
                            </div>
                            <div className="text-right">
                              <span
                                className={`font-mono font-bold ${
                                  t.direction === 'CREDIT' ? 'text-emerald-700' : 'text-rose-700'
                                }`}
                              >
                                {t.direction === 'CREDIT' ? '+' : '-'} {formatLKR(t.amount)}
                              </span>
                              <div className="text-[10px] text-[#747287]">
                                {new Date(t.createdAt).toLocaleDateString('en-GB')}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="p-4 border-t border-[#DCD6F5] bg-[#F8F8FC] flex justify-between items-center">
              <button
                onClick={() => {
                  setSelectedSeller(null);
                  openAdjustmentModal(selectedSeller);
                }}
                className="inline-flex items-center space-x-1.5 px-3 py-2 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs font-bold hover:bg-amber-100 transition-colors"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Post Adjustment</span>
              </button>
              <button
                onClick={() => setSelectedSeller(null)}
                className="px-4 py-2 bg-white border border-[#DCD6F5] text-[#25233A] rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Adjustment Modal */}
      {adjustmentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#DCD6F5] shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F0FF] pb-3">
              <div className="flex items-center space-x-2">
                <Sliders className="w-5 h-5 text-[#6655C8]" />
                <h3 className="font-bold text-sm text-[#25233A]">
                  Post Financial Ledger Adjustment
                </h3>
              </div>
              <button
                onClick={() => setAdjustmentModalOpen(false)}
                className="p-1 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAdjustment} className="space-y-4 text-xs">
              <div className="p-3 bg-[#F8F8FC] rounded-2xl border border-[#DCD6F5]">
                <span className="text-[10px] text-[#747287] uppercase font-bold block">Target Merchant</span>
                <span className="font-bold text-sm text-[#25233A]">{adjustmentTarget?.storeName}</span>
                <span className="text-[11px] text-[#747287] block font-mono">
                  Available Balance: {formatLKR(adjustmentTarget?.availableBalance || 0)}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                  Adjustment Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjType('CREDIT')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-1.5 ${
                      adjType === 'CREDIT'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-white text-[#747287] border-[#DCD6F5]'
                    }`}
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Credit (+) Merchant</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjType('DEBIT')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-1.5 ${
                      adjType === 'DEBIT'
                        ? 'bg-rose-50 text-rose-800 border-rose-300'
                        : 'bg-white text-[#747287] border-[#DCD6F5]'
                    }`}
                  >
                    <MinusCircle className="w-3.5 h-3.5" />
                    <span>Debit (-) Merchant</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                  Adjustment Amount (LKR)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="e.g. 500.00"
                  value={adjAmount}
                  onChange={(e) => setAdjAmount(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                  Mandatory Audit Reason / Memo
                </label>
                <textarea
                  rows="3"
                  placeholder="Explain reason for manual correction or settlement reconciliation..."
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
                  required
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-[11px] flex items-start space-x-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Adjustments create a permanent, append-only entry on the financial ledger and update the merchant's authoritative payable balance immediately.
                </span>
              </div>

              <div className="pt-3 border-t border-[#F3F0FF] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setAdjustmentModalOpen(false)}
                  className="px-4 py-2 border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#747287] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjSubmitting}
                  className="px-4 py-2 bg-[#6655C8] text-white rounded-xl text-xs font-bold hover:bg-[#5544B5] disabled:opacity-50 transition-colors"
                >
                  {adjSubmitting ? 'Posting...' : 'Post Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
