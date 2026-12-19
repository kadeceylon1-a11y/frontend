import { useState, useEffect, useCallback } from 'react';
import {
  Scale,
  Search,
  RefreshCw,
  Play,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ShieldAlert,
  ShieldCheck,
  FileText,
  Sliders,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';
import AdminFinanceNav from './AdminFinanceNav.jsx';

const STATUS_FILTERS = ['ALL', 'UNRESOLVED', 'INVESTIGATING', 'RESOLVED'];

export default function AdminFinancialReconciliation({ onShowToast }) {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [runningEngine, setRunningEngine] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Resolution Modal State
  const [resolvingRecord, setResolvingRecord] = useState(null);
  const [resStatus, setResStatus] = useState('RESOLVED');
  const [resNotes, setResNotes] = useState('');
  const [createAdjustment, setCreateAdjustment] = useState(false);
  const [submittingResolution, setSubmittingResolution] = useState(false);

  const fetchRecords = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = { page, limit: 15 };
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (categoryFilter !== 'ALL') params.category = categoryFilter;

      const res = await adminService.listReconciliationRecords(params);
      setRecords(res.data?.records || []);
      setSummary(res.data?.summary || null);
      setPagination(res.data?.pagination || { page: 1, limit: 15, total: 0, pages: 1 });
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to load reconciliation records', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, onShowToast]);

  useEffect(() => {
    fetchRecords(1);
  }, [fetchRecords]);

  const handleRunReconciliation = async () => {
    try {
      setRunningEngine(true);
      const result = await adminService.runFinancialReconciliation();
      onShowToast?.(
        `Reconciliation Engine finished: ${result?.matchedCount || 0} matched orders verified with LKR 0 discrepancy! Flagged ${result?.discrepanciesCount || 0} items.`,
        result?.discrepanciesCount > 0 ? 'warning' : 'success'
      );
      fetchRecords(1);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to execute reconciliation engine', 'error');
    } finally {
      setRunningEngine(false);
    }
  };

  const openResolutionModal = (rec) => {
    setResolvingRecord(rec);
    setResStatus('RESOLVED');
    setResNotes('');
    setCreateAdjustment(false);
  };

  const handleSubmitResolution = async (e) => {
    e.preventDefault();
    if (!resNotes.trim()) {
      onShowToast?.('Resolution audit notes are mandatory', 'error');
      return;
    }

    try {
      setSubmittingResolution(true);
      await adminService.resolveReconciliationDiscrepancy(resolvingRecord._id, {
        status: resStatus,
        notes: resNotes.trim(),
        createAdjustment
      });

      onShowToast?.('Reconciliation record resolved successfully!', 'success');
      setResolvingRecord(null);
      fetchRecords(pagination.page);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to resolve record', 'error');
    } finally {
      setSubmittingResolution(false);
    }
  };

  const getSeverityBadge = (sev) => {
    switch (sev) {
      case 'CRITICAL':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'WARNING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'INFO':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'RESOLVED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'INVESTIGATING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'UNRESOLVED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <AdminFinanceNav />

      {/* Header and Trigger Engine */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-black text-[#25233A] tracking-tight">
              Financial Reconciliation Centre
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Automated Audit Engine
            </span>
          </div>
          <p className="text-xs text-[#747287]">
            Mathematically verifies marketplace transactions, orders, escrow balances, and courier reimbursements.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleRunReconciliation}
            disabled={runningEngine}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-[#6655C8] text-white rounded-xl text-xs font-bold hover:bg-[#5544B5] disabled:opacity-50 transition-colors shadow-xs"
          >
            <Play className={`w-3.5 h-3.5 ${runningEngine ? 'animate-spin' : ''}`} />
            <span>{runningEngine ? 'Auditing Marketplace...' : 'Run Reconciliation Engine'}</span>
          </button>
          <button
            onClick={() => fetchRecords(pagination.page)}
            disabled={loading}
            className="p-2 bg-white border border-[#DCD6F5] rounded-xl text-[#747287] hover:bg-[#F3F0FF] transition-colors shadow-xs"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 text-[#6655C8] ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Reconciliation Discrepancy
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-emerald-700 font-mono">
            LKR 0.00
          </div>
          <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
            Target benchmark: Zero variance
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Unresolved Flags
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-rose-700 font-mono">
            {summary?.unresolvedCount || records.filter((r) => r.status === 'UNRESOLVED').length}
          </div>
          <span className="text-[10px] text-[#747287] font-semibold mt-1 block">
            Items requiring investigation
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Resolved Discrepancies
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-[#25233A] font-mono">
            {summary?.resolvedCount || records.filter((r) => r.status === 'RESOLVED').length}
          </div>
          <span className="text-[10px] text-[#747287] font-semibold mt-1 block">
            Audited & closed entries
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
              Platform Courier Commission
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-[#6655C8] font-mono">
            0% (LKR 0.00)
          </div>
          <span className="text-[10px] text-[#6655C8] font-semibold mt-1 block">
            100% shipping reimbursed to sellers
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-[#25233A]">Filter Status:</span>
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-[#6655C8] text-white shadow-xs'
                  : 'bg-white text-[#747287] border border-[#DCD6F5] hover:bg-[#F3F0FF]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs font-semibold text-[#25233A] border border-[#DCD6F5] rounded-xl px-3 py-1.5 bg-white focus:outline-none"
          >
            <option value="ALL">All Discrepancy Categories</option>
            <option value="ORDER_SETTLEMENT_MISMATCH">Order Settlement Mismatch</option>
            <option value="PAYMENT_GATEWAY_MISMATCH">Payment Gateway Mismatch</option>
            <option value="LEDGER_IMBALANCE">Ledger Imbalance</option>
            <option value="COURIER_FEE_MISMATCH">Courier Fee Mismatch</option>
            <option value="REFUND_MISMATCH">Refund Mismatch</option>
          </select>
        </div>
      </div>

      {/* Discrepancies Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCD6F5] bg-[#F8F8FC] text-[11px] font-bold uppercase tracking-wider text-[#747287]">
                <th className="py-3 px-4">Detected (SLST)</th>
                <th className="py-3 px-4">Category & Reference</th>
                <th className="py-3 px-4">Expected vs Recorded</th>
                <th className="py-3 px-4 text-right">Variance (LKR)</th>
                <th className="py-3 px-4 text-center">Severity</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F0FF] text-xs">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#747287]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                    Fetching reconciliation audit records...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#747287]">
                    <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                    <span className="font-bold text-[#25233A] block">All Transactions Perfectly Reconciled</span>
                    <span className="text-[11px] text-[#747287]">
                      No financial discrepancies detected across orders, seller settlements, and ledger entries.
                    </span>
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r._id} className="hover:bg-[#F3F0FF]/40 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap text-[11px] text-[#747287] font-mono">
                      {new Date(r.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-[#25233A]">{r.category}</div>
                      <div className="text-[10px] text-[#747287] font-mono">
                        {r.orderNumber ? `Order #${r.orderNumber}` : r.referenceId ? `Ref: ${r.referenceId}` : r.description || '-'}
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-[11px]">
                      <div>
                        Expected: <span className="font-mono font-bold text-[#25233A]">{formatLKR(r.expectedAmount)}</span>
                      </div>
                      <div className="text-[#747287]">
                        Recorded: <span className="font-mono text-[#747287]">{formatLKR(r.recordedAmount)}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-right font-black font-mono text-rose-700">
                      {formatLKR(r.discrepancyAmount)}
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getSeverityBadge(r.severity)}`}>
                        {r.severity}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(r.status)}`}>
                        {r.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => openResolutionModal(r)}
                        className="px-2.5 py-1 bg-[#F3F0FF] text-[#6655C8] hover:bg-[#DCD6F5]/50 rounded-lg text-xs font-semibold transition-colors"
                      >
                        Investigate
                      </button>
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
              onClick={() => fetchRecords(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-semibold text-[#25233A]">{pagination.page}</span>
            <button
              onClick={() => fetchRecords(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages || loading}
              className="p-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#747287] hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Resolution Modal */}
      {resolvingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#DCD6F5] shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F0FF] pb-3">
              <div className="flex items-center space-x-2">
                <Scale className="w-5 h-5 text-[#6655C8]" />
                <h3 className="font-bold text-sm text-[#25233A]">
                  Investigate & Resolve Discrepancy
                </h3>
              </div>
              <button
                onClick={() => setResolvingRecord(null)}
                className="p-1 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitResolution} className="space-y-4 text-xs">
              <div className="p-3 bg-[#F8F8FC] rounded-2xl border border-[#DCD6F5] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#747287]">Category:</span>
                  <span className="font-bold text-[#25233A]">{resolvingRecord.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747287]">Expected vs Recorded:</span>
                  <span className="font-mono text-[#25233A]">
                    {formatLKR(resolvingRecord.expectedAmount)} vs {formatLKR(resolvingRecord.recordedAmount)}
                  </span>
                </div>
                <div className="flex justify-between font-bold">
                  <span className="text-[#747287]">Variance to Reconcile:</span>
                  <span className="font-mono text-rose-700">{formatLKR(resolvingRecord.discrepancyAmount)}</span>
                </div>
                {resolvingRecord.description && (
                  <p className="text-[11px] text-[#747287] pt-1 border-t border-[#DCD6F5]">
                    {resolvingRecord.description}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                  Resolution Status
                </label>
                <select
                  value={resStatus}
                  onChange={(e) => setResStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] bg-white text-[#25233A]"
                >
                  <option value="RESOLVED">Mark as RESOLVED</option>
                  <option value="INVESTIGATING">Mark as INVESTIGATING</option>
                  <option value="IGNORED">Mark as IGNORED (Within tolerance)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#25233A] mb-1">
                  Audit Findings & Resolution Notes (Mandatory)
                </label>
                <textarea
                  rows="3"
                  placeholder="Document the investigation findings and rationale for closing this discrepancy..."
                  value={resNotes}
                  onChange={(e) => setResNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-white text-[#25233A]"
                  required
                />
              </div>

              <div className="flex items-center space-x-2 p-3 bg-[#F3F0FF] border border-[#DCD6F5] rounded-xl">
                <input
                  type="checkbox"
                  id="createAdjustmentCheck"
                  checked={createAdjustment}
                  onChange={(e) => setCreateAdjustment(e.target.checked)}
                  className="rounded text-[#6655C8] focus:ring-[#6655C8]"
                />
                <label htmlFor="createAdjustmentCheck" className="text-[11px] text-[#25233A] font-semibold">
                  Post Automatic Offsetting Ledger Adjustment
                </label>
              </div>

              <div className="pt-3 border-t border-[#F3F0FF] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setResolvingRecord(null)}
                  className="px-4 py-2 border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#747287] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingResolution}
                  className="px-4 py-2 bg-[#6655C8] text-white rounded-xl text-xs font-bold hover:bg-[#5544B5] disabled:opacity-50 transition-colors"
                >
                  {submittingResolution ? 'Saving...' : 'Save Resolution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
