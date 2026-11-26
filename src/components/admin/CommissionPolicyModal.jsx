import { useState, useEffect } from 'react';
import { Percent, ShieldAlert, CheckCircle2, X, RefreshCw, AlertTriangle } from 'lucide-react';
import adminService from '../../services/adminService.js';

export default function CommissionPolicyModal({ onClose, onShowToast }) {
  const [policyData, setPolicyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [newPercentage, setNewPercentage] = useState(10);
  const [effectiveFrom, setEffectiveFrom] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPolicy = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getCommissionPolicy();
      setPolicyData(data);
      if (data?.defaultCommissionRate) {
        setNewPercentage(data.defaultCommissionRate);
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to load commission policy');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicy();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      setError('A mandatory justification of at least 5 characters is required');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const updated = await adminService.updateCommissionPolicy({
        percentage: Number(newPercentage),
        effectiveFrom: effectiveFrom || new Date().toISOString(),
        reason: reason.trim()
      });
      onShowToast?.(`Marketplace default commission rate updated to ${updated.percentage}%!`, 'success');
      await fetchPolicy();
      setReason('');
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to update commission policy');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#25233A]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-[#DCD6F5] rounded-3xl max-w-xl w-full p-6 shadow-2xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-[#747287] hover:bg-[#F3F0FF] hover:text-[#25233A] transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center font-bold">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#25233A]">
              Marketplace Commission Policy Configuration
            </h3>
            <span className="text-xs text-[#747287]">
              Financial Ledger Rules & Revenue Share Architecture
            </span>
          </div>
        </div>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-2">
            <RefreshCw className="w-6 h-6 text-[#6655C8] animate-spin" />
            <span className="text-xs text-[#747287]">Querying active commission rules...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Active Policy Rules Card */}
            <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#DCD6F5] pb-2">
                <span className="font-bold text-[#6655C8] uppercase tracking-wider text-[11px]">
                  Current Active Policy
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  Default: {policyData?.defaultCommissionRate}%
                </span>
              </div>

              <div className="space-y-1.5 text-[#25233A]">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Product Scope:</strong> Commission applies strictly to eligible product selling price only.
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Courier Charges:</strong> Strictly 0% commission (Courier fees are non-commissionable).
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Reimbursement:</strong> Courier reimbursement is 100% payable to the respective dispatching seller.
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Historical Transactions:</strong> Existing orders, invoices, and settlements remain immutable.
                  </span>
                </div>
              </div>
            </div>

            {/* Update Form */}
            <form onSubmit={handleUpdate} className="space-y-3 pt-2">
              <h4 className="text-xs font-bold text-[#25233A] uppercase tracking-wider">
                Configure New Default Policy Rate
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#25233A] mb-1">
                    New Commission Rate (%) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={newPercentage}
                    onChange={(e) => setNewPercentage(e.target.value)}
                    className="w-full text-xs p-2.5 border border-[#DCD6F5] rounded-xl bg-[#F8F8FC]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#25233A] mb-1">
                    Effective From Date
                  </label>
                  <input
                    type="date"
                    value={effectiveFrom}
                    onChange={(e) => setEffectiveFrom(e.target.value)}
                    className="w-full text-xs p-2.5 border border-[#DCD6F5] rounded-xl bg-[#F8F8FC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Mandatory Policy Modification Justification <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="State the administrative justification, board approval, or category review for this rate change..."
                  className="w-full text-xs p-2.5 border border-[#DCD6F5] rounded-xl bg-[#F8F8FC] resize-none"
                  required
                />
                <span className="text-[10px] text-[#747287]">
                  Minimum 5 characters. Stored in append-only system audit log.
                </span>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-[#DCD6F5] text-[#747287] hover:bg-[#F3F0FF] text-xs font-semibold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-2 disabled:opacity-50"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Policy Rule</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
