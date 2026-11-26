import { Download } from 'lucide-react';
import { formatLKR, formatDate, getPayoutStatusBadge, getReturnStatusBadge, downloadCsv } from '../utils/formatters.js';

export default function SellerDashboard({
  settlements,
  returns,
  sellerName = 'Royal Ceylon Horology',
  activeSubTab = 'overview',
  onSubTabChange
}) {
  // Filter records for this seller
  const sellerSettlements = settlements.filter(
    (s) => s.seller?.storeName === sellerName || s.seller?._id === 'sel-101'
  );

  const sellerReturns = returns.filter(
    (r) => r.seller?.storeName === sellerName || r.seller?._id === 'sel-101'
  );

  // Financial aggregates
  const totalSales = sellerSettlements.reduce((sum, s) => sum + s.totalSales, 0);
  const totalCommission = sellerSettlements.reduce((sum, s) => sum + s.totalCommission, 0);
  const totalRefunds = sellerSettlements.reduce((sum, s) => sum + s.totalRefundDeductions, 0);
  const netEarnings = sellerSettlements.reduce((sum, s) => sum + s.netPayable, 0);
  const totalPaid = sellerSettlements.reduce((sum, s) => sum + (s.amountPaid || 0), 0);
  const outstanding = sellerSettlements.reduce((sum, s) => sum + (s.outstandingBalance || 0), 0);

  const handleDownloadStatementCsv = (settlement) => {
    const csvContent = [
      'Settlement Reference,Seller,Period Start,Period End,Gross Sales,Commission,Refunds,Net Payable,Status,Payment Reference',
      `"${settlement.settlementReference}","${settlement.seller?.storeName}","${settlement.periodStart}","${settlement.periodEnd}","${(settlement.totalSales / 100).toFixed(2)}","${(settlement.totalCommission / 100).toFixed(2)}","${(settlement.totalRefundDeductions / 100).toFixed(2)}","${(settlement.netPayable / 100).toFixed(2)}","${settlement.status}","${settlement.paymentReference || ''}"`
    ].join('\n');

    downloadCsv(`Statement_${settlement.settlementReference}.csv`, csvContent);
  };

  return (
    <div className="space-y-6">
      {/* Seller Header */}
      <div className="bg-white text-[#25233A] rounded-2xl p-6 border border-[#EAE9F1] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#25233A]">{sellerName}</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Verified Merchant
            </span>
          </div>
          <p className="text-xs text-[#747287] mt-1">
            Merchant ID: <span className="font-mono text-[#25233A] font-medium">SEL-CEYLON-0101</span> • Category: Luxury Watches & Lifestyle
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onSubTabChange('overview')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeSubTab === 'overview'
                ? 'bg-[#6655C8] text-white shadow-xs'
                : 'bg-[#F8F8FC] text-[#747287] hover:text-[#25233A] hover:bg-[#F3F0FF] border border-[#EAE9F1]'
            }`}
          >
            Financial Overview
          </button>
          <button
            onClick={() => onSubTabChange('seller-returns')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeSubTab === 'seller-returns'
                ? 'bg-[#6655C8] text-white shadow-xs'
                : 'bg-[#F8F8FC] text-[#747287] hover:text-[#25233A] hover:bg-[#F3F0FF] border border-[#EAE9F1]'
            }`}
          >
            Return Requests ({sellerReturns.length})
          </button>
        </div>
      </div>

      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Financial Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div className="bg-white border border-[#EAE9F1] rounded-2xl p-4 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287] block">Gross Sales</span>
              <p className="text-lg font-bold text-[#25233A] mt-1">{formatLKR(totalSales)}</p>
              <span className="text-[10px] text-[#747287] mt-0.5 block">Eligible orders</span>
            </div>

            <div className="bg-white border border-[#EAE9F1] rounded-2xl p-4 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287] block">Commission</span>
              <p className="text-lg font-bold text-[#DC2626] mt-1">-{formatLKR(totalCommission)}</p>
              <span className="text-[10px] text-[#747287] mt-0.5 block">Avg 10% platform fee</span>
            </div>

            <div className="bg-white border border-[#EAE9F1] rounded-2xl p-4 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287] block">Refund Deductions</span>
              <p className="text-lg font-bold text-[#DC2626] mt-1">-{formatLKR(totalRefunds)}</p>
              <span className="text-[10px] text-[#747287] mt-0.5 block">Customer returns</span>
            </div>

            <div className="bg-[#F3F0FF] border border-[#DCD6F5] rounded-2xl p-4 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6655C8] block">Total Net Payable</span>
              <p className="text-lg font-bold text-[#6655C8] mt-1">{formatLKR(netEarnings)}</p>
              <span className="text-[10px] text-[#6655C8]/80 mt-0.5 block">Calculated earnings</span>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#15803D] block">Amount Received</span>
              <p className="text-lg font-bold text-[#15803D] mt-1">{formatLKR(totalPaid)}</p>
              <span className="text-[10px] text-[#15803D]/80 mt-0.5 block">Transferred to bank</span>
            </div>

            <div className="bg-white border border-[#EAE9F1] rounded-2xl p-4 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287] block">Outstanding</span>
              <p className="text-lg font-bold text-[#25233A] mt-1">{formatLKR(outstanding)}</p>
              <span className="text-[10px] text-[#747287] mt-0.5 block">Scheduled for next batch</span>
            </div>
          </div>

          {/* Weekly Payout Statements Table */}
          <div className="bg-white border border-[#EAE9F1] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-[#EAE9F1] flex items-center justify-between">
              <h3 className="font-bold text-[#25233A] text-sm">Weekly Payout Statements</h3>
              <span className="text-xs text-[#747287]">Showing {sellerSettlements.length} settlement cycles</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F8FC] border-b border-[#EAE9F1] font-bold uppercase tracking-wider text-[#747287]">
                  <tr>
                    <th className="py-3 px-4">Settlement Reference</th>
                    <th className="py-3 px-4">Period</th>
                    <th className="py-3 px-4 text-center">Orders</th>
                    <th className="py-3 px-4 text-right">Gross Sales</th>
                    <th className="py-3 px-4 text-right">Commission</th>
                    <th className="py-3 px-4 text-right">Refunds</th>
                    <th className="py-3 px-4 text-right font-bold text-[#6655C8]">Net Payable</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Statement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE9F1] text-[#25233A]">
                  {sellerSettlements.map((s) => {
                    const badge = getPayoutStatusBadge(s.status);
                    return (
                      <tr key={s._id} className="hover:bg-[#F8F8FC]/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#25233A]">
                          {s.settlementReference}
                        </td>
                        <td className="py-3.5 px-4 text-[#747287]">
                          {formatDate(s.periodStart)} – {formatDate(s.periodEnd)}
                        </td>
                        <td className="py-3.5 px-4 text-center font-semibold">
                          {s.totalEligibleOrders}
                          {s.heldOrdersCount > 0 && (
                            <span className="block text-[10px] text-[#DC2626]">({s.heldOrdersCount} held)</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium">{formatLKR(s.totalSales)}</td>
                        <td className="py-3.5 px-4 text-right text-[#DC2626]">-{formatLKR(s.totalCommission)}</td>
                        <td className="py-3.5 px-4 text-right text-[#DC2626]">-{formatLKR(s.totalRefundDeductions)}</td>
                        <td className="py-3.5 px-4 text-right font-bold text-[#6655C8]">{formatLKR(s.netPayable)}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleDownloadStatementCsv(s)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#F3F0FF] hover:bg-[#DCD6F5]/60 text-[#6655C8] border border-[#DCD6F5] font-semibold transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download CSV</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Return Requests Tab */}
      {activeSubTab === 'seller-returns' && (
        <div className="bg-white border border-[#EAE9F1] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#EAE9F1] flex items-center justify-between">
            <h3 className="font-bold text-[#25233A] text-sm">Store Return Claims & Financial Adjustments</h3>
            <span className="text-xs text-[#747287]">Customer requests on your items</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8FC] border-b border-[#EAE9F1] font-bold uppercase tracking-wider text-[#747287]">
                <tr>
                  <th className="py-3 px-4">Claim #</th>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4 text-right">Refund Deduction</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE9F1] text-[#25233A]">
                {sellerReturns.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-[#747287]">
                      No return claims on your products.
                    </td>
                  </tr>
                ) : (
                  sellerReturns.map((ret) => {
                    const badge = getReturnStatusBadge(ret.status);
                    return (
                      <tr key={ret._id} className="hover:bg-[#F8F8FC]/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#25233A]">{ret.returnNumber}</td>
                        <td className="py-3.5 px-4 font-medium">#{ret.order?.orderNumber}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold block">{ret.productSnapshot?.name}</span>
                          <span className="text-[#747287]">Qty: {ret.quantity}</span>
                        </td>
                        <td className="py-3.5 px-4 text-[#DC2626] font-medium">{ret.returnReason}</td>
                        <td className="py-3.5 px-4 text-right font-bold text-[#DC2626]">
                          -{formatLKR(ret.approvedRefundAmount || ret.originalItemAmount)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#747287] max-w-xs truncate">
                          {ret.adminNotes || ret.inspection?.notes || ret.customerComments || '—'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
