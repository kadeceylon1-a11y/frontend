import { useState } from 'react';
import {
  X,
  Tag,
  CheckCircle2,
  XCircle,
  Pause,
  Play,
  Copy,
  Archive,
  Calendar,
  Layers,
  Percent,
  DollarSign,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';

export default function AdminPromotionDetails({
  isOpen,
  onClose,
  promotion,
  onStatusChanged,
  onEdit,
  onShowToast
}) {
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  if (!isOpen || !promotion) return null;

  const handleApprove = async () => {
    setActionLoading(true);
    try {
      const updated = await adminService.approvePromotion(promotion._id);
      onShowToast?.('Promotion approved successfully!', 'success');
      onStatusChanged?.(updated);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to approve promotion', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      onShowToast?.('Please specify a rejection reason', 'error');
      return;
    }
    setActionLoading(true);
    try {
      const updated = await adminService.rejectPromotion(promotion._id, { reason: rejectReason.trim() });
      onShowToast?.('Promotion rejected', 'info');
      setRejectModalOpen(false);
      onStatusChanged?.(updated);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to reject promotion', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePause = async () => {
    setActionLoading(true);
    try {
      const updated = await adminService.pausePromotion(promotion._id);
      onShowToast?.('Promotion paused', 'info');
      onStatusChanged?.(updated);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to pause promotion', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResume = async () => {
    setActionLoading(true);
    try {
      const updated = await adminService.resumePromotion(promotion._id);
      onShowToast?.('Promotion resumed', 'success');
      onStatusChanged?.(updated);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to resume promotion', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDuplicate = async () => {
    setActionLoading(true);
    try {
      const cloned = await adminService.duplicatePromotion(promotion._id);
      onShowToast?.('Promotion cloned as draft successfully!', 'success');
      onStatusChanged?.(cloned);
      onClose();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to duplicate promotion', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!window.confirm('Are you sure you want to archive this promotion? It will cease active discounts.')) {
      return;
    }
    setActionLoading(true);
    try {
      await adminService.deletePromotion(promotion._id);
      onShowToast?.('Promotion archived', 'info');
      onStatusChanged?.({ ...promotion, status: 'ARCHIVED' });
      onClose();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to archive promotion', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      ACTIVE: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Active' },
      SCHEDULED: { bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]', label: 'Scheduled' },
      PAUSED: { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Paused' },
      EXPIRED: { bg: 'bg-zinc-100 text-zinc-600 border-zinc-200', label: 'Expired' },
      PENDING_APPROVAL: { bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]', label: 'Pending Review' },
      REJECTED: { bg: 'bg-red-50 text-red-700 border-red-200', label: 'Rejected' },
      DRAFT: { bg: 'bg-zinc-50 text-zinc-600 border-zinc-200', label: 'Draft' },
      ARCHIVED: { bg: 'bg-zinc-100 text-zinc-500 border-zinc-200', label: 'Archived' }
    };
    const c = config[status] || { bg: 'bg-zinc-100 text-zinc-700 border-zinc-200', label: status };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${c.bg}`}>
        {c.label}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#DCD6F5] my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#DCD6F5]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-[#25233A]">{promotion.name}</h2>
              {getStatusBadge(promotion.status)}
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                  promotion.fundingType === 'PLATFORM'
                    ? 'bg-[#F3F0FF] text-[#25233A]'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {promotion.fundingType} FUNDED
              </span>
            </div>
            <p className="text-xs font-mono text-[#747287] mt-1">Slug: {promotion.slug}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#747287] hover:text-[#25233A] hover:bg-[#F3F0FF] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto pt-4 space-y-5 pr-1">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-[#F3F0FF]/60 rounded-xl border border-[#DCD6F5]">
              <span className="text-[11px] font-semibold text-[#747287]">Redemptions</span>
              <p className="text-lg font-bold text-[#25233A] mt-0.5">
                {promotion.timesUsed} {promotion.usageLimit ? `/ ${promotion.usageLimit}` : ''}
              </p>
            </div>
            <div className="p-3 bg-[#F3F0FF]/60 rounded-xl border border-[#DCD6F5]">
              <span className="text-[11px] font-semibold text-[#747287]">Orders Discounted</span>
              <p className="text-lg font-bold text-[#25233A] mt-0.5">
                {promotion.metrics?.totalOrdersDiscounted || 0}
              </p>
            </div>
            <div className="p-3 bg-[#F3F0FF]/60 rounded-xl border border-[#DCD6F5]">
              <span className="text-[11px] font-semibold text-[#747287]">Total Discount Given</span>
              <p className="text-lg font-bold text-[#6655C8] mt-0.5">
                {formatLKR(promotion.metrics?.totalDiscountAmount || 0)}
              </p>
            </div>
            <div className="p-3 bg-[#F3F0FF]/60 rounded-xl border border-[#DCD6F5]">
              <span className="text-[11px] font-semibold text-[#747287]">Revenue Generated</span>
              <p className="text-lg font-bold text-emerald-700 mt-0.5">
                {formatLKR(promotion.metrics?.totalRevenueGenerated || 0)}
              </p>
            </div>
          </div>

          {/* Rejection notice if any */}
          {promotion.status === 'REJECTED' && promotion.rejectionReason && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
              <span className="font-bold">Moderation Rejection Reason:</span> {promotion.rejectionReason}
            </div>
          )}

          {/* Promotion Parameters Breakdown */}
          <div className="border border-[#DCD6F5] rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#747287]">
              Promotion Rules Snapshot
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-[#747287]">Promotion Type:</span>
                <span className="font-semibold text-[#25233A]">{promotion.promotionType}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-[#747287]">Discount Value:</span>
                <span className="font-semibold text-[#25233A]">
                  {promotion.promotionType === 'PERCENTAGE'
                    ? `${promotion.discountValue}%`
                    : formatLKR(promotion.discountValue * 100)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-[#747287]">Max Discount Cap:</span>
                <span className="font-semibold text-[#25233A]">
                  {promotion.maxDiscountAmount ? formatLKR(promotion.maxDiscountAmount) : 'No Cap (Unlimited)'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-[#747287]">Minimum Spend:</span>
                <span className="font-semibold text-[#25233A]">
                  {promotion.minPurchaseAmount ? formatLKR(promotion.minPurchaseAmount) : 'None'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-[#747287]">Stackable:</span>
                <span className="font-semibold text-[#25233A]">{promotion.isStackable ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-[#747287]">First Order Customers Only:</span>
                <span className="font-semibold text-[#25233A]">{promotion.firstOrderOnly ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-[#747287]">Starts (Asia/Colombo):</span>
                <span className="font-semibold text-[#25233A]">
                  {new Date(promotion.startDate).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-[#747287]">Ends (Asia/Colombo):</span>
                <span className="font-semibold text-[#25233A]">
                  {new Date(promotion.endDate).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                </span>
              </div>
            </div>
          </div>

          {/* Linked Coupon */}
          {promotion.couponRequired && (
            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-amber-900">Required Coupon Code</span>
                <p className="text-base font-mono font-bold text-amber-800 tracking-wider">
                  {promotion.couponCode || promotion.coupon?.code}
                </p>
              </div>
              <span className="text-xs text-amber-700 bg-amber-100 px-2.5 py-1 rounded-lg font-medium">
                Voucher Required
              </span>
            </div>
          )}

          {/* Description */}
          {promotion.description && (
            <div>
              <span className="text-xs font-bold text-[#747287] uppercase tracking-wider">Description</span>
              <p className="text-xs text-[#25233A] mt-1 p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                {promotion.description}
              </p>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-[#DCD6F5] mt-4">
          <div className="flex items-center gap-2">
            <button
              onClick={handleDuplicate}
              disabled={actionLoading}
              className="px-3 py-1.5 text-xs font-semibold text-[#25233A] bg-[#F3F0FF] hover:bg-[#DCD6F5] rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              Duplicate
            </button>
            <button
              onClick={handleArchive}
              disabled={actionLoading}
              className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Archive className="w-3.5 h-3.5" />
              Archive
            </button>
          </div>

          <div className="flex items-center gap-2">
            {promotion.approvalStatus === 'PENDING_APPROVAL' && (
              <>
                <button
                  onClick={() => setRejectModalOpen(true)}
                  disabled={actionLoading}
                  className="px-3.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
                <button
                  onClick={handleApprove}
                  disabled={actionLoading}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve Promotion
                </button>
              </>
            )}

            {promotion.status === 'ACTIVE' && (
              <button
                onClick={handlePause}
                disabled={actionLoading}
                className="px-3.5 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Pause className="w-4 h-4" />
                Pause Promotion
              </button>
            )}

            {promotion.status === 'PAUSED' && (
              <button
                onClick={handleResume}
                disabled={actionLoading}
                className="px-3.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Play className="w-4 h-4" />
                Resume Campaign
              </button>
            )}

            <button
              onClick={() => onEdit?.(promotion)}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#6655C8] hover:bg-[#5242b6] rounded-xl transition-colors"
            >
              Edit Promotion
            </button>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl p-5 max-w-md w-full border border-red-200 shadow-xl space-y-3">
            <h4 className="text-sm font-bold text-red-900">Reject Promotion Request</h4>
            <p className="text-xs text-[#747287]">
              Please state the specific compliance reason for rejecting this promotion:
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="e.g., Discount percentage exceeds seller margin policy..."
              className="w-full p-2.5 text-xs border border-red-200 rounded-lg focus:outline-hidden focus:border-red-500"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={actionLoading}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
