import { useState, useEffect, useCallback } from 'react';
import {
  Receipt,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  RefreshCw,
  Eye,
  ShieldCheck,
  FileSpreadsheet,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';
import AdminFinanceNav from './AdminFinanceNav.jsx';

const TRANSACTION_TYPES = [
  'ALL',
  'PAYMENT_IN',
  'COMMISSION_EARNED',
  'SELLER_PAYABLE_CREDIT',
  'COURIER_REIMBURSEMENT_CREDIT',
  'SETTLEMENT_PAYOUT_DEBIT',
  'REFUND_SELLER_DEBIT',
  'REFUND_COMMISSION_REVERSAL',
  'REFUND_CUSTOMER_CREDIT',
  'ADJUSTMENT_CREDIT',
  'ADJUSTMENT_DEBIT',
  'DISPUTE_HOLD_DEBIT',
  'DISPUTE_RELEASE_CREDIT'
];

const ACCOUNTS = [
  'ALL',
  'PLATFORM_COMMISSION',
  'PLATFORM_ESCROW',
  'SELLER_PAYABLE',
  'COURIER_PAYABLE',
  'GATEWAY_CLEARING',
  'DISPUTE_RESERVE'
];

export default function AdminFinancialLedgerView({ onShowToast }) {
  const [entries, setEntries] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [type, setType] = useState('ALL');
  const [account, setAccount] = useState('ALL');
  const [direction, setDirection] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchLedger = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 20
      };
      if (search.trim()) params.search = search.trim();
      if (type !== 'ALL') params.type = type;
      if (account !== 'ALL') params.account = account;
      if (direction !== 'ALL') params.direction = direction;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await adminService.listFinancialLedger(params);
      setEntries(res.data?.entries || []);
      setPagination(res.data?.pagination || { page: 1, limit: 20, total: 0, pages: 1 });
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to load ledger', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, type, account, direction, startDate, endDate, onShowToast]);

  useEffect(() => {
    fetchLedger(1);
  }, [fetchLedger]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchLedger(newPage);
    }
  };

  const formatTimestamp = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('en-GB', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getTypeBadge = (entryType) => {
    switch (entryType) {
      case 'PAYMENT_IN':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'COMMISSION_EARNED':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'SELLER_PAYABLE_CREDIT':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'COURIER_REIMBURSEMENT_CREDIT':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'SETTLEMENT_PAYOUT_DEBIT':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'REFUND_SELLER_DEBIT':
      case 'REFUND_CUSTOMER_CREDIT':
      case 'REFUND_COMMISSION_REVERSAL':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'ADJUSTMENT_CREDIT':
      case 'ADJUSTMENT_DEBIT':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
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
              Transaction Ledger
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3 h-3 mr-1" />
              Append-Only Immutable
            </span>
          </div>
          <p className="text-xs text-[#747287]">
            Complete double-entry accounting records. Every platform credit and debit is mathematically tracked and sealed.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => fetchLedger(pagination.page)}
            disabled={loading}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#25233A] hover:bg-[#F3F0FF] transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#6655C8] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#747287]" />
            <input
              type="text"
              placeholder="Search reference, order, description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
            />
          </div>

          {/* Type Filter */}
          <div className="flex items-center space-x-1.5 border border-[#DCD6F5] rounded-xl px-2.5 py-1.5 bg-white">
            <Filter className="w-3.5 h-3.5 text-[#6655C8]" />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full text-xs font-semibold text-[#25233A] bg-transparent focus:outline-none"
            >
              {TRANSACTION_TYPES.map((t) => (
                <option key={t} value={t}>
                  Type: {t}
                </option>
              ))}
            </select>
          </div>

          {/* Account Filter */}
          <div className="flex items-center space-x-1.5 border border-[#DCD6F5] rounded-xl px-2.5 py-1.5 bg-white">
            <Receipt className="w-3.5 h-3.5 text-[#6655C8]" />
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="w-full text-xs font-semibold text-[#25233A] bg-transparent focus:outline-none"
            >
              {ACCOUNTS.map((a) => (
                <option key={a} value={a}>
                  Account: {a}
                </option>
              ))}
            </select>
          </div>

          {/* Direction Filter */}
          <div className="flex items-center space-x-1.5 border border-[#DCD6F5] rounded-xl px-2.5 py-1.5 bg-white">
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="w-full text-xs font-semibold text-[#25233A] bg-transparent focus:outline-none"
            >
              <option value="ALL">Direction: All</option>
              <option value="CREDIT">Credits (+)</option>
              <option value="DEBIT">Debits (-)</option>
            </select>
          </div>
        </div>

        {/* Date Filter Row */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#F3F0FF] text-xs">
          <span className="text-[#747287] font-medium flex items-center">
            <Calendar className="w-3.5 h-3.5 text-[#6655C8] mr-1" />
            Date Filter:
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
          {(startDate || endDate || search || type !== 'ALL' || account !== 'ALL' || direction !== 'ALL') && (
            <button
              onClick={() => {
                setSearch('');
                setType('ALL');
                setAccount('ALL');
                setDirection('ALL');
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

      {/* Ledger Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCD6F5] bg-[#F8F8FC] text-[11px] font-bold uppercase tracking-wider text-[#747287]">
                <th className="py-3 px-4">Date & Time (SLST)</th>
                <th className="py-3 px-4">Transaction / Type</th>
                <th className="py-3 px-4">Account</th>
                <th className="py-3 px-4">Direction</th>
                <th className="py-3 px-4 text-right">Amount (LKR)</th>
                <th className="py-3 px-4">Order / Reference</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F0FF] text-xs">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#747287]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                    Loading authoritative ledger records...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#747287]">
                    <Receipt className="w-8 h-8 mx-auto text-[#DCD6F5] mb-2" />
                    No financial ledger entries found for the selected criteria.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => {
                  const isCredit = entry.direction === 'CREDIT';
                  return (
                    <tr key={entry._id} className="hover:bg-[#F3F0FF]/40 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap text-[#747287] font-mono text-[11px]">
                        {formatTimestamp(entry.createdAt)}
                      </td>

                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getTypeBadge(entry.type)}`}>
                            {entry.type}
                          </span>
                          <div className="text-[11px] font-mono text-[#747287] truncate max-w-xs">
                            {entry.description || '-'}
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap font-medium text-[#25233A]">
                        <span className="px-2 py-0.5 rounded-md bg-gray-100 text-[10px] text-gray-700 font-mono">
                          {entry.account}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            isCredit
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <ArrowUpRight className="w-3 h-3 text-rose-600" />
                          )}
                          <span>{entry.direction}</span>
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-right font-black font-mono">
                        <span className={isCredit ? 'text-emerald-700' : 'text-rose-700'}>
                          {isCredit ? '+' : '-'} {formatLKR(entry.amount)}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-[11px]">
                        {entry.orderNumber ? (
                          <div className="font-semibold text-[#6655C8]">
                            #{entry.orderNumber}
                          </div>
                        ) : entry.referenceId ? (
                          <div className="text-[#747287] font-mono text-[10px]">
                            Ref: {entry.referenceId.slice(0, 10)}...
                          </div>
                        ) : (
                          <span className="text-[#747287]">-</span>
                        )}
                        {entry.seller && (
                          <div className="text-[10px] text-[#747287]">
                            {entry.seller.storeName || entry.seller.email || 'Seller'}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => setSelectedEntry(entry)}
                          className="p-1.5 rounded-lg text-[#6655C8] hover:bg-[#F3F0FF] transition-colors"
                          title="View Ledger Entry Audit"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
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
            <span className="font-bold text-[#25233A]">{pagination.pages || 1}</span> ({pagination.total} total records)
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-semibold text-[#25233A]">{pagination.page}</span>
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Ledger Entry Detail Modal */}
      {selectedEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#DCD6F5] shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F0FF] pb-3">
              <div className="flex items-center space-x-2">
                <Receipt className="w-5 h-5 text-[#6655C8]" />
                <h3 className="font-bold text-sm text-[#25233A]">
                  Ledger Entry Audit Record
                </h3>
              </div>
              <button
                onClick={() => setSelectedEntry(null)}
                className="p-1 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-[#F8F8FC] rounded-2xl border border-[#DCD6F5]/60">
                <div>
                  <span className="text-[#747287] block text-[10px] uppercase font-bold">Transaction Type</span>
                  <span className="font-bold text-[#25233A]">{selectedEntry.type}</span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px] uppercase font-bold">Target Account</span>
                  <span className="font-bold text-[#25233A]">{selectedEntry.account}</span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px] uppercase font-bold">Direction</span>
                  <span className={`font-bold ${selectedEntry.direction === 'CREDIT' ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {selectedEntry.direction}
                  </span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px] uppercase font-bold">Authoritative Amount</span>
                  <span className="font-bold text-sm text-[#25233A] font-mono">
                    {formatLKR(selectedEntry.amount)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div>
                  <span className="text-[#747287] block text-[10px] uppercase font-bold">Description / Memo</span>
                  <p className="text-[#25233A] bg-white p-2.5 rounded-xl border border-[#DCD6F5]">
                    {selectedEntry.description || 'No memo recorded.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[#747287] block text-[10px] uppercase font-bold">Ledger ID</span>
                    <span className="font-mono text-[10px] text-[#25233A] break-all">{selectedEntry._id}</span>
                  </div>
                  <div>
                    <span className="text-[#747287] block text-[10px] uppercase font-bold">Idempotency Key</span>
                    <span className="font-mono text-[10px] text-[#747287] break-all">
                      {selectedEntry.idempotencyKey || 'N/A'}
                    </span>
                  </div>
                </div>

                {selectedEntry.reversalOf && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-[11px]">
                    <span className="font-bold">Reversal Reference: </span>
                    Reverses transaction ID #{selectedEntry.reversalOf}
                  </div>
                )}

                <div className="p-3 bg-[#F3F0FF]/50 border border-[#DCD6F5] rounded-xl flex items-start space-x-2 text-[11px] text-[#747287]">
                  <ShieldCheck className="w-4 h-4 text-[#6655C8] shrink-0 mt-0.5" />
                  <span>
                    <strong>Append-Only Integrity Notice:</strong> This entry is permanently immured in the database ledger. No updates or deletions are permissible. To adjust, execute an offsetting balance entry.
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#F3F0FF] flex justify-end">
              <button
                onClick={() => setSelectedEntry(null)}
                className="px-4 py-1.5 bg-[#6655C8] text-white rounded-xl text-xs font-semibold hover:bg-[#5544B5] transition-colors"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
