import { useState } from 'react';
import { AlertTriangle, CheckCircle2, X, RefreshCw } from 'lucide-react';
import adminService from '../../services/adminService.js';

export default function SellerStatusDialog({ seller, onClose, onSuccess, onShowToast }) {
  const isSuspending = seller.status === 'APPROVED';
  const targetStatus = isSuspending ? 'SUSPENDED' : 'APPROVED';

  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      setError('A mandatory reason of at least 5 characters is required');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const updated = await adminService.updateSellerStatus(seller._id, {
        status: targetStatus,
        reason: reason.trim()
      });
      onShowToast?.(
        `Seller store '${updated.storeName}' has been ${isSuspending ? 'suspended' : 'reactivated'} successfully.`,
        'success'
      );
      onSuccess?.(updated);
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to update seller status');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#25233A]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-[#DCD6F5] rounded-3xl max-w-md w-full p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-[#747287] hover:bg-[#F3F0FF] hover:text-[#25233A] transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${
              isSuspending ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {isSuspending ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#25233A]">
              {isSuspending ? 'Suspend Seller Store' : 'Reactivate Seller Store'}
            </h3>
            <span className="text-xs text-[#747287]">{seller.storeName}</span>
          </div>
        </div>

        {isSuspending && (
          <div className="p-3 mb-4 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 space-y-1">
            <span className="font-bold">Operational Impact:</span>
            <p>
              Suspending this seller immediately delists active catalog products and prevents new order placements.
              Existing customer orders in transit and pending financial ledger balances remain securely preserved.
            </p>
          </div>
        )}

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#25233A] mb-1">
              Mandatory Administrative Reason <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                isSuspending
                  ? 'Detail the compliance breach, policy infraction, or security investigation...'
                  : 'Document resolution of previous issues, certification verification...'
              }
              rows={4}
              className="w-full text-xs p-3 border border-[#DCD6F5] rounded-xl bg-[#F8F8FC] text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white transition-all resize-none"
              required
            />
            <span className="text-[10px] text-[#747287]">Minimum 5 characters. Recorded to append-only audit trail.</span>
          </div>

          <div className="flex items-center justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 border border-[#DCD6F5] text-[#747287] hover:bg-[#F3F0FF] text-xs font-semibold rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`flex items-center space-x-2 px-4 py-2 text-white text-xs font-bold rounded-xl transition-all shadow-xs ${
                isSuspending
                  ? 'bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300'
                  : 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300'
              }`}
            >
              {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSuspending ? 'Confirm Suspension' : 'Confirm Reactivation'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
