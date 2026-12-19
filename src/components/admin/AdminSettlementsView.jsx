import { useState, useEffect, useCallback } from 'react';
import {
  BadgeDollarSign,
  Search,
  RefreshCw,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpRight,
  Send,
  Building2,
  FileText,
  X,
  AlertCircle,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';
import AdminFinanceNav from './AdminFinanceNav.jsx';

const STATUS_FILTERS = ['ALL', 'PENDING', 'APPROVED', 'PROCESSING', 'PAID', 'REJECTED'];

export default function AdminSettlementsView({ onShowToast }) {
  const [settlements, setSettlements] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Create Settlement Modal
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [sellersList, setSellersList] = useState([]);
  const [selectedSellerId, setSelectedSellerId] = useState('');
  const [selectedSellerData, setSelectedSellerData] = useState(null);
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [genNotes, setGenNotes] = useState('');
  const [genSubmitting, setGenSubmitting] = useState(false);

  // Process / Pay Settlement Modal
  const [processModalOpen, setProcessModalOpen] = useState(false);
  const [activeSettlement, setActiveSettlement] = useState(null);
  const [paymentReference, setPaymentReference] = useState('');
  const [processNotes, setProcessNotes] = useState('');
  const [processSubmitting, setProcessSubmitting] = useState(false);

  // Settlement Details Drawer
  const [detailSettlement, setDetailSettlement] = useState(null);

  const fetchSettlements = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = { page, limit: 15 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'ALL') params.status = statusFilter;

      const res = await adminService.listAdminSettlements(params);
      setSettlements(res.data?.settlements || []);
      setPagination(res.data?.pagination || { page: 1, limit: 15, total: 0, pages: 1 });
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to load settlements', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, onShowToast]);

  useEffect(() => {
    fetchSettlements(1);
  }, [fetchSettlements]);

  // Load sellers when opening Generate modal
  const openGenerateModal = async () => {
    setGenerateModalOpen(true);
    setSelectedSellerId('');
    setSelectedSellerData(null);
    setPeriodStart(new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString().slice(0, 10));
    setPeriodEnd(new Date().toISOString().slice(0, 10));
    setGenNotes('');

    try {
      const res = await adminService.listSellerWallets({ limit: 100 });
      setSellersList(res.data?.wallets || []);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to load merchant wallets for settlement', 'error');
    }
  };

  const handleSellerSelect = (id) => {
    setSelectedSellerId(id);
    const found = sellersList.find((s) => s.sellerId === id);
    setSelectedSellerData(found || null);
  };

  const handleGenerateSettlement = async (e) => {
    e.preventDefault();
    if (!selectedSellerId) {
      onShowToast?.('Please select a merchant', 'error');
      return;
    }
    if (!selectedSellerData || (selectedSellerData.availableBalance || 0) <= 0) {
      onShowToast?.('Merchant has no available payable balance to settle', 'error');
      return;
    }
    if (!periodStart || !periodEnd) {
      onShowToast?.('Please select settlement period dates', 'error');
      return;
    }

    try {
      setGenSubmitting(true);
      await adminService.createAdminSettlement({
        sellerId: selectedSellerId,
        periodStart,
        periodEnd,
        notes: genNotes.trim() || undefined
      });

      onShowToast?.('Settlement batch generated successfully!', 'success');
      setGenerateModalOpen(false);
      fetchSettlements(1);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to generate settlement', 'error');
    } finally {
      setGenSubmitting(false);
    }
  };

  const handleApproveSettlement = async (settlement) => {
    try {
      await adminService.updateAdminSettlementStatus(settlement._id, {
        status: 'APPROVED',
        notes: 'Approved by administrator for bank disbursement'
      });
      onShowToast?.(`Settlement ${settlement.settlementReference} approved!`, 'success');
      fetchSettlements(pagination.page);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to approve settlement', 'error');
    }
  };

  const openProcessModal = (settlement) => {
    setActiveSettlement(settlement);
    setPaymentReference('');
    setProcessNotes('');
    setProcessModalOpen(true);
  };

  const handleProcessPayout = async (e) => {
    e.preventDefault();
    if (!paymentReference.trim()) {
      onShowToast?.('Bank payment reference / UTR number is mandatory', 'error');
      return;
    }

    try {
      setProcessSubmitting(true);
      await adminService.updateAdminSettlementStatus(activeSettlement._id, {
        status: 'PAID',
        paymentReference: paymentReference.trim(),
        notes: processNotes.trim() || undefined
      });

      onShowToast?.(`Settlement ${activeSettlement.settlementReference} marked as PAID!`, 'success');
      setProcessModalOpen(false);
      fetchSettlements(pagination.page);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to process payout', 'error');
    } finally {
      setProcessSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'APPROVED':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'PROCESSING':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'PAID':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'REJECTED':
      case 'CANCELLED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <AdminFinanceNav />

      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-black text-[#25233A] tracking-tight">
              Seller Settlement Management
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Weekly Bank Disbursements
            </span>
          </div>
          <p className="text-xs text-[#747287]">
            Generate, approve and disburse verified bank payouts to marketplace merchants. Over-settlement strictly prevented.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={openGenerateModal}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-[#6655C8] text-white rounded-xl text-xs font-bold hover:bg-[#5544B5] transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Settlement</span>
          </button>
          <button
            onClick={() => fetchSettlements(pagination.page)}
            disabled={loading}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-white border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#25233A] hover:bg-[#F3F0FF] transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#6655C8] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#747287]" />
          <input
            type="text"
            placeholder="Search reference, seller store, UTR..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === s
                  ? 'bg-[#6655C8] text-white shadow-xs'
                  : 'bg-white text-[#747287] border border-[#DCD6F5] hover:bg-[#F3F0FF]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Settlements Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCD6F5] bg-[#F8F8FC] text-[11px] font-bold uppercase tracking-wider text-[#747287]">
                <th className="py-3 px-4">Settlement Ref</th>
                <th className="py-3 px-4">Merchant Store</th>
                <th className="py-3 px-4">Period</th>
                <th className="py-3 px-4 text-right">Net Payout</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Payment Ref (UTR)</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F0FF] text-xs">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#747287]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                    Loading settlement batches...
                  </td>
                </tr>
              ) : settlements.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#747287]">
                    <BadgeDollarSign className="w-8 h-8 mx-auto text-[#DCD6F5] mb-2" />
                    No settlements found matching the criteria.
                  </td>
                </tr>
              ) : (
                settlements.map((s) => (
                  <tr key={s._id} className="hover:bg-[#F3F0FF]/40 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-bold font-mono text-[#25233A]">
                        {s.settlementReference}
                      </div>
                      <div className="text-[10px] text-[#747287]">
                        {new Date(s.createdAt).toLocaleDateString('en-GB')}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-[#25233A]">{s.seller?.storeName || 'Merchant'}</div>
                      <div className="text-[10px] text-[#747287]">
                        {s.bankDetails?.bankName} • {s.bankDetails?.accountNumber}
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-[11px] text-[#747287]">
                      {new Date(s.periodStart).toLocaleDateString('en-GB')} - {new Date(s.periodEnd).toLocaleDateString('en-GB')}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-right font-black font-mono text-emerald-700">
                      {formatLKR(s.netAmount || s.amount || 0)}
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(s.status)}`}>
                        {s.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-[#747287]">
                      {s.paymentReference || <span className="text-gray-400 italic">Not Disbursed</span>}
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          onClick={() => setDetailSettlement(s)}
                          className="p-1.5 rounded-lg text-[#6655C8] hover:bg-[#F3F0FF] transition-colors"
                          title="View Settlement Details"
                        >
                          <FileText className="w-4 h-4" />
                        </button>

                        {s.status === 'PENDING' && (
                          <button
                            onClick={() => handleApproveSettlement(s)}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Approve Settlement"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}

                        {(s.status === 'APPROVED' || s.status === 'PROCESSING') && (
                          <button
                            onClick={() => openProcessModal(s)}
                            className="p-1.5 rounded-lg text-[#6655C8] hover:bg-[#F3F0FF] transition-colors"
                            title="Record Bank Payout"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        )}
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
            <span className="font-bold text-[#25233A]">{pagination.pages || 1}</span> ({pagination.total} records)
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => fetchSettlements(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-semibold text-[#25233A]">{pagination.page}</span>
            <button
              onClick={() => fetchSettlements(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Generate Settlement Modal */}
      {generateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#DCD6F5] shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F0FF] pb-3">
              <div className="flex items-center space-x-2">
                <BadgeDollarSign className="w-5 h-5 text-[#6655C8]" />
                <h3 className="font-bold text-sm text-[#25233A]">
                  Generate Merchant Settlement Batch
                </h3>
              </div>
              <button
                onClick={() => setGenerateModalOpen(false)}
                className="p-1 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateSettlement} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                  Select Merchant
                </label>
                <select
                  value={selectedSellerId}
                  onChange={(e) => handleSellerSelect(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
                  required
                >
                  <option value="">-- Choose Merchant --</option>
                  {sellersList.map((s) => (
                    <option key={s.sellerId} value={s.sellerId}>
                      {s.storeName} (Available: {formatLKR(s.availableBalance || 0)})
                    </option>
                  ))}
                </select>
              </div>

              {selectedSellerData && (
                <div className="p-3 bg-[#F8F8FC] rounded-2xl border border-[#DCD6F5] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#747287]">Authoritative Available Balance:</span>
                    <span className="font-mono font-bold text-emerald-700">
                      {formatLKR(selectedSellerData.availableBalance || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#747287]">Bank:</span>
                    <span className="font-semibold text-[#25233A]">
                      {selectedSellerData.bankAccount?.bankName || selectedSellerData.bankDetails?.bankName || 'Missing Details'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#747287]">Account Number:</span>
                    <span className="font-mono font-semibold text-[#25233A]">
                      {selectedSellerData.bankAccount?.accountNumber || selectedSellerData.bankDetails?.accountNumber || 'N/A'}
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                    Period Start
                  </label>
                  <input
                    type="date"
                    value={periodStart}
                    onChange={(e) => setPeriodStart(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] bg-white text-[#25233A]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                    Period End
                  </label>
                  <input
                    type="date"
                    value={periodEnd}
                    onChange={(e) => setPeriodEnd(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] bg-white text-[#25233A]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                  Settlement Notes (Optional)
                </label>
                <textarea
                  rows="2"
                  placeholder="e.g. Weekly cycle payout batch..."
                  value={genNotes}
                  onChange={(e) => setGenNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
                />
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-[11px] flex items-start space-x-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  The system will calculate net product earnings + 100% courier reimbursement and verify that available balance is not exceeded.
                </span>
              </div>

              <div className="pt-3 border-t border-[#F3F0FF] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setGenerateModalOpen(false)}
                  className="px-4 py-2 border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#747287] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={genSubmitting || !selectedSellerData || (selectedSellerData?.availableBalance || 0) <= 0}
                  className="px-4 py-2 bg-[#6655C8] text-white rounded-xl text-xs font-bold hover:bg-[#5544B5] disabled:opacity-50 transition-colors"
                >
                  {genSubmitting ? 'Generating...' : 'Generate Settlement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Bank Payout Modal */}
      {processModalOpen && activeSettlement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#DCD6F5] shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F0FF] pb-3">
              <div className="flex items-center space-x-2">
                <Send className="w-5 h-5 text-[#6655C8]" />
                <h3 className="font-bold text-sm text-[#25233A]">
                  Disburse Bank Payout
                </h3>
              </div>
              <button
                onClick={() => setProcessModalOpen(false)}
                className="p-1 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleProcessPayout} className="space-y-4 text-xs">
              <div className="p-3 bg-[#F8F8FC] rounded-2xl border border-[#DCD6F5] space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#747287]">Settlement:</span>
                  <span className="font-mono font-bold text-[#25233A]">{activeSettlement.settlementReference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747287]">Merchant:</span>
                  <span className="font-semibold text-[#25233A]">{activeSettlement.seller?.storeName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747287]">Disbursement Amount:</span>
                  <span className="font-mono font-black text-emerald-700 text-sm">
                    {formatLKR(activeSettlement.netAmount || activeSettlement.amount || 0)}
                  </span>
                </div>
                <div className="pt-1 text-[11px] text-[#747287]">
                  Target: {activeSettlement.bankDetails?.bankName} ({activeSettlement.bankDetails?.accountNumber})
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                  Bank Payment Reference / UTR Number (Mandatory)
                </label>
                <input
                  type="text"
                  placeholder="e.g. SLT-BOC-20261124-8921"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                  Disbursement Notes
                </label>
                <textarea
                  rows="2"
                  placeholder="Additional transfer notes or bank branch confirmation..."
                  value={processNotes}
                  onChange={(e) => setProcessNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
                />
              </div>

              <div className="p-3 bg-[#F3F0FF] border border-[#DCD6F5] rounded-xl text-[#25233A] text-[11px]">
                Confirming payout will record an authoritative <span className="font-bold text-[#6655C8]">SETTLEMENT_PAYOUT_DEBIT</span> entry on the ledger, deducting the merchant's available balance and marking this batch as PAID.
              </div>

              <div className="pt-3 border-t border-[#F3F0FF] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setProcessModalOpen(false)}
                  className="px-4 py-2 border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#747287] hover:bg-[#F8F8FC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processSubmitting}
                  className="px-4 py-2 bg-[#6655C8] text-white rounded-xl text-xs font-bold hover:bg-[#5846B7] disabled:opacity-50 transition-colors"
                >
                  {processSubmitting ? 'Recording...' : 'Confirm & Disburse'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settlement Detail Modal */}
      {detailSettlement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#DCD6F5] shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F0FF] pb-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-[#6655C8]" />
                <h3 className="font-bold text-sm text-[#25233A]">
                  Settlement Batch Statement #{detailSettlement.settlementReference}
                </h3>
              </div>
              <button
                onClick={() => setDetailSettlement(null)}
                className="p-1 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-[#F8F8FC] rounded-2xl border border-[#DCD6F5]">
                <div>
                  <span className="text-[#747287] block text-[10px] uppercase font-bold">Status</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(detailSettlement.status)}`}>
                    {detailSettlement.status}
                  </span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px] uppercase font-bold">Net Payout Amount</span>
                  <span className="font-black text-sm text-emerald-700 font-mono">
                    {formatLKR(detailSettlement.netAmount || detailSettlement.amount || 0)}
                  </span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px] uppercase font-bold">Period</span>
                  <span className="font-medium text-[#25233A]">
                    {new Date(detailSettlement.periodStart).toLocaleDateString('en-GB')} - {new Date(detailSettlement.periodEnd).toLocaleDateString('en-GB')}
                  </span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px] uppercase font-bold">Payment Reference</span>
                  <span className="font-mono text-[#25233A]">
                    {detailSettlement.paymentReference || 'Pending Transfer'}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-white border border-[#DCD6F5] rounded-xl space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#747287]">Bank Destination Details</span>
                <div className="text-xs font-semibold text-[#25233A]">{detailSettlement.bankDetails?.bankName} ({detailSettlement.bankDetails?.branchName || 'Main'})</div>
                <div className="text-xs font-mono text-[#747287]">Account: {detailSettlement.bankDetails?.accountNumber}</div>
                <div className="text-xs text-[#747287]">Beneficiary: {detailSettlement.bankDetails?.accountHolderName || '-'}</div>
              </div>

              {detailSettlement.notes && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#747287]">Administrative Notes</span>
                  <p className="p-2 bg-[#F8F8FC] rounded-xl border border-[#DCD6F5] text-[#25233A]">
                    {detailSettlement.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#F3F0FF] flex justify-end">
              <button
                onClick={() => setDetailSettlement(null)}
                className="px-4 py-1.5 bg-[#6655C8] text-white rounded-xl text-xs font-semibold hover:bg-[#5544B5]"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
