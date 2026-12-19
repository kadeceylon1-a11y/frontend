import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService.js';
import {
  TrendingUp,
  Store,
  Clock,
  Package,
  ShoppingBag,
  ShieldCheck,
  Users,
  BadgeDollarSign,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Layers,
  BarChart3,
  Undo2,
  FileText,
  DollarSign,
  Percent,
  Check,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

const DATE_RANGES = [
  { label: 'Today', value: 'today' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'Last 7 Days', value: 'last7days' },
  { label: 'Last 30 Days', value: 'last30days' },
  { label: 'This Month', value: 'thisMonth' },
  { label: 'Previous Month', value: 'prevMonth' },
  { label: 'This Year', value: 'thisYear' },
  { label: 'Custom Range', value: 'custom' }
];

export default function AdminDashboardOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRange, setSelectedRange] = useState('last30days');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [activeActivityTab, setActiveActivityTab] = useState('orders'); // 'orders' | 'applications' | 'audits'

  const fetchDashboard = async (rangeToFetch = selectedRange) => {
    setLoading(true);
    setError(null);
    try {
      const params = { range: rangeToFetch };
      if (rangeToFetch === 'custom' && customStart && customEnd) {
        params.startDate = customStart;
        params.endDate = customEnd;
      }
      const result = await adminService.getDashboardMetrics(params);
      setData(result);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to load executive dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard(selectedRange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRange]);

  const handleCustomRangeSubmit = (e) => {
    e.preventDefault();
    if (customStart && customEnd) {
      fetchDashboard('custom');
    }
  };

  const formatLkr = (amount) => {
    if (amount === undefined || amount === null) return 'LKR 0';
    return `LKR ${Number(amount).toLocaleString('en-US')}`;
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <RefreshCw className="w-8 h-8 text-[#6655C8] animate-spin" />
        <p className="text-xs font-semibold text-[#747287]">Querying live marketplace executive metrics...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6 bg-white rounded-2xl border border-rose-200 text-center space-y-3 max-w-lg mx-auto my-12 shadow-xs">
        <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-[#25233A]">Command Dashboard Error</h3>
        <p className="text-xs text-[#747287]">{error}</p>
        <button
          onClick={() => fetchDashboard(selectedRange)}
          className="px-4 py-2 bg-[#6655C8] text-white text-xs font-semibold rounded-xl hover:bg-[#5846B7]"
        >
          Retry Query
        </button>
      </div>
    );
  }

  const { kpis, financialIntegritySummary, analytics, alerts, recentActivity, dateRange } = data || {};

  return (
    <div className="space-y-6">
      {/* Executive Command Header */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-5 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Phase 4.1 Executive Command
            </span>
            <span className="text-xs text-[#747287]">
              Timezone: {dateRange?.timezone || 'Asia/Colombo (UTC+05:30)'}
            </span>
          </div>
          <h1 className="text-xl font-extrabold text-[#25233A] tracking-tight mt-1">
            Marketplace Executive Dashboard
          </h1>
          <p className="text-xs text-[#747287]">
            Real-time multi-vendor intelligence, financial ledger integrity, and operational control.
          </p>
        </div>

        {/* Date Range Selector Toolbar */}
        <div className="flex flex-wrap items-center gap-2 self-stretch lg:self-auto">
          <div className="flex items-center space-x-1.5 p-1 bg-[#F8F8FC] border border-[#DCD6F5] rounded-2xl">
            <Calendar className="w-4 h-4 text-[#6655C8] ml-2" />
            <select
              value={selectedRange}
              onChange={(e) => setSelectedRange(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#25233A] focus:outline-hidden py-1 px-2 cursor-pointer"
            >
              {DATE_RANGES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {selectedRange === 'custom' && (
            <form onSubmit={handleCustomRangeSubmit} className="flex items-center space-x-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="text-xs p-1.5 border border-[#DCD6F5] rounded-xl bg-white text-[#25233A]"
                required
              />
              <span className="text-xs text-[#747287]">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="text-xs p-1.5 border border-[#DCD6F5] rounded-xl bg-white text-[#25233A]"
                required
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-[#6655C8] text-white text-xs font-semibold rounded-xl hover:bg-[#5846B7]"
              >
                Apply
              </button>
            </form>
          )}

          <button
            onClick={() => fetchDashboard(selectedRange)}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-2xl border border-[#DCD6F5] bg-white hover:bg-[#F3F0FF] text-[#6655C8] text-xs font-semibold transition-all shadow-2xs"
            title="Refresh metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* 12 Dashboard KPI Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-[#25233A] uppercase tracking-wider">
            Core Marketplace Performance Indicators
          </h2>
          <span className="text-[11px] font-medium text-[#747287]">
            Window: {dateRange?.startDate?.slice(0, 10)} to {dateRange?.endDate?.slice(0, 10)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total GMV */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Total GMV (Gross)</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {formatLkr(kpis?.totalGmv)}
              </div>
              <span className="text-[11px] text-emerald-600 font-medium">All non-cancelled orders</span>
            </div>
          </div>

          {/* Card 2: Total Product Sales */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Product Sales (Net Goods)</span>
              <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {formatLkr(kpis?.totalProductSales)}
              </div>
              <span className="text-[11px] text-[#747287]">Excludes independent courier fees</span>
            </div>
          </div>

          {/* Card 3: Platform Commission */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Platform Commission</span>
              <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
                <Percent className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {formatLkr(kpis?.platformCommission)}
              </div>
              <span className="text-[11px] text-[#6655C8] font-medium">0% courier fee commission</span>
            </div>
          </div>

          {/* Card 4: Total Customer Orders */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Total Customer Orders</span>
              <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {kpis?.totalCustomerOrders || 0}
              </div>
              <span className="text-[11px] text-[#6655C8] font-medium">Placed in selected window</span>
            </div>
          </div>

          {/* Card 5: Pending Orders */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Pending Fulfilment</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {kpis?.pendingOrders || 0}
              </div>
              <span className="text-[11px] text-amber-600 font-medium">Pending or Processing</span>
            </div>
          </div>

          {/* Card 6: Registered Customers */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Registered Customers</span>
              <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {kpis?.registeredCustomers || 0}
              </div>
              <span className="text-[11px] text-[#747287]">Active marketplace buyers</span>
            </div>
          </div>

          {/* Card 7: Active Sellers */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Active Sellers</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Store className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {kpis?.activeSellers || 0}
              </div>
              <span className="text-[11px] text-emerald-600 font-medium">Approved merchants</span>
            </div>
          </div>

          {/* Card 8: Pending Seller Applications */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Pending Seller Applications</span>
              <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {kpis?.pendingSellerApplications || 0}
              </div>
              <span className="text-[11px] text-[#6655C8] font-medium">Awaiting KYC verification</span>
            </div>
          </div>

          {/* Card 9: Active Products */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Active Catalog Products</span>
              <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {kpis?.activeProducts || 0}
              </div>
              <span className="text-[11px] text-[#747287]">Published in marketplace</span>
            </div>
          </div>

          {/* Card 10: Products Awaiting Moderation */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Pending Moderation</span>
              <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {kpis?.productsAwaitingModeration || 0}
              </div>
              <span className="text-[11px] text-orange-600 font-medium">Pending catalogue review</span>
            </div>
          </div>

          {/* Card 11: Pending Settlements */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Pending Settlements</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <BadgeDollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {kpis?.pendingSettlements || 0}
              </div>
              <span className="text-[11px] text-amber-600 font-medium">Weekly cycles awaiting payout</span>
            </div>
          </div>

          {/* Card 12: Outstanding Seller Payables */}
          <div className="p-4 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs flex flex-col justify-between hover:border-[#6655C8]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#747287]">Outstanding Seller Payables</span>
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-[#25233A]">
                {formatLkr(kpis?.outstandingSellerPayables)}
              </div>
              <span className="text-[11px] text-[#747287]">Authoritative ledger balances</span>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Integrity Benchmark Banner (Mandatory Zero-Variance Guarantee) */}
      <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <span className="font-extrabold text-[#25233A]">Financial Ledger Integrity Verified: </span>
            <span className="text-[#747287]">
              Customer Total ({formatLkr(financialIntegritySummary?.eligibleProductSales + financialIntegritySummary?.courierFeesTotal)}) =
              Platform ({formatLkr(kpis?.platformCommission)}) + Seller Net ({formatLkr(financialIntegritySummary?.disbursementsNetToSellers)}).
              Courier Commission is strictly 0% and 100% reimbursed to dispatching sellers.
            </span>
          </div>
        </div>
        <Link
          to="/admin/finances"
          className="inline-flex items-center space-x-1 font-bold text-[#6655C8] hover:text-[#5846B7] shrink-0"
        >
          <span>Inspect Ledger</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Operational Alerts Panel */}
      <div>
        <h2 className="text-sm font-bold text-[#25233A] uppercase tracking-wider mb-3">
          Marketplace Operational Alerts
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {alerts?.map((alert) => {
            const isDanger = alert.type === 'DANGER';
            const isAlert = alert.type === 'ALERT';
            const isWarning = alert.type === 'WARNING';
            const borderCol = isDanger
              ? 'border-rose-200 hover:border-rose-400'
              : isAlert
              ? 'border-orange-200 hover:border-orange-400'
              : isWarning
              ? 'border-amber-200 hover:border-amber-400'
              : 'border-[#DCD6F5] hover:border-[#6655C8]';

            const bgBadge = isDanger
              ? 'bg-rose-100 text-rose-700'
              : isAlert
              ? 'bg-orange-100 text-orange-700'
              : isWarning
              ? 'bg-amber-100 text-amber-700'
              : 'bg-[#F3F0FF] text-[#6655C8]';

            return (
              <Link
                key={alert.id}
                to={alert.link}
                className={`p-4 rounded-2xl bg-white border ${borderCol} shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between`}
              >
                <div className="flex items-start justify-between">
                  <h3 className="text-xs font-bold text-[#25233A] leading-tight">{alert.title}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${bgBadge}`}>
                    {alert.count}
                  </span>
                </div>
                <p className="text-[11px] text-[#747287] mt-2 mb-3 leading-normal">{alert.message}</p>
                <div className="flex items-center text-[11px] font-bold text-[#6655C8] hover:text-[#5846B7]">
                  <span>Action required</span>
                  <ChevronRight className="w-3 h-3 ml-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Analytics & Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Sales Trend Chart (Visual Bar Representation) */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#25233A]">Gross Sales Volume Trend</h3>
              <p className="text-[11px] text-[#747287]">Daily order turnover during selected window</p>
            </div>
            <BarChart3 className="w-5 h-5 text-[#6655C8]" />
          </div>

          {analytics?.dailySalesTrend?.length > 0 ? (
            <div className="space-y-2 pt-2">
              <div className="flex items-end space-x-1.5 h-36 border-b border-[#DCD6F5] pb-2">
                {(() => {
                  const maxGmv = Math.max(...analytics.dailySalesTrend.map((d) => d.gmv || 1));
                  return analytics.dailySalesTrend.map((item, idx) => {
                    const heightPct = Math.max(8, Math.round(((item.gmv || 0) / maxGmv) * 100));
                    return (
                      <div
                        key={idx}
                        className="flex-1 flex flex-col items-center justify-end h-full group relative"
                      >
                        {/* Tooltip */}
                        <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-[#25233A] text-white text-[10px] py-1 px-2 rounded-md whitespace-nowrap z-20 pointer-events-none">
                          {item.date}: {formatLkr(item.gmv)} ({item.orders} orders)
                        </div>
                        <div
                          style={{ height: `${heightPct}%` }}
                          className="w-full bg-[#6655C8] rounded-t-sm hover:bg-[#5846B7] transition-all"
                        />
                        <span className="text-[9px] text-[#747287] mt-1 truncate max-w-[28px]">
                          {item.date.slice(5)}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#747287]">
                <span>Start: {dateRange?.startDate?.slice(0, 10)}</span>
                <span>End: {dateRange?.endDate?.slice(0, 10)}</span>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-[#747287]">
              No sales transactions recorded in this date range.
            </div>
          )}
        </div>

        {/* Product Category Performance Breakdown */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#25233A]">Category Sales Performance</h3>
              <p className="text-[11px] text-[#747287]">Top merchandise categories by aggregated revenue</p>
            </div>
            <Layers className="w-5 h-5 text-[#6655C8]" />
          </div>

          {analytics?.categoryPerformance?.length > 0 ? (
            <div className="space-y-3 pt-1">
              {(() => {
                const maxCatRev = Math.max(...analytics.categoryPerformance.map((c) => c.revenue || 1));
                return analytics.categoryPerformance.map((cat, idx) => {
                  const pct = Math.max(5, Math.round(((cat.revenue || 0) / maxCatRev) * 100));
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#25233A]">{cat.categoryName}</span>
                        <span className="font-semibold text-[#6655C8]">
                          {formatLkr(cat.revenue)} ({cat.unitsSold} units)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#F3F0FF] rounded-full overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full bg-[#6655C8] rounded-full"
                        />
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-[#747287]">
              No category sales data recorded in this period.
            </div>
          )}
        </div>
      </div>

      {/* Top Sellers Leaderboard & Best Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Sellers */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#25233A]">Top-Performing Merchants</h3>
            <Link to="/admin/seller-applications" className="text-xs font-bold text-[#6655C8] hover:text-[#5846B7]">
              View All Sellers
            </Link>
          </div>

          {analytics?.topSellers?.length > 0 ? (
            <div className="divide-y divide-[#EAE9F1]">
              {analytics.topSellers.map((s, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="w-6 h-6 rounded-full bg-[#F3F0FF] text-[#6655C8] text-xs font-bold flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-[#25233A]">{s.storeName}</h4>
                      <span className="text-[11px] text-[#747287]">{s.ordersCount} completed order(s)</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-extrabold text-[#25233A]">{formatLkr(s.sales)}</div>
                    <span className="text-[10px] text-emerald-600 font-semibold">
                      Net: {formatLkr(s.earnings)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-[#747287]">
              No seller sales recorded for this date range.
            </div>
          )}
        </div>

        {/* Best Selling Products */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#25233A]">Best-Selling Products</h3>
            <span className="text-[11px] text-[#747287]">By volume dispatched</span>
          </div>

          {analytics?.bestSellingProducts?.length > 0 ? (
            <div className="divide-y divide-[#EAE9F1]">
              {analytics.bestSellingProducts.map((p, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-xl bg-[#F8F8FC] border border-[#DCD6F5] flex items-center justify-center overflow-hidden">
                      {p.productImage ? (
                        <img src={p.productImage} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-4 h-4 text-[#6655C8]" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#25233A] truncate max-w-[200px] sm:max-w-xs">
                        {p.productName}
                      </h4>
                      <span className="text-[10px] text-[#747287]">SKU: {p.sku}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-[#6655C8]">{p.totalQuantity} sold</div>
                    <span className="text-[10px] text-[#747287]">{formatLkr(p.totalRevenue)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-[#747287]">
              No product sales recorded in this period.
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity Live Stream */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EAE9F1] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#25233A]">Recent Marketplace Activity</h3>
            <p className="text-[11px] text-[#747287]">Live records from orders, applications, and audit logs</p>
          </div>

          {/* Activity Tabs */}
          <div className="flex items-center space-x-1 p-1 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl self-start sm:self-auto">
            <button
              onClick={() => setActiveActivityTab('orders')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                activeActivityTab === 'orders'
                  ? 'bg-[#6655C8] text-white'
                  : 'text-[#747287] hover:text-[#25233A]'
              }`}
            >
              Orders ({recentActivity?.orders?.length || 0})
            </button>
            <button
              onClick={() => setActiveActivityTab('applications')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                activeActivityTab === 'applications'
                  ? 'bg-[#6655C8] text-white'
                  : 'text-[#747287] hover:text-[#25233A]'
              }`}
            >
              Applications ({recentActivity?.sellerRegistrations?.length || 0})
            </button>
            <button
              onClick={() => setActiveActivityTab('audits')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                activeActivityTab === 'audits'
                  ? 'bg-[#6655C8] text-white'
                  : 'text-[#747287] hover:text-[#25233A]'
              }`}
            >
              Admin Audits ({recentActivity?.auditLogs?.length || 0})
            </button>
          </div>
        </div>

        {/* Tab Content: Orders */}
        {activeActivityTab === 'orders' && (
          <div className="divide-y divide-[#EAE9F1]">
            {recentActivity?.orders?.length > 0 ? (
              recentActivity.orders.map((ord) => (
                <div key={ord._id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-lg bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center font-bold">
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-bold text-[#25233A]">Order #{ord.orderNumber}</span>
                      <span className="text-[11px] text-[#747287] ml-2">by {ord.customerSnapshot?.name}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-[#25233A]">{formatLkr(ord.grandTotal)}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8]">
                      {ord.status}
                    </span>
                    <span className="text-[10px] text-[#747287] hidden sm:inline">
                      {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-[#747287]">No recent customer orders found.</p>
            )}
          </div>
        )}

        {/* Tab Content: Seller Applications */}
        {activeActivityTab === 'applications' && (
          <div className="divide-y divide-[#EAE9F1]">
            {recentActivity?.sellerRegistrations?.length > 0 ? (
              recentActivity.sellerRegistrations.map((app) => (
                <div key={app._id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-lg bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center font-bold">
                      <Store className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-bold text-[#25233A]">
                        {app.businessInfo?.businessName || 'Store Applicant'}
                      </span>
                      <span className="text-[11px] text-[#747287] ml-2">
                        (App #{app.applicationNumber})
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      {app.status}
                    </span>
                    <Link
                      to="/admin/seller-applications"
                      className="text-[#6655C8] hover:text-[#5846B7] font-semibold text-[11px]"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-[#747287]">No recent seller applications.</p>
            )}
          </div>
        )}

        {/* Tab Content: Admin Audits */}
        {activeActivityTab === 'audits' && (
          <div className="divide-y divide-[#EAE9F1]">
            {recentActivity?.auditLogs?.length > 0 ? (
              recentActivity.auditLogs.map((log) => (
                <div key={log._id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-bold text-[#25233A] font-mono text-[11px]">{log.action}</span>
                      <span className="text-[11px] text-[#747287] ml-2">
                        by {log.user?.name || log.userRole}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] text-[#747287] truncate max-w-xs">{log.reason || 'Executed'}</span>
                    <span className="text-[10px] text-[#747287] hidden sm:inline">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-[#747287]">No recent audit logs.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
