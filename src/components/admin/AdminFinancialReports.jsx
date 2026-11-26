import { useState, useEffect, useCallback } from 'react';
import {
  FileSpreadsheet,
  Download,
  Calendar,
  Filter,
  RefreshCw,
  Table,
  CheckCircle2,
  FileText,
  Clock
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import apiClient from '../../services/apiClient.js';
import { formatLKR } from '../../utils/formatters.js';
import AdminFinanceNav from './AdminFinanceNav.jsx';

const REPORT_TYPES = [
  { id: 'MARKETPLACE_SALES', name: 'Marketplace Sales Report', desc: 'Gross order volumes, customer payments, product subtotals, and discounts' },
  { id: 'COMMISSION_EARNINGS', name: 'Platform Commission Earnings', desc: 'Platform fee breakdown on eligible products with historical rates' },
  { id: 'SELLER_EARNINGS', name: 'Merchant Net Earnings', desc: 'Net earnings, commission deducted, and courier reimbursements per merchant' },
  { id: 'COURIER_REIMBURSEMENTS', name: 'Courier Shipping Reimbursements', desc: '100% pass-through proof and 0% platform shipping commission audit' },
  { id: 'SETTLEMENT_HISTORY', name: 'Settlement Payout History', desc: 'Completed and pending bank disbursements with UTR reference numbers' },
  { id: 'REFUND_DEDUCTIONS', name: 'Refunds & Returns Ledger', desc: 'Customer refunds, seller inventory debits, and commission reversals' },
  { id: 'FULL_LEDGER', name: 'Full Double-Entry Ledger', desc: 'Complete immutable append-only ledger transaction dump' },
  { id: 'MONTHLY_SUMMARY', name: 'Monthly Financial Summary', desc: 'High-level financial KPIs grouped by month in Asia/Colombo time' }
];

export default function AdminFinancialReports({ onShowToast }) {
  const [selectedType, setSelectedType] = useState('MARKETPLACE_SALES');
  const [range, setRange] = useState('thisMonth');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        type: selectedType,
        range,
        format: 'json'
      };
      if (range === 'custom') {
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
      }

      const res = await adminService.getFinancialReports(params);
      setReportData(res.data || null);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to generate report preview', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedType, range, startDate, endDate, onShowToast]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const params = new URLSearchParams({
        type: selectedType,
        range,
        format: 'csv'
      });
      if (range === 'custom') {
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
      }

      const token = apiClient.getToken();
      const res = await fetch(`${apiClient.baseURL}/admin/finance/reports?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        throw new Error(`Export failed with HTTP status ${res.status}`);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kade-ceylon-${selectedType.toLowerCase()}-${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      onShowToast?.('CSV report downloaded successfully!', 'success');
    } catch (err) {
      onShowToast?.(err.message || 'Failed to export CSV report', 'error');
    } finally {
      setExporting(false);
    }
  };

  const activeMeta = REPORT_TYPES.find((r) => r.id === selectedType) || REPORT_TYPES[0];
  const items = reportData?.records || reportData?.items || reportData?.data || [];

  return (
    <div className="space-y-6">
      <AdminFinanceNav />

      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-black text-[#25233A] tracking-tight">
              Financial Reporting & Analytics
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Asia/Colombo (SLST)
            </span>
          </div>
          <p className="text-xs text-[#747287]">
            Generate official financial statements, courier pass-through audits, commission breakdowns and export to CSV.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCsv}
            disabled={exporting}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 disabled:opacity-50 transition-colors shadow-xs"
          >
            <Download className={`w-3.5 h-3.5 ${exporting ? 'animate-bounce' : ''}`} />
            <span>{exporting ? 'Exporting CSV...' : 'Download CSV Report'}</span>
          </button>
          <button
            onClick={fetchReport}
            disabled={loading}
            className="p-2 bg-white border border-[#DCD6F5] rounded-xl text-[#747287] hover:bg-[#F3F0FF] transition-colors shadow-xs"
            title="Refresh Report"
          >
            <RefreshCw className={`w-4 h-4 text-[#6655C8] ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Report Type Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            type="button"
            onClick={() => setSelectedType(rt.id)}
            className={`p-3.5 text-left rounded-2xl border transition-all ${
              selectedType === rt.id
                ? 'bg-[#F3F0FF] border-[#6655C8] shadow-xs'
                : 'bg-white border-[#DCD6F5] hover:border-[#6655C8]/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold ${selectedType === rt.id ? 'text-[#6655C8]' : 'text-[#25233A]'}`}>
                {rt.name}
              </span>
              <FileSpreadsheet className={`w-4 h-4 ${selectedType === rt.id ? 'text-[#6655C8]' : 'text-[#747287]'}`} />
            </div>
            <p className="text-[10px] text-[#747287] mt-1 line-clamp-2 leading-relaxed">
              {rt.desc}
            </p>
          </button>
        ))}
      </div>

      {/* Date Range Selector Toolbar */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#25233A] flex items-center">
            <Calendar className="w-3.5 h-3.5 text-[#6655C8] mr-1.5" />
            Reporting Period:
          </span>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="text-xs font-semibold text-[#25233A] border border-[#DCD6F5] rounded-xl px-3 py-1.5 bg-white focus:outline-none"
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

          {range === 'custom' && (
            <div className="flex items-center space-x-2 text-xs">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2 py-1 rounded-xl border border-[#DCD6F5] bg-white text-[#25233A]"
              />
              <span className="text-[#747287]">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2 py-1 rounded-xl border border-[#DCD6F5] bg-white text-[#25233A]"
              />
            </div>
          )}
        </div>

        <div className="text-xs text-[#747287]">
          Showing data for <span className="font-bold text-[#25233A]">{activeMeta.name}</span>
        </div>
      </div>

      {/* Live Data Preview Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#DCD6F5] bg-[#F8F8FC] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Table className="w-4 h-4 text-[#6655C8]" />
            <span className="text-xs font-bold text-[#25233A]">Live Statement Preview</span>
          </div>
          <span className="text-[11px] text-[#747287]">
            {items.length} records retrieved
          </span>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-[#747287]">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
              Compiling financial report...
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-[#747287]">
              <FileSpreadsheet className="w-8 h-8 mx-auto text-[#DCD6F5] mb-2" />
              No financial data recorded for the selected period.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#DCD6F5] bg-[#F8F8FC] text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                  {Object.keys(items[0]).map((key) => (
                    <th key={key} className="py-3 px-4 whitespace-nowrap">
                      {key.replace(/([A-Z])/g, ' $1').toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F0FF]">
                {items.slice(0, 50).map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F3F0FF]/40 transition-colors">
                    {Object.entries(row).map(([k, val], cIdx) => {
                      const isAmount =
                        k.toLowerCase().includes('amount') ||
                        k.toLowerCase().includes('total') ||
                        k.toLowerCase().includes('commission') ||
                        k.toLowerCase().includes('earning') ||
                        k.toLowerCase().includes('fee') ||
                        k.toLowerCase().includes('price') ||
                        k.toLowerCase().includes('subtotal') ||
                        k.toLowerCase().includes('shipping');

                      return (
                        <td key={cIdx} className="py-3 px-4 whitespace-nowrap">
                          {isAmount && typeof val === 'number' ? (
                            <span className="font-mono font-bold text-[#25233A]">
                              {formatLKR(val)}
                            </span>
                          ) : typeof val === 'object' && val !== null ? (
                            JSON.stringify(val)
                          ) : (
                            String(val ?? '-')
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {items.length > 50 && (
          <div className="p-3 text-center text-[11px] text-[#747287] bg-[#F8F8FC] border-t border-[#DCD6F5]">
            Preview limited to 50 rows. Download full CSV report to access all {items.length} records.
          </div>
        )}
      </div>
    </div>
  );
}
