import { useState, useEffect } from 'react';
import {
  TrendingUp,
  Percent,
  Tag,
  DollarSign,
  Download,
  Calendar,
  Layers,
  ArrowUpRight,
  ShieldAlert,
  Store
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';

export default function AdminPromotionAnalytics({ onShowToast }) {
  const [dateRange, setDateRange] = useState('30d');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const params = {};
      const now = new Date();
      if (dateRange === '7d') {
        params.dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      } else if (dateRange === '30d') {
        params.dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
      } else if (dateRange === '90d') {
        params.dateFrom = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
      }

      const data = await adminService.getPromotionAnalytics(params);
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load promotion analytics:', err);
      onShowToast?.('Failed to load promotion analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [dateRange]);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const blob = await adminService.exportPromotionAnalyticsCsv();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `promotion-analytics-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      onShowToast?.('Promotion analytics exported to CSV', 'success');
    } catch (err) {
      console.error('Export error:', err);
      onShowToast?.('Failed to export promotion analytics CSV', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (loading && !analytics) {
    return (
      <div className="p-12 text-center text-[#747287]">
        <div className="w-8 h-8 border-3 border-[#6655C8] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs">Aggregating promotional performance metrics...</p>
      </div>
    );
  }

  const { overview = {}, topPromotions = [], topCoupons = [] } = analytics || {};

  return (
    <div className="space-y-6">
      {/* Top Filter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#DCD6F5]">
        <div>
          <h3 className="text-sm font-bold text-[#25233A]">Promotional Performance & Budget Reconciliation</h3>
          <p className="text-xs text-[#747287] mt-0.5">
            Real-time discount redemption metrics, platform subsidies and marketing GMV impact
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#DCD6F5] bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="all">All Time</option>
          </select>

          <button
            onClick={handleExportCsv}
            disabled={exporting}
            className="px-3.5 py-1.5 text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#DCD6F5] rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between text-[#747287]">
            <span className="text-xs font-semibold">Active Campaigns</span>
            <Tag className="w-4 h-4 text-[#6655C8]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#25233A]">{overview.activePromotions || 0}</span>
            <span className="text-xs text-[#747287]">/ {overview.totalPromotions || 0} total</span>
          </div>
          <div className="mt-2 text-[11px] text-[#747287]">
            Scheduled: {overview.scheduledPromotions || 0} | Paused: {overview.pausedPromotions || 0}
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between text-[#747287]">
            <span className="text-xs font-semibold">Orders Discounted</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-[#25233A]">{overview.totalOrdersDiscounted || 0}</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-700">
            Marketplace GMV: {formatLKR(overview.totalGMVDiscounted || 0)}
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between text-[#747287]">
            <span className="text-xs font-semibold">Platform Subsidy</span>
            <DollarSign className="w-4 h-4 text-violet-600" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-violet-700">
              {formatLKR(overview.totalPlatformFundedDiscount || 0)}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-[#747287]">Posted to FinancialLedger as marketing expense</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between text-[#747287]">
            <span className="text-xs font-semibold">Seller Funded Discounts</span>
            <Store className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-amber-700">
              {formatLKR(overview.totalSellerFundedDiscount || 0)}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-[#747287]">Absorbed by participating seller suborders</div>
        </div>
      </div>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Campaigns Table */}
        <div className="bg-white rounded-2xl border border-[#DCD6F5] p-5">
          <h4 className="text-sm font-bold text-[#25233A] mb-3 flex items-center justify-between">
            <span>Top Performing Campaigns</span>
            <span className="text-xs font-normal text-[#747287]">By Total Discount</span>
          </h4>

          {topPromotions.length === 0 ? (
            <p className="text-xs text-[#747287] py-6 text-center">No campaign redemptions recorded yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DCD6F5] text-[#747287]">
                    <th className="pb-2 font-semibold">Campaign</th>
                    <th className="pb-2 font-semibold">Type</th>
                    <th className="pb-2 font-semibold">Orders</th>
                    <th className="pb-2 font-semibold text-right">Discount Given</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {topPromotions.map((p) => (
                    <tr key={p._id} className="hover:bg-[#F3F0FF]/30">
                      <td className="py-2.5 font-medium text-[#25233A]">{p.name}</td>
                      <td className="py-2.5 text-[#747287]">{p.promotionType}</td>
                      <td className="py-2.5 font-semibold text-[#25233A]">
                        {p.metrics?.totalOrdersDiscounted || p.timesUsed || 0}
                      </td>
                      <td className="py-2.5 font-semibold text-[#6655C8] text-right">
                        {formatLKR(p.metrics?.totalDiscountAmount || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Top Coupons Table */}
        <div className="bg-white rounded-2xl border border-[#DCD6F5] p-5">
          <h4 className="text-sm font-bold text-[#25233A] mb-3 flex items-center justify-between">
            <span>Most Redeemed Coupon Vouchers</span>
            <span className="text-xs font-normal text-[#747287]">By Times Used</span>
          </h4>

          {topCoupons.length === 0 ? (
            <p className="text-xs text-[#747287] py-6 text-center">No coupon redemptions recorded yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DCD6F5] text-[#747287]">
                    <th className="pb-2 font-semibold">Coupon Code</th>
                    <th className="pb-2 font-semibold">Benefit</th>
                    <th className="pb-2 font-semibold">Funding</th>
                    <th className="pb-2 font-semibold text-right">Times Used</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {topCoupons.map((c) => (
                    <tr key={c._id} className="hover:bg-[#F3F0FF]/30">
                      <td className="py-2.5 font-mono font-bold text-[#25233A] tracking-wider">{c.code}</td>
                      <td className="py-2.5 text-[#747287]">
                        {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% Off` : formatLKR(c.discountValue)}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            c.fundingType === 'PLATFORM'
                              ? 'bg-violet-100 text-violet-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {c.fundingType}
                        </span>
                      </td>
                      <td className="py-2.5 font-semibold text-[#25233A] text-right">{c.timesUsed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
