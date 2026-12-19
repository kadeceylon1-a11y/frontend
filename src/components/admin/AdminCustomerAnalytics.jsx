import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  UserCheck, 
  UserX, 
  TrendingUp, 
  MessageSquare, 
  RotateCcw, 
  Clock, 
  ShieldCheck, 
  AlertCircle, 
  DollarSign, 
  Award, 
  BarChart3, 
  PieChart, 
  Calendar,
  Loader2,
  RefreshCw,
  Scale
} from 'lucide-react';
import adminService from '../../services/adminService';

export default function AdminCustomerAnalytics() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    dateFrom: '',
    dateTo: ''
  });

  const [customerData, setCustomerData] = useState(null);
  const [supportData, setSupportData] = useState(null);
  const [returnsData, setReturnsData] = useState(null);

  const fetchAllAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        dateFrom: dateRange.dateFrom || undefined,
        dateTo: dateRange.dateTo || undefined
      };

      const [cRes, sRes, rRes] = await Promise.all([
        adminService.getCustomerAnalytics(params),
        adminService.getSupportAnalytics(params),
        adminService.getReturnsAnalytics(params)
      ]);

      setCustomerData(cRes?.data || cRes);
      setSupportData(sRes?.data || sRes);
      setReturnsData(rRes?.data || rRes);
    } catch (err) {
      console.error('Failed to load analytics', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to aggregate analytics data');
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchAllAnalytics();
  }, [fetchAllAnalytics]);

  const handleResetDates = () => {
    setDateRange({ dateFrom: '', dateTo: '' });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#25233A]">Customer & Support Analytics</h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Phase 4.5
            </span>
          </div>
          <p className="text-xs text-[#747287] mt-1">
            Real-time intelligence on customer retention, inquiry volumes, return patterns, and support resolution KPIs (Asia/Colombo).
          </p>
        </div>

        {/* Date Range Controls */}
        <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-xl border border-[#DCD6F5] shadow-xs">
          <Calendar className="w-4 h-4 text-[#747287] ml-1" />
          <input
            type="date"
            value={dateRange.dateFrom}
            onChange={(e) => setDateRange(prev => ({ ...prev, dateFrom: e.target.value }))}
            className="text-xs px-2 py-1 rounded-lg border border-gray-200 bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
          />
          <span className="text-xs text-[#747287]">to</span>
          <input
            type="date"
            value={dateRange.dateTo}
            onChange={(e) => setDateRange(prev => ({ ...prev, dateTo: e.target.value }))}
            className="text-xs px-2 py-1 rounded-lg border border-gray-200 bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
          />
          <button
            onClick={fetchAllAnalytics}
            className="p-1.5 text-[#6655C8] hover:bg-[#F3F0FF] rounded-lg transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {(dateRange.dateFrom || dateRange.dateTo) && (
            <button
              onClick={handleResetDates}
              className="text-xs text-[#747287] hover:text-[#25233A] px-2"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Customers */}
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#747287] uppercase tracking-wider block">Total Customers</span>
            <p className="text-2xl font-bold text-[#25233A] mt-1">
              {loading ? '...' : (customerData?.totalCustomers ?? 0).toLocaleString()}
            </p>
            <div className="flex items-center gap-2 mt-1 text-[11px]">
              <span className="text-emerald-600 font-medium">
                {customerData?.activeCustomers ?? 0} active
              </span>
              <span className="text-gray-300">&bull;</span>
              <span className="text-rose-600 font-medium">
                {customerData?.suspendedCustomers ?? 0} suspended
              </span>
            </div>
          </div>
          <div className="p-3 bg-[#F3F0FF] text-[#6655C8] rounded-xl border border-[#DCD6F5]">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Support Tickets */}
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#747287] uppercase tracking-wider block">Total Inquiries</span>
            <p className="text-2xl font-bold text-[#25233A] mt-1">
              {loading ? '...' : (supportData?.totalTickets ?? 0).toLocaleString()}
            </p>
            <p className="text-[11px] text-[#6655C8] mt-1 font-medium">
              {supportData?.byStatus?.OPEN ?? 0} currently open
            </p>
          </div>
          <div className="p-3 bg-[#F3F0FF] text-[#6655C8] rounded-xl border border-[#DCD6F5]">
            <MessageSquare className="w-6 h-6" />
          </div>
        </div>

        {/* Avg Resolution Hours */}
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#747287] uppercase tracking-wider block">Avg Resolution Time</span>
            <p className="text-2xl font-bold text-[#25233A] mt-1">
              {loading ? '...' : `${supportData?.avgResolutionHours ?? 0} hrs`}
            </p>
            <p className="text-[11px] text-[#747287] mt-1">First response to resolution</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-200">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Total Returns Processed */}
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#747287] uppercase tracking-wider block">Return Requests</span>
            <p className="text-2xl font-bold text-[#25233A] mt-1">
              {loading ? '...' : (returnsData?.totalReturns ?? 0).toLocaleString()}
            </p>
            <p className="text-[11px] text-[#6655C8] mt-1 font-medium">
              Rs. {(returnsData?.totalRefundedAmount || 0).toLocaleString()} refunded
            </p>
          </div>
          <div className="p-3 bg-[#F3F0FF] text-[#6655C8] rounded-xl border border-[#DCD6F5]">
            <RotateCcw className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Detail Analysis Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Support by Category */}
        <div className="bg-white p-5 rounded-2xl border border-[#DCD6F5] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#25233A] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#6655C8]" />
              Support Volume by Category
            </h3>
            <span className="text-[11px] text-[#747287]">Customer Inquiries</span>
          </div>

          <div className="space-y-3">
            {supportData?.byCategory && Object.keys(supportData.byCategory).length > 0 ? (
              Object.entries(supportData.byCategory).map(([cat, count]) => {
                const total = supportData.totalTickets || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#25233A]">{cat}</span>
                      <span className="text-[#747287] font-medium">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-[#6655C8] h-full rounded-full transition-all duration-500" 
                        style={{ width: `${pct}%` }} 
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-[#747287] py-6 text-center">No categorized support volume available.</p>
            )}
          </div>
        </div>

        {/* Return Reasons Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-[#DCD6F5] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#25233A] flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[#6655C8]" />
              Return Reasons Distribution
            </h3>
            <span className="text-[11px] text-[#747287]">Reverse Logistics</span>
          </div>

          <div className="space-y-3">
            {returnsData?.byReason && Object.keys(returnsData.byReason).length > 0 ? (
              Object.entries(returnsData.byReason).map(([reason, count]) => {
                const total = returnsData.totalReturns || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={reason} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#25233A]">{reason}</span>
                      <span className="text-[#747287] font-medium">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-[#6655C8] h-full rounded-full transition-all duration-500" 
                        style={{ width: `${pct}%` }} 
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-[#747287] py-6 text-center">No return reason metrics recorded.</p>
            )}
          </div>
        </div>
      </div>

      {/* Top Customers by Spend Table */}
      <div className="bg-white rounded-2xl border border-[#DCD6F5] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-[#F3F0FF]/40 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#25233A] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#6655C8]" />
            Top Marketplace Customers by Spend
          </h3>
          <span className="text-[11px] text-[#747287]">Cumulative completed order value</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F3F0FF]/20 text-[#747287] uppercase text-[10px] font-semibold border-b border-gray-100">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Customer Name</th>
                <th className="px-4 py-3">Email Address</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Completed Orders</th>
                <th className="px-4 py-3 text-right">Total Spend (LKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[#25233A]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#747287]">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                    Calculating top spenders...
                  </td>
                </tr>
              ) : !customerData?.topCustomersBySpend || customerData.topCustomersBySpend.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#747287]">
                    No customer spend data available yet.
                  </td>
                </tr>
              ) : (
                customerData.topCustomersBySpend.map((c, idx) => (
                  <tr key={c._id || idx} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-4 py-3 font-bold text-[#6655C8]">#{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold">{c.fullName || 'Customer'}</td>
                    <td className="px-4 py-3 text-[#747287]">{c.email}</td>
                    <td className="px-4 py-3 text-[#747287]">{c.phoneNumber || '—'}</td>
                    <td className="px-4 py-3 font-medium">{c.totalOrders || 0}</td>
                    <td className="px-4 py-3 text-right font-bold text-[#25233A]">
                      Rs. {(c.totalSpend || 0).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
