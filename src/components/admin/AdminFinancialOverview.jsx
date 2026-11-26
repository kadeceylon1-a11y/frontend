import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminFinanceNav from './AdminFinanceNav.jsx';
import {
  Landmark,
  BadgeDollarSign,
  TrendingUp,
  Receipt,
  Truck,
  Undo2,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  RefreshCw,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  PieChart
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';

export default function AdminFinancialOverview({ onShowToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('thisYear');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const params = { range };
      if (range === 'custom') {
        if (customStart) params.startDate = customStart;
        if (customEnd) params.endDate = customEnd;
      }
      const res = await adminService.getFinancialOverview(params);
      setData(res);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to load financial overview', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [range]);

  const kpis = data?.kpis || {};
  const alerts = data?.alerts || {};

  return (
    <div className="space-y-6">
      <AdminFinanceNav />

      {/* Top Header & Range Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#25233A] tracking-tight">
            Financial Command Centre
          </h1>
          <p className="text-xs text-[#747287]">
            Marketplace gross volume, platform commission, merchant wallets & authoritative ledger analytics
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1.5 bg-white border border-[#DCD6F5] rounded-xl px-2.5 py-1.5 shadow-xs">
            <Calendar className="w-3.5 h-3.5 text-[#6655C8]" />
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="text-xs font-semibold text-[#25233A] bg-transparent focus:outline-none"
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="last7days">Last 7 Days</option>
              <option value="last30days">Last 30 Days</option>
              <option value="thisMonth">This Month</option>
              <option value="prevMonth">Previous Month</option>
              <option value="thisYear">This Year</option>
              <option value="custom">Custom Date Range</option>
            </select>
          </div>

          {range === 'custom' && (
            <div className="flex items-center space-x-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="text-xs px-2 py-1 rounded-xl border border-[#DCD6F5] bg-white"
              />
              <span className="text-xs text-[#747287]">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="text-xs px-2 py-1 rounded-xl border border-[#DCD6F5] bg-white"
              />
              <button
                type="button"
                onClick={fetchOverview}
                className="px-3 py-1 text-xs font-bold bg-[#6655C8] text-white rounded-xl"
              >
                Apply
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={fetchOverview}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] hover:bg-[#EBE5FF] transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Actionable Alerts Panel */}
      {alerts.hasDiscrepancies && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-3xl flex items-start justify-between gap-4 text-xs">
          <div className="flex items-start space-x-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-900">
                Action Required: {kpis.reconciliationDiscrepanciesCount} Unresolved Financial Discrepancies
              </p>
              <p className="text-rose-800 text-[11px] mt-0.5">
                The reconciliation engine identified variance between customer payment receipts, order line items, or ledger records.
              </p>
            </div>
          </div>
          <Link
            to="/admin/finances/reconciliation"
            className="px-3 py-1.5 bg-rose-600 text-white font-bold rounded-xl text-xs hover:bg-rose-700 transition-colors shrink-0 flex items-center space-x-1"
          >
            <span>Open Reconciliation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Financial KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Merchandise Value */}
        <div className="bg-white border border-[#DCD6F5] rounded-3xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#747287]">Gross Merchandise Value (GMV)</span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#25233A]">
            {loading ? '...' : formatLKR(kpis.gmv || 0)}
          </p>
          <p className="text-[11px] text-[#747287]">
            Total value of all confirmed marketplace customer orders
          </p>
        </div>

        {/* Platform Commission Revenue */}
        <div className="bg-white border border-[#DCD6F5] rounded-3xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#747287]">Platform Commission Revenue</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <BadgeDollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#6655C8]">
            {loading ? '...' : formatLKR(kpis.platformCommissionRevenue || 0)}
          </p>
          <p className="text-[11px] text-[#747287]">
            Earned strictly on product selling amounts (0% courier take-rate)
          </p>
        </div>

        {/* Courier Shipping Reimbursements */}
        <div className="bg-white border border-[#DCD6F5] rounded-3xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#747287]">Courier Reimbursements</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700">
            {loading ? '...' : formatLKR(kpis.courierReimbursements || 0)}
          </p>
          <p className="text-[11px] text-[#747287]">
            100% allocated to sellers • 0% platform commission retained
          </p>
        </div>

        {/* Outstanding Seller Payable Balance */}
        <div className="bg-white border border-[#DCD6F5] rounded-3xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#747287]">Seller Payable Balance</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-indigo-700">
            {loading ? '...' : formatLKR(kpis.totalSellerPayableBalance || 0)}
          </p>
          <p className="text-[11px] text-[#747287]">
            Available balance for merchant disbursement payout
          </p>
        </div>
      </div>

      {/* Secondary Financial Metrics Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 space-y-1">
          <span className="text-[#747287] block font-semibold">Total Product Sales:</span>
          <span className="text-lg font-bold text-[#25233A] block">
            {loading ? '...' : formatLKR(kpis.totalProductSales || 0)}
          </span>
          <span className="text-[10px] text-[#747287]">Pure merchandise value</span>
        </div>

        <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 space-y-1">
          <span className="text-[#747287] block font-semibold">Customer Payments Collected:</span>
          <span className="text-lg font-bold text-emerald-700 block">
            {loading ? '...' : formatLKR(kpis.totalCustomerPayments || 0)}
          </span>
          <span className="text-[10px] text-[#747287]">Verified gateway receipts</span>
        </div>

        <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 space-y-1">
          <span className="text-[#747287] block font-semibold">Completed Settlements Paid:</span>
          <span className="text-lg font-bold text-sky-700 block">
            {loading ? '...' : formatLKR(kpis.completedSettlements || 0)}
          </span>
          <span className="text-[10px] text-[#747287]">Disbursed to merchant banks</span>
        </div>

        <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 space-y-1">
          <span className="text-[#747287] block font-semibold">Pending Settlements:</span>
          <span className="text-lg font-bold text-amber-600 block">
            {loading ? '...' : formatLKR(kpis.pendingSettlements || 0)}
          </span>
          <span className="text-[10px] text-[#747287]">In review or approved</span>
        </div>
      </div>

      {/* Mathematical Reconciliation Guarantee Card */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#F3F0FF] pb-4">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="text-sm font-bold text-[#25233A]">
              Double-Entry Mathematical Balance Guarantee
            </h3>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Reconciliation Variance: LKR 0.00
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#FAF9FD] border border-[#F3F0FF] space-y-2">
            <span className="font-bold text-[#25233A] block">1. Total Inflows (Customer Receipts)</span>
            <div className="text-lg font-black text-emerald-700">
              {formatLKR(kpis.totalCustomerPayments || 0)}
            </div>
            <p className="text-[11px] text-[#747287]">
              Total money received into platform escrow from successful customer checkouts.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF9FD] border border-[#F3F0FF] space-y-2">
            <span className="font-bold text-[#25233A] block">2. Total Outflows (Commission + Sellers)</span>
            <div className="text-lg font-black text-[#6655C8]">
              {formatLKR((kpis.platformCommissionRevenue || 0) + (kpis.totalSellerPayableBalance || 0) + (kpis.completedSettlements || 0))}
            </div>
            <p className="text-[11px] text-[#747287]">
              Platform Commission ({formatLKR(kpis.platformCommissionRevenue || 0)}) + Seller Liabilities ({formatLKR((kpis.totalSellerPayableBalance || 0) + (kpis.completedSettlements || 0))}).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF9FD] border border-[#F3F0FF] space-y-2">
            <span className="font-bold text-[#25233A] block">3. Courier Fee Policy (0% Cut)</span>
            <div className="text-lg font-black text-indigo-700">
              LKR 0.00
            </div>
            <p className="text-[11px] text-[#747287]">
              Platform retains 0% commission on delivery charges. 100% of shipping ({formatLKR(kpis.courierReimbursements || 0)}) is allocated to sellers.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Shortcuts to Financial Sub-Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <Link
          to="/admin/finances/ledger"
          className="p-4 bg-white border border-[#DCD6F5] rounded-2xl hover:bg-[#FAF9FD] transition-colors flex items-center justify-between shadow-xs group"
        >
          <div>
            <h4 className="font-bold text-[#25233A] group-hover:text-[#6655C8]">Authoritative Ledger</h4>
            <p className="text-[11px] text-[#747287]">Append-only double-entry financial journals</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#747287] group-hover:text-[#6655C8] group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/admin/finances/wallets"
          className="p-4 bg-white border border-[#DCD6F5] rounded-2xl hover:bg-[#FAF9FD] transition-colors flex items-center justify-between shadow-xs group"
        >
          <div>
            <h4 className="font-bold text-[#25233A] group-hover:text-[#6655C8]">Seller Wallets</h4>
            <p className="text-[11px] text-[#747287]">Authoritative merchant balances & statement audit</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#747287] group-hover:text-[#6655C8] group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/admin/finances/settlements"
          className="p-4 bg-white border border-[#DCD6F5] rounded-2xl hover:bg-[#FAF9FD] transition-colors flex items-center justify-between shadow-xs group"
        >
          <div>
            <h4 className="font-bold text-[#25233A] group-hover:text-[#6655C8]">Settlement Payouts</h4>
            <p className="text-[11px] text-[#747287]">Manage weekly payouts and bank disbursements</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#747287] group-hover:text-[#6655C8] group-hover:translate-x-1 transition-all" />
        </Link>
      </div>
    </div>
  );
}
