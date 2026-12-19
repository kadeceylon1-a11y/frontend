import { useState, useEffect, useCallback } from 'react';
import sellerPortalService from '../../services/sellerPortalService.js';
import { formatLKR, formatDate, downloadCsv } from '../../utils/formatters.js';
import {
  BadgeDollarSign,
  TrendingUp,
  Download,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Wallet,
  ShieldCheck,
  RefreshCw,
  Info,
  Truck
} from 'lucide-react';

export default function SellerFinancesView() {
  const [settlements, setSettlements] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFinances = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [settleRes, dashRes] = await Promise.allSettled([
        sellerPortalService.getSettlements(),
        sellerPortalService.getDashboard()
      ]);

      if (settleRes.status === 'fulfilled') {
        const list = Array.isArray(settleRes.value) ? settleRes.value : settleRes.value?.settlements || [];
        setSettlements(list);
      }
      if (dashRes.status === 'fulfilled') {
        setDashboardData(dashRes.value);
      }
    } catch (err) {
      console.error('Failed to load seller financial data:', err);
      setError(err.message || 'Unable to load financial ledger statements.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFinances();
  }, [loadFinances]);

  const handleExportCsv = (settlement) => {
    const csvContent = [
      'Settlement Reference,Billing Period Start,Billing Period End,Gross Product Sales (LKR),Platform Commission (LKR),Courier Fee Reimbursement (LKR),Refund Deductions (LKR),Net Payable (LKR),Settlement Status,Bank Reference',
      `"${settlement.settlementReference}","${formatDate(settlement.periodStart)}","${formatDate(settlement.periodEnd)}","${((settlement.totalSales || 0) / 100).toFixed(2)}","${((settlement.totalCommission || 0) / 100).toFixed(2)}","${((settlement.shippingReimbursement || 0) / 100).toFixed(2)}","${((settlement.totalRefundDeductions || 0) / 100).toFixed(2)}","${((settlement.netPayable || 0) / 100).toFixed(2)}","${settlement.status}","${settlement.paymentReference || 'PENDING'}"`
    ].join('\n');

    downloadCsv(`KadeCeylon_Settlement_${settlement.settlementReference}.csv`, csvContent);
  };

  const totalGross = dashboardData?.totalSales || 0;
  const availableEarnings = dashboardData?.availableEarnings || 0;
  const pendingEarnings = dashboardData?.pendingEarnings || 0;
  const paidSettlements = dashboardData?.paidSettlements || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
            Financial Ledger &amp; Weekly Payouts
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Audited financial ledger, weekly bank transfers, and 100% courier fee reimbursements.
          </p>
        </div>

        <button
          type="button"
          onClick={loadFinances}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl border border-[#EAE9F1] text-xs font-semibold text-[#747287] hover:bg-[#F8F8FC]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Ledger</span>
        </button>
      </div>

      {/* Critical Business Rule Banner */}
      <div className="p-5 rounded-3xl bg-white border border-[#DCD6F5] shadow-xs space-y-3">
        <div className="flex items-center space-x-2 text-[#6655C8] font-bold text-xs uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Kade Ceylon Authoritative Financial Protection</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#747287]">
          <div className="space-y-1">
            <span className="font-bold text-[#25233A] block">Zero Commission on Shipping Charges</span>
            <p className="text-[11px] leading-relaxed">
              Platform commission applies exclusively to eligible product selling value. Customer shipping fees are reimbursed 100% directly to the seller with zero deduction.
            </p>
          </div>
          <div className="space-y-1">
            <span className="font-bold text-[#25233A] block">Immutable Ledger &amp; Weekly Settlement</span>
            <p className="text-[11px] leading-relaxed">
              Disbursements occur weekly via direct bank transfer (SLIPS/CEFT) to your verified Sri Lankan commercial bank account.
            </p>
          </div>
        </div>
      </div>

      {/* Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
            Gross Sales
          </span>
          <div className="text-2xl font-black text-[#25233A]">
            {formatLKR(totalGross / 100)}
          </div>
          <p className="text-[11px] text-[#747287]">Total settled customer orders</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Available Earnings
          </span>
          <div className="text-2xl font-black text-emerald-700">
            {formatLKR(availableEarnings / 100)}
          </div>
          <p className="text-[11px] text-[#747287]">Due in upcoming weekly cycle</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
            In Transit / Returns Hold
          </span>
          <div className="text-2xl font-black text-amber-600">
            {formatLKR(pendingEarnings / 100)}
          </div>
          <p className="text-[11px] text-[#747287]">Protected during 7-day return window</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6655C8]">
            Transferred Payouts
          </span>
          <div className="text-2xl font-black text-[#6655C8]">
            {formatLKR(paidSettlements / 100)}
          </div>
          <p className="text-[11px] text-[#747287]">Successfully wired to your bank</p>
        </div>
      </div>

      {/* Weekly Statements Table */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#EAE9F1]">
          <div>
            <h2 className="text-base font-extrabold text-[#25233A]">
              Weekly Settlement Statements
            </h2>
            <p className="text-[11px] text-[#747287]">
              Itemized billing cycles and direct bank transfer records
            </p>
          </div>
          <span className="text-xs text-[#747287] font-semibold">
            {settlements.length} Statements on File
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-[#F8F8FC] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="py-12 text-center text-xs text-rose-600 space-y-2">
            <p>{error}</p>
            <button
              onClick={loadFinances}
              className="px-3 py-1.5 bg-[#6655C8] text-white rounded-xl font-bold"
            >
              Retry
            </button>
          </div>
        ) : settlements.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <BadgeDollarSign className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-[#25233A]">No Settlement Statements Yet</h3>
            <p className="text-xs text-[#747287] max-w-sm mx-auto">
              Weekly settlements are generated automatically every Monday for delivered customer packages.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8FC] text-[#747287] uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Statement Ref</th>
                  <th className="px-4 py-3">Billing Period</th>
                  <th className="px-4 py-3">Gross Product Value</th>
                  <th className="px-4 py-3">Commission Deducted</th>
                  <th className="px-4 py-3">Courier Reimbursement</th>
                  <th className="px-4 py-3">Net Payable</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 rounded-r-xl text-right">Download CSV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE9F1]">
                {settlements.map((s) => (
                  <tr key={s._id} className="hover:bg-[#F8F8FC] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#6655C8]">
                      {s.settlementReference}
                    </td>
                    <td className="px-4 py-3 text-[#747287] text-[11px]">
                      {formatDate(s.periodStart)} – {formatDate(s.periodEnd)}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#25233A]">
                      {formatLKR((s.totalSales || 0) / 100)}
                    </td>
                    <td className="px-4 py-3 text-rose-600 font-semibold">
                      -{formatLKR((s.totalCommission || 0) / 100)}
                    </td>
                    <td className="px-4 py-3 text-emerald-700 font-bold">
                      +{formatLKR((s.shippingReimbursement || 0) / 100)}
                    </td>
                    <td className="px-4 py-3 font-black text-[#25233A]">
                      {formatLKR((s.netPayable || 0) / 100)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          s.status === 'PAID'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : s.status === 'APPROVED'
                            ? 'bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleExportCsv(s)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold text-xs hover:bg-[#DCD6F5]/50 transition-all"
                        title="Download CSV Statement"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
