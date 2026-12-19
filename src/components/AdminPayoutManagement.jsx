import { useState } from 'react';
import {
  DollarSign,
  FileSpreadsheet,
  Printer,
  Calendar,
  Filter,
  AlertOctagon,
  Building,
  PlusCircle,
  AlertTriangle
} from 'lucide-react';
import { formatLKR, formatDate, getPayoutStatusBadge } from '../utils/formatters.js';

export default function AdminPayoutManagement({
  settlements,
  onGenerateSettlement,
  onApproveSettlement,
  onHoldSettlement,
  onReleaseHold,
  onRecordManualPayout,
  onExportCsv
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedSettlement, setSelectedSettlement] = useState(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [showHoldModal, setShowHoldModal] = useState(false);
  const [showPrintableStatement, setShowPrintableStatement] = useState(false);

  // Generation form
  const [periodStart, setPeriodStart] = useState('2026-11-15');
  const [periodEnd, setPeriodEnd] = useState('2026-11-21');
  const [selectedSellerId, setSelectedSellerId] = useState('sel-101');
  const [otherAdjustments, setOtherAdjustments] = useState(0);

  // Manual Payout form
  const [bankName, setBankName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [payoutNotes, setPayoutNotes] = useState('');

  // Hold reason
  const [holdReason, setHoldReason] = useState('');

  // Filter
  const filteredSettlements = settlements.filter((s) => {
    if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
    return true;
  });

  // Export to Excel / CSV
  const handleExportCsvClick = () => {
    onExportCsv(filteredSettlements);
  };

  // Open payout recording modal
  const handleOpenPayoutModal = (settlement) => {
    setSelectedSettlement(settlement);
    setBankName(settlement.seller?.bankAccount?.bankName || '');
    setBranchName(settlement.seller?.bankAccount?.branchName || '');
    setAccountNumber(settlement.seller?.bankAccount?.accountNumber || '');
    setAccountHolderName(settlement.seller?.bankAccount?.accountHolderName || settlement.seller?.storeName || '');
    setPaymentReference(`BOC-MANUAL-${Date.now()}`);
    setPayoutNotes('Weekly seller settlement transferred via Bank of Ceylon Corporate Online Banking');
    setShowPayoutModal(true);
  };

  const handleOpenHoldModal = (settlement) => {
    setSelectedSettlement(settlement);
    setHoldReason('');
    setShowHoldModal(true);
  };

  const handleConfirmPayout = async (e) => {
    e.preventDefault();
    if (!selectedSettlement) return;
    try {
      await onRecordManualPayout(selectedSettlement._id, {
        paymentReference,
        bankName,
        branchName,
        accountNumber,
        accountHolderName,
        paymentDate,
        payoutNotes
      });
      setShowPayoutModal(false);
      setSelectedSettlement(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleConfirmHold = async (e) => {
    e.preventDefault();
    if (!selectedSettlement) return;
    try {
      await onHoldSettlement(selectedSettlement._id, holdReason);
      setShowHoldModal(false);
      setSelectedSettlement(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleConfirmGenerate = async (e) => {
    e.preventDefault();
    try {
      await onGenerateSettlement({
        sellerId: selectedSellerId,
        periodStart,
        periodEnd,
        otherAdjustments: Number(otherAdjustments)
      });
      setShowGenerateModal(false);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <DollarSign className="w-7 h-7 text-amber-600" />
            <span>Weekly Seller Payouts & Settlement Reporting</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Automated settlement calculations with dispute hold protection, previous unpaid balance carryovers, and bank payout records.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => setShowGenerateModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold text-xs shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Generate Weekly Payout</span>
          </button>

          <button
            onClick={handleExportCsvClick}
            className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-sm transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export to Excel (CSV)</span>
          </button>
        </div>
      </div>

      {/* Financial Formula Info Banner */}
      <div className="bg-white text-[#25233A] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-[#DCD6F5]">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#6655C8] uppercase tracking-wider block">
            Statutory Financial Formula
          </span>
          <p className="text-sm font-semibold text-[#25233A]">
            Net Seller Payout = Eligible Sales - Marketplace Commission - Refund Adjustments - Other Adjustments + Previous Balance
          </p>
          <p className="text-xs text-[#747287]">
            Orders with active/unresolved return claims are automatically held to protect marketplace funds.
          </p>
        </div>

        <div className="flex items-center space-x-4 bg-[#F3F0FF] px-4 py-2.5 rounded-xl border border-[#DCD6F5] shrink-0">
          <div>
            <span className="text-xs text-[#747287] block">Total Net Payable</span>
            <span className="text-lg font-bold text-[#6655C8]">
              {formatLKR(settlements.reduce((sum, s) => sum + s.netPayable, 0))}
            </span>
          </div>
          <div className="h-8 w-px bg-[#DCD6F5]"></div>
          <div>
            <span className="text-xs text-[#747287] block">Total Paid Out</span>
            <span className="text-lg font-bold text-[#15803D]">
              {formatLKR(settlements.reduce((sum, s) => sum + (s.amountPaid || 0), 0))}
            </span>
          </div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        <Filter className="w-4 h-4 text-[#747287] shrink-0" />
        {[
          { key: 'ALL', label: 'All Payouts' },
          { key: 'PENDING', label: 'Pending' },
          { key: 'APPROVED', label: 'Approved' },
          { key: 'PAID', label: 'Paid' },
          { key: 'ON_HOLD', label: 'On Hold' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === tab.key
                ? 'bg-[#6655C8] text-white'
                : 'bg-[#F8F8FC] text-[#747287] border border-[#EAE9F1] hover:bg-[#F3F0FF] hover:text-[#6655C8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Illustrative Weekly Summary Report Table matching Prompt Requirements */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <span>Weekly Seller Payout Statement Summary</span>
            <span className="text-xs font-normal text-slate-500">
              (Live data derived directly from database records)
            </span>
          </h3>

          <span className="text-xs text-slate-400 font-mono">
            Reporting Currency: LKR (Sri Lankan Rupee)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 uppercase font-bold text-slate-500 tracking-wider">
              <tr>
                <th className="py-3 px-4">Seller Store</th>
                <th className="py-3 px-4">Reporting Period</th>
                <th className="py-3 px-4 text-center">Eligible Orders</th>
                <th className="py-3 px-4 text-right">Gross Sales (LKR)</th>
                <th className="py-3 px-4 text-right">Commission (LKR)</th>
                <th className="py-3 px-4 text-right">Refunds (LKR)</th>
                <th className="py-3 px-4 text-right font-bold text-amber-900">Net Payable (LKR)</th>
                <th className="py-3 px-4 text-right">Paid (LKR)</th>
                <th className="py-3 px-4 text-right">Outstanding (LKR)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredSettlements.length === 0 ? (
                <tr>
                  <td colSpan="11" className="py-12 text-center text-slate-400">
                    No weekly settlement reports found matching the selected filter.
                  </td>
                </tr>
              ) : (
                filteredSettlements.map((s) => {
                  const badge = getPayoutStatusBadge(s.status);
                  return (
                    <tr key={s._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 block">{s.seller?.storeName}</span>
                        <span className="text-[10px] font-mono text-slate-400">{s.settlementReference}</span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                        {formatDate(s.periodStart)} – {formatDate(s.periodEnd)}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="font-bold text-slate-900">{s.totalEligibleOrders || 0}</span>
                        {s.heldOrdersCount > 0 && (
                          <span
                            title={`${s.heldOrdersCount} order(s) held due to active return dispute`}
                            className="block text-[10px] text-rose-600 font-bold"
                          >
                            ({s.heldOrdersCount} held)
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right font-semibold text-slate-800">
                        {formatLKR(s.totalSales)}
                      </td>

                      <td className="py-3.5 px-4 text-right text-rose-600">
                        -{formatLKR(s.totalCommission)}
                      </td>

                      <td className="py-3.5 px-4 text-right text-rose-600">
                        -{formatLKR(s.totalRefundDeductions)}
                      </td>

                      <td className="py-3.5 px-4 text-right font-extrabold text-amber-900 bg-amber-50/50">
                        {formatLKR(s.netPayable)}
                      </td>

                      <td className="py-3.5 px-4 text-right font-bold text-emerald-600">
                        {formatLKR(s.amountPaid || 0)}
                      </td>

                      <td className="py-3.5 px-4 text-right font-semibold text-slate-600">
                        {formatLKR(s.outstandingBalance || 0)}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                        <button
                          onClick={() => setSelectedSettlement(s)}
                          className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold"
                        >
                          Breakdown
                        </button>

                        {s.status === 'PENDING' && (
                          <button
                            onClick={() => onApproveSettlement(s._id)}
                            className="px-2.5 py-1 rounded bg-[#6655C8] hover:bg-[#5846B7] text-white font-semibold"
                          >
                            Approve
                          </button>
                        )}

                        {s.status === 'APPROVED' && (
                          <button
                            onClick={() => handleOpenPayoutModal(s)}
                            className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                          >
                            Record Payout
                          </button>
                        )}

                        {s.status !== 'PAID' && s.status !== 'ON_HOLD' && (
                          <button
                            onClick={() => handleOpenHoldModal(s)}
                            className="px-2.5 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold"
                          >
                            Hold
                          </button>
                        )}

                        {s.status === 'ON_HOLD' && (
                          <button
                            onClick={() => onReleaseHold(s._id)}
                            className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold"
                          >
                            Release
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout Breakdown Modal */}
      {selectedSettlement && !showPayoutModal && !showHoldModal && !showPrintableStatement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-bold text-slate-900">Weekly Payout Calculation Breakdown</h3>
                  <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {selectedSettlement.settlementReference}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Seller: <span className="font-bold text-slate-800">{selectedSettlement.seller?.storeName}</span> • Period: {formatDate(selectedSettlement.periodStart)} – {formatDate(selectedSettlement.periodEnd)}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowPrintableStatement(true)}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / PDF</span>
                </button>
                <button
                  onClick={() => setSelectedSettlement(null)}
                  className="text-slate-400 hover:text-slate-600 text-xl font-bold ml-2"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Formula Calculation Summary Grid */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Financial Audit Breakdown
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Gross Sales:</span>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    +{formatLKR(selectedSettlement.totalSales)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Marketplace Comm.:</span>
                  <p className="font-bold text-rose-600 text-sm mt-0.5">
                    -{formatLKR(selectedSettlement.totalCommission)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Refund Deductions:</span>
                  <p className="font-bold text-rose-600 text-sm mt-0.5">
                    -{formatLKR(selectedSettlement.totalRefundDeductions)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Previous Unpaid Bal:</span>
                  <p className="font-bold text-slate-700 text-sm mt-0.5">
                    +{formatLKR(selectedSettlement.previousUnpaidBalance || 0)}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 block">Net Payable to Seller:</span>
                  <span className="text-xl font-black text-amber-600">
                    {formatLKR(selectedSettlement.netPayable)}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Payout Status:</span>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${getPayoutStatusBadge(selectedSettlement.status).bg} ${getPayoutStatusBadge(selectedSettlement.status).text} ${getPayoutStatusBadge(selectedSettlement.status).border}`}
                  >
                    {getPayoutStatusBadge(selectedSettlement.status).label}
                  </span>
                </div>
              </div>
            </div>

            {/* Held Orders Warning if any */}
            {selectedSettlement.heldOrdersCount > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start space-x-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">
                    {selectedSettlement.heldOrdersCount} Order(s) Currently Held ({formatLKR(selectedSettlement.heldAmount)})
                  </span>
                  <span>
                    Orders with unresolved return claims or dispute tickets have their payable portion held to prevent negative balances. These will automatically roll over once resolved.
                  </span>
                </div>
              </div>
            )}

            {/* Bank Snapshot */}
            <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs space-y-1">
              <span className="font-bold text-slate-700 uppercase tracking-wider block text-[10px]">
                Seller Remittance Bank Account Snapshot
              </span>
              <p className="font-semibold text-slate-900">
                {selectedSettlement.seller?.bankAccount?.bankName || 'Bank of Ceylon'} •{' '}
                {selectedSettlement.seller?.bankAccount?.branchName || 'Colombo'}
              </p>
              <p className="text-slate-600">
                Account Holder: {selectedSettlement.seller?.bankAccount?.accountHolderName || selectedSettlement.seller?.storeName} • Account No:{' '}
                <span className="font-mono font-bold text-slate-800">
                  {selectedSettlement.seller?.bankAccount?.accountNumber || '1234567890'}
                </span>
              </p>
            </div>

            {/* Itemized Orders Breakdown */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Itemized Orders in Settlement Period
              </h4>

              <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
                {selectedSettlement.items && selectedSettlement.items.length > 0 ? (
                  selectedSettlement.items.map((item, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 flex items-center justify-between ${
                        item.isHeld ? 'bg-amber-50/50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-slate-800">#{item.orderNumber}</span>
                          {item.isHeld && (
                            <span className="text-[10px] px-1.5 py-0.5 bg-rose-100 text-rose-800 rounded font-bold">
                              HELD: {item.holdReason}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          Delivered {formatDate(item.deliveredAt)} • {item.itemCount} item(s)
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-slate-900 block">{formatLKR(item.grossAmount)}</span>
                        <span className="text-[10px] text-slate-400">
                          Comm: -{formatLKR(item.commissionAmount)}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-slate-400 text-xs">No itemized orders recorded.</div>
                )}
              </div>
            </div>

            {/* Itemized Refund Deductions */}
            {selectedSettlement.refundItems && selectedSettlement.refundItems.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Refund Deductions Applied
                </h4>

                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
                  {selectedSettlement.refundItems.map((ref, idx) => (
                    <div key={idx} className="p-2.5 flex items-center justify-between bg-rose-50/30">
                      <div>
                        <span className="font-mono font-bold text-rose-800">{ref.refundNumber}</span>
                        <span className="text-slate-500 block text-[11px]">Original Order #{ref.orderNumber}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-rose-700 block">-{formatLKR(ref.sellerDeduction)}</span>
                        <span className="text-[10px] text-slate-400">
                          Comm. Adjustment: -{formatLKR(ref.commissionAdjustment)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Record Manual Payout Modal */}
      {showPayoutModal && selectedSettlement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Building className="w-5 h-5 text-emerald-600" />
                <span>Record Manual Bank Transfer Payout</span>
              </h3>
              <button
                onClick={() => setShowPayoutModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleConfirmPayout} className="space-y-3.5 text-xs">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <span className="text-slate-500 block">Total Net Amount to Disburse:</span>
                <span className="text-xl font-black text-emerald-700">
                  {formatLKR(selectedSettlement.netPayable)}
                </span>
                <p className="text-[11px] text-emerald-800 mt-1">
                  Payee: {selectedSettlement.seller?.storeName}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Branch Name</label>
                  <input
                    type="text"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Account Number</label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Account Holder</label>
                  <input
                    type="text"
                    value={accountHolderName}
                    onChange={(e) => setAccountHolderName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">
                    Bank Slip / Transaction Reference
                  </label>
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="e.g. BOC-TX-998811"
                    className="w-full border border-slate-300 rounded-xl p-2 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Payment Date</label>
                  <input
                    type="date"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Payout Notes</label>
                <textarea
                  rows="2"
                  value={payoutNotes}
                  onChange={(e) => setPayoutNotes(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPayoutModal(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                >
                  Confirm & Mark as Paid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hold Modal */}
      {showHoldModal && selectedSettlement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 text-rose-600" />
              <span>Place Payout on Hold</span>
            </h3>

            <form onSubmit={handleConfirmHold} className="space-y-3 text-xs">
              <p className="text-slate-600">
                Enter the compliance or dispute reason for placing this payout on hold. Payout will not be disbursed until manually released.
              </p>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Hold Reason</label>
                <textarea
                  rows="3"
                  value={holdReason}
                  onChange={(e) => setHoldReason(e.target.value)}
                  placeholder="e.g. Bank account mismatch / KYC compliance audit required"
                  className="w-full border border-slate-300 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowHoldModal(false)}
                  className="px-3 py-1.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl font-bold bg-rose-600 hover:bg-rose-700 text-white"
                >
                  Confirm Hold
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Generate Weekly Payout Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-500" />
                <span>Generate Weekly Settlement</span>
              </h3>
              <button
                onClick={() => setShowGenerateModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleConfirmGenerate} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Target Seller</label>
                <select
                  value={selectedSellerId}
                  onChange={(e) => setSelectedSellerId(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 font-semibold"
                >
                  <option value="sel-101">Royal Ceylon Horology</option>
                  <option value="sel-102">Aura of Lanka Perfumery</option>
                  <option value="sel-103">Ceylon Heritage Artifacts</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Period Start</label>
                  <input
                    type="date"
                    value={periodStart}
                    onChange={(e) => setPeriodStart(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Period End</label>
                  <input
                    type="date"
                    value={periodEnd}
                    onChange={(e) => setPeriodEnd(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Other Approved Adjustments (Cents)
                </label>
                <input
                  type="number"
                  value={otherAdjustments}
                  onChange={(e) => setOtherAdjustments(e.target.value)}
                  placeholder="0"
                  className="w-full border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="px-3 py-1.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 text-slate-950"
                >
                  Calculate & Generate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Statement View */}
      {showPrintableStatement && selectedSettlement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl border border-slate-300 space-y-6 text-slate-900">
            <div className="flex items-center justify-between pb-4 border-b-2 border-slate-900">
              <div>
                <h2 className="text-xl font-black tracking-tight">KADE CEYLON MARKETPLACE</h2>
                <p className="text-xs text-slate-500">Official Weekly Seller Remittance Statement</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs font-bold block">{selectedSettlement.settlementReference}</span>
                <span className="text-xs text-slate-400">Date: {new Date().toLocaleDateString('en-GB')}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 font-bold uppercase block text-[10px]">Seller Store</span>
                <p className="font-bold text-sm">{selectedSettlement.seller?.storeName}</p>
                <p className="text-slate-600">{selectedSettlement.seller?.businessEmail}</p>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase block text-[10px]">Settlement Period</span>
                <p className="font-semibold text-xs">
                  {formatDate(selectedSettlement.periodStart)} to {formatDate(selectedSettlement.periodEnd)}
                </p>
                <p className="text-slate-500">Eligible Orders: {selectedSettlement.totalEligibleOrders || 0}</p>
              </div>
            </div>

            <table className="w-full text-xs border border-slate-200">
              <thead className="bg-slate-100 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-2 text-left">Description</th>
                  <th className="p-2 text-right">Amount (LKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-2">Gross Eligible Sales</td>
                  <td className="p-2 text-right font-semibold">{formatLKR(selectedSettlement.totalSales)}</td>
                </tr>
                <tr>
                  <td className="p-2 text-rose-600">Marketplace Commission (Deduction)</td>
                  <td className="p-2 text-right text-rose-600 font-semibold">
                    -{formatLKR(selectedSettlement.totalCommission)}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 text-rose-600">Refund Deductions (Customer Returns)</td>
                  <td className="p-2 text-right text-rose-600 font-semibold">
                    -{formatLKR(selectedSettlement.totalRefundDeductions)}
                  </td>
                </tr>
                <tr>
                  <td className="p-2">Previous Unpaid Balance (Carried Forward)</td>
                  <td className="p-2 text-right font-semibold">
                    +{formatLKR(selectedSettlement.previousUnpaidBalance || 0)}
                  </td>
                </tr>
                <tr className="bg-amber-50 font-bold">
                  <td className="p-2 text-sm text-amber-950">Net Total Payable to Seller</td>
                  <td className="p-2 text-right text-sm text-amber-950">{formatLKR(selectedSettlement.netPayable)}</td>
                </tr>
              </tbody>
            </table>

            <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
              Remittance Account: {selectedSettlement.seller?.bankAccount?.bankName} (A/C: {selectedSettlement.seller?.bankAccount?.accountNumber})
              {selectedSettlement.paymentReference && (
                <div className="font-bold text-slate-800 mt-1">
                  Payment Reference: {selectedSettlement.paymentReference} (Paid: {formatDate(selectedSettlement.paidAt)})
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowPrintableStatement(false)}
                className="px-4 py-2 bg-[#6655C8] hover:bg-[#5846B7] text-white rounded-xl text-xs font-bold"
              >
                Close Statement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
