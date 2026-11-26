import { useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  History,
  Image as ImageIcon,
  DollarSign,
  Package,
  Layers,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Store,
  ChevronRight
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLkr } from '../../utils/formatters.js';

export default function ProductReviewModal({ product, onClose, onRefresh, onShowToast }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);

  // Rejection / Change request dialog states
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showChangesDialog, setShowChangesDialog] = useState(false);
  const [changeNotes, setChangeNotes] = useState('');
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [actionError, setActionError] = useState('');

  if (!product) return null;

  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : [{ url: 'https://placehold.co/600x400/F3F0FF/6655C8?text=No+Image', altText: 'No image' }];

  const currentImage = images[selectedImageIndex] || images[0];

  const handleApprove = async () => {
    setActionLoading(true);
    setActionError('');
    try {
      await adminService.approveProduct(product._id, { notes: approvalNotes });
      onShowToast?.(`Product "${product.name}" approved and published to marketplace!`, 'success');
      setShowApproveDialog(false);
      onRefresh?.();
      onClose?.();
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || 'Failed to approve product');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason || rejectionReason.trim().length < 5) {
      setActionError('A rejection reason of at least 5 characters is mandatory.');
      return;
    }
    setActionLoading(true);
    setActionError('');
    try {
      await adminService.rejectProduct(product._id, { rejectionReason: rejectionReason.trim() });
      onShowToast?.(`Product "${product.name}" rejected. Reason sent to seller.`, 'warning');
      setShowRejectDialog(false);
      onRefresh?.();
      onClose?.();
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || 'Failed to reject product');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestChanges = async () => {
    if (!changeNotes || changeNotes.trim().length < 5) {
      setActionError('Modification instructions of at least 5 characters are required.');
      return;
    }
    setActionLoading(true);
    setActionError('');
    try {
      await adminService.requestProductChanges(product._id, { notes: changeNotes.trim() });
      onShowToast?.(`Modification request recorded for "${product.name}".`, 'info');
      setShowChangesDialog(false);
      onRefresh?.();
      onClose?.();
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || 'Failed to request changes');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeactivate = async () => {
    if (!window.confirm('Are you sure you want to deactivate this product? It will no longer be visible on the customer storefront.')) {
      return;
    }
    setActionLoading(true);
    setActionError('');
    try {
      await adminService.updateProductStatus(product._id, {
        status: 'INACTIVE',
        reason: 'Deactivated by administrator review'
      });
      onShowToast?.(`Product "${product.name}" deactivated.`, 'warning');
      onRefresh?.();
      onClose?.();
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || 'Failed to deactivate product');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
            Active & Listed
          </span>
        );
      case 'PENDING_APPROVAL':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse" />
            Pending Approval
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5" />
            Rejected
          </span>
        );
      case 'DRAFT':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
            Draft / Revisions Required
          </span>
        );
      case 'INACTIVE':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-300">
            Inactive
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="bg-white border border-[#DCD6F5] rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#DCD6F5] bg-[#F8F8FC] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#6655C8] text-white flex items-center justify-center font-bold text-lg shadow-xs">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-[#25233A] text-lg sm:text-xl tracking-tight line-clamp-1">
                  {product.name}
                </h3>
                {getStatusBadge(product.status)}
              </div>
              <div className="flex items-center space-x-3 text-xs text-[#747287] mt-0.5">
                <span className="font-mono bg-white px-2 py-0.5 rounded border border-[#DCD6F5]">
                  SKU: {product.sku}
                </span>
                <span>•</span>
                <span>Seller: <strong className="text-[#25233A]">{product.seller?.storeName || 'Unknown Store'}</strong></span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#747287] hover:bg-[#F3F0FF] hover:text-[#25233A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-[#DCD6F5] bg-white flex space-x-6 text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3.5 border-b-2 transition-all flex items-center space-x-1.5 ${
              activeTab === 'overview'
                ? 'border-[#6655C8] text-[#6655C8]'
                : 'border-transparent text-[#747287] hover:text-[#25233A]'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Overview & Media</span>
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={`py-3.5 border-b-2 transition-all flex items-center space-x-1.5 ${
              activeTab === 'pricing'
                ? 'border-[#6655C8] text-[#6655C8]'
                : 'border-transparent text-[#747287] hover:text-[#25233A]'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Pricing & Economics</span>
          </button>
          <button
            onClick={() => setActiveTab('attributes')}
            className={`py-3.5 border-b-2 transition-all flex items-center space-x-1.5 ${
              activeTab === 'attributes'
                ? 'border-[#6655C8] text-[#6655C8]'
                : 'border-transparent text-[#747287] hover:text-[#25233A]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Dynamic Attributes & Specs</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`py-3.5 border-b-2 transition-all flex items-center space-x-1.5 ${
              activeTab === 'history'
                ? 'border-[#6655C8] text-[#6655C8]'
                : 'border-transparent text-[#747287] hover:text-[#25233A]'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Moderation Timeline ({product.moderationHistory?.length || 0})</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {actionError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{actionError}</span>
            </div>
          )}

          {/* Rejection Alert Banner if rejected */}
          {product.status === 'REJECTED' && product.rejectionReason && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-1">
              <div className="font-bold flex items-center space-x-1.5 text-rose-700">
                <XCircle className="w-4 h-4" />
                <span>Rejection Reason on Record:</span>
              </div>
              <p className="pl-5 leading-relaxed">{product.rejectionReason}</p>
            </div>
          )}

          {/* Modifications Requested Alert if draft */}
          {product.status === 'DRAFT' && product.moderationNotes && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
              <div className="font-bold flex items-center space-x-1.5 text-amber-700">
                <AlertTriangle className="w-4 h-4" />
                <span>Modification Instructions for Seller:</span>
              </div>
              <p className="pl-5 leading-relaxed">{product.moderationNotes}</p>
            </div>
          )}

          {/* TAB 1: OVERVIEW & MEDIA */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Media Gallery (5 cols) */}
              <div className="md:col-span-5 space-y-3">
                <div className="aspect-square rounded-2xl border border-[#DCD6F5] bg-[#F8F8FC] overflow-hidden flex items-center justify-center p-2 relative shadow-xs">
                  <img
                    src={currentImage.url}
                    alt={currentImage.altText || product.name}
                    className="max-h-full max-w-full object-contain rounded-xl"
                  />
                  {product.isFeatured && (
                    <span className="absolute top-3 left-3 px-2 py-1 rounded-lg bg-[#6655C8] text-white text-[10px] font-bold flex items-center space-x-1 shadow-sm">
                      <Sparkles className="w-3 h-3" />
                      <span>Featured</span>
                    </span>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="flex items-center space-x-2 overflow-x-auto pb-1">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`w-14 h-14 rounded-xl border p-1 shrink-0 transition-all ${
                          selectedImageIndex === idx
                            ? 'border-[#6655C8] ring-2 ring-[#6655C8]/20 bg-white'
                            : 'border-[#DCD6F5] bg-[#F8F8FC] opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt=""
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Seller Mini-Card */}
                <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-2 text-xs">
                  <div className="flex items-center space-x-2 font-bold text-[#25233A]">
                    <Store className="w-4 h-4 text-[#6655C8]" />
                    <span>Seller Verification Profile</span>
                  </div>
                  <div className="space-y-1 text-[#747287] text-[11px]">
                    <div>Store: <strong className="text-[#25233A]">{product.seller?.storeName}</strong></div>
                    <div>Email: <span className="font-mono">{product.seller?.businessEmail}</span></div>
                    <div>Phone: <span>{product.seller?.contactPhone || 'N/A'}</span></div>
                    <div>Base Commission: <span className="font-bold text-[#6655C8]">{product.seller?.commissionRate ?? 10}%</span></div>
                  </div>
                </div>
              </div>

              {/* Product Details (7 cols) */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-[#747287] uppercase tracking-wider">Product Name</h4>
                  <div className="text-base sm:text-lg font-extrabold text-[#25233A]">{product.name}</div>
                  <div className="text-xs text-[#747287] font-mono mt-0.5">/{product.slug}</div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-white border border-[#DCD6F5]">
                    <span className="text-[10px] font-bold text-[#747287] uppercase block">Category</span>
                    <span className="font-bold text-[#25233A] text-xs">{product.category?.name || 'Uncategorized'}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#DCD6F5]">
                    <span className="text-[10px] font-bold text-[#747287] uppercase block">Brand</span>
                    <span className="font-bold text-[#25233A] text-xs">{product.brand?.name || 'Independent Artisan'}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#DCD6F5]">
                    <span className="text-[10px] font-bold text-[#747287] uppercase block">Stock Status</span>
                    <span className="font-bold text-emerald-700 text-xs">{product.stockQuantity} in stock</span>
                  </div>
                </div>

                {product.shortDescription && (
                  <div>
                    <h5 className="text-[11px] font-bold text-[#747287] uppercase">Short Summary</h5>
                    <p className="text-xs text-[#25233A] leading-relaxed mt-1 p-3 rounded-xl bg-[#F8F8FC] border border-[#DCD6F5]">
                      {product.shortDescription}
                    </p>
                  </div>
                )}

                <div>
                  <h5 className="text-[11px] font-bold text-[#747287] uppercase">Catalogue Description</h5>
                  <div className="text-xs text-[#25233A] leading-relaxed mt-1 p-3.5 rounded-xl bg-white border border-[#DCD6F5] max-h-48 overflow-y-auto whitespace-pre-wrap">
                    {product.description}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRICING & FINANCIALS */}
          {activeTab === 'pricing' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white border border-[#DCD6F5]">
                  <span className="text-xs text-[#747287] font-semibold block">Selling Price</span>
                  <div className="text-xl font-extrabold text-[#25233A] mt-1">
                    {formatLkr(product.sellingPrice)}
                  </div>
                  <span className="text-[10px] text-[#747287]">Customer catalogue price</span>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#DCD6F5]">
                  <span className="text-xs text-[#747287] font-semibold block">Purchase / Cost Price</span>
                  <div className="text-xl font-extrabold text-[#747287] mt-1">
                    {formatLkr(product.purchasePrice)}
                  </div>
                  <span className="text-[10px] text-[#747287]">Seller declared sourcing cost</span>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#DCD6F5]">
                  <span className="text-xs text-[#747287] font-semibold block">Discount Price</span>
                  <div className="text-xl font-extrabold text-[#6655C8] mt-1">
                    {product.discountPrice ? formatLkr(product.discountPrice) : 'None'}
                  </div>
                  <span className="text-[10px] text-[#747287]">Promotional active price</span>
                </div>
              </div>

              {/* Multi-Vendor Commission Breakdown Card */}
              <div className="p-5 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] space-y-4">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-[#6655C8]" />
                  <h4 className="font-extrabold text-[#25233A] text-sm">
                    Platform Commission & Seller Net Payout Preview
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-2 p-3.5 rounded-xl bg-white border border-[#DCD6F5]">
                    <div className="flex justify-between">
                      <span className="text-[#747287]">Item Selling Price:</span>
                      <strong className="text-[#25233A]">{formatLkr(product.sellingPrice)}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#747287]">Eligible Commission Rate:</span>
                      <strong className="text-[#6655C8]">{product.seller?.commissionRate ?? 10}%</strong>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#DCD6F5]">
                      <span className="font-bold text-[#25233A]">Platform Share:</span>
                      <strong className="font-bold text-[#6655C8]">
                        {formatLkr(Math.round(product.sellingPrice * ((product.seller?.commissionRate ?? 10) / 100)))}
                      </strong>
                    </div>
                  </div>

                  <div className="space-y-2 p-3.5 rounded-xl bg-white border border-[#DCD6F5]">
                    <div className="flex justify-between">
                      <span className="text-[#747287]">Seller Net Product Earning:</span>
                      <strong className="text-emerald-700">
                        {formatLkr(Math.round(product.sellingPrice * (1 - (product.seller?.commissionRate ?? 10) / 100)))}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#747287]">Courier Shipping Fee:</span>
                      <strong className="text-[#25233A]">100% Reimbursed to Seller</strong>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#DCD6F5]">
                      <span className="font-bold text-[#25233A]">Courier Commission:</span>
                      <strong className="font-bold text-emerald-700">0% (Strict Rule)</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DYNAMIC ATTRIBUTES & SPECS */}
          {activeTab === 'attributes' && (
            <div className="space-y-6">
              {/* Category Dynamic Attributes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-[#25233A] uppercase tracking-wider flex items-center space-x-1.5">
                    <Layers className="w-4 h-4 text-[#6655C8]" />
                    <span>Category Dynamic Attributes ({product.attributes?.length || 0})</span>
                  </h4>
                  <span className="text-[11px] text-[#747287]">Driven by Category: {product.category?.name}</span>
                </div>

                {Array.isArray(product.attributes) && product.attributes.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {product.attributes.map((attr, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-white border border-[#DCD6F5] space-y-1">
                        <span className="text-[10px] font-bold text-[#747287] uppercase block">{attr.name}</span>
                        <div className="text-xs font-bold text-[#25233A]">{attr.value}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] text-xs text-[#747287]">
                    No dynamic category attributes specified for this product.
                  </div>
                )}
              </div>

              {/* Physical Specifications & Shipping Dimensions */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-[#25233A] uppercase tracking-wider flex items-center space-x-1.5">
                  <Package className="w-4 h-4 text-[#6655C8]" />
                  <span>Physical & Logistics Dimensions</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-white border border-[#DCD6F5]">
                    <span className="text-[10px] text-[#747287] font-bold block uppercase">Weight</span>
                    <span className="text-xs font-bold text-[#25233A]">{product.weight || 0} grams</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-[#DCD6F5]">
                    <span className="text-[10px] text-[#747287] font-bold block uppercase">Length</span>
                    <span className="text-xs font-bold text-[#25233A]">{product.dimensions?.length || 0} cm</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-[#DCD6F5]">
                    <span className="text-[10px] text-[#747287] font-bold block uppercase">Width</span>
                    <span className="text-xs font-bold text-[#25233A]">{product.dimensions?.width || 0} cm</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-[#DCD6F5]">
                    <span className="text-[10px] text-[#747287] font-bold block uppercase">Height</span>
                    <span className="text-xs font-bold text-[#25233A]">{product.dimensions?.height || 0} cm</span>
                  </div>
                </div>
              </div>

              {/* Specifications List */}
              {Array.isArray(product.specifications) && product.specifications.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-bold text-xs text-[#25233A] uppercase tracking-wider">
                    Additional Specifications
                  </h4>
                  <div className="divide-y divide-[#DCD6F5] rounded-2xl border border-[#DCD6F5] bg-white overflow-hidden">
                    {product.specifications.map((spec, idx) => (
                      <div key={idx} className="p-3 flex justify-between text-xs">
                        <span className="text-[#747287] font-semibold">{spec.key}</span>
                        <span className="font-bold text-[#25233A]">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MODERATION TIMELINE */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <h4 className="font-bold text-xs text-[#25233A] uppercase tracking-wider flex items-center space-x-1.5">
                <History className="w-4 h-4 text-[#6655C8]" />
                <span>Audited Moderation History</span>
              </h4>

              {Array.isArray(product.moderationHistory) && product.moderationHistory.length > 0 ? (
                <div className="space-y-3">
                  {product.moderationHistory.map((entry, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-white border border-[#DCD6F5] space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            entry.action === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : entry.action === 'REJECTED'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : entry.action === 'CHANGES_REQUESTED'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : entry.action === 'RESUBMITTED'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}>
                            {entry.action}
                          </span>
                          <span className="text-[#747287]">
                            by <strong className="text-[#25233A]">{entry.reviewedBy?.name || 'Seller / System'}</strong>
                          </span>
                        </div>
                        <span className="text-[11px] text-[#747287]">
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {entry.reason && (
                        <p className="text-[#25233A] pl-2 border-l-2 border-[#DCD6F5] leading-relaxed">
                          {entry.reason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] text-xs text-[#747287]">
                  No prior moderation events recorded for this product submission.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-[#DCD6F5] bg-[#F8F8FC] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-[#747287]">Status:</span>
            {getStatusBadge(product.status)}
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={onClose}
              disabled={actionLoading}
              className="px-4 py-2 rounded-xl border border-[#DCD6F5] text-xs font-semibold text-[#747287] hover:bg-[#F3F0FF] hover:text-[#25233A] transition-all"
            >
              Close
            </button>

            {product.status === 'ACTIVE' && (
              <button
                onClick={handleDeactivate}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-all flex items-center space-x-1"
              >
                <XCircle className="w-4 h-4" />
                <span>Deactivate Product</span>
              </button>
            )}

            {product.status !== 'ACTIVE' && (
              <>
                <button
                  onClick={() => {
                    setActionError('');
                    setShowRejectDialog(true);
                  }}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-all flex items-center space-x-1"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject</span>
                </button>

                <button
                  onClick={() => {
                    setActionError('');
                    setShowChangesDialog(true);
                  }}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl border border-amber-200 bg-amber-50 text-xs font-bold text-amber-700 hover:bg-amber-100 transition-all flex items-center space-x-1"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Request Revisions</span>
                </button>

                <button
                  onClick={() => {
                    setActionError('');
                    setShowApproveDialog(true);
                  }}
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center space-x-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Approve & Publish</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* DIALOG: APPROVE CONFIRMATION */}
        {showApproveDialog && (
          <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white border border-[#DCD6F5] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-extrabold text-[#25233A] text-base">Approve & Publish Product</h4>
                  <p className="text-xs text-[#747287]">Will immediately make product live on customer catalogue.</p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Optional Approval Notes (Audited)
                </label>
                <textarea
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                  placeholder="e.g. Verified image guidelines and packaging specs"
                  rows={3}
                  className="w-full text-xs p-3 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-[#6655C8] outline-hidden"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => setShowApproveDialog(false)}
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-bold text-[#747287] hover:bg-[#F3F0FF] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApprove}
                  disabled={actionLoading}
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                >
                  {actionLoading ? 'Publishing...' : 'Confirm Approval'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DIALOG: REJECT CONFIRMATION */}
        {showRejectDialog && (
          <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white border border-[#DCD6F5] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h4 className="font-extrabold text-[#25233A] text-base">Reject Product Listing</h4>
                  <p className="text-xs text-[#747287]">Mandatory reason is communicated to seller.</p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Rejection Reason (Minimum 5 characters) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain why this product cannot be listed (e.g. copyright infringement, counterfeit suspicion, prohibited goods, substandard imagery)"
                  rows={4}
                  className="w-full text-xs p-3 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-rose-500 outline-hidden"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => setShowRejectDialog(false)}
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-bold text-[#747287] hover:bg-[#F3F0FF] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={actionLoading || rejectionReason.trim().length < 5}
                  className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs disabled:opacity-50"
                >
                  {actionLoading ? 'Rejecting...' : 'Reject Product'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DIALOG: REQUEST CHANGES */}
        {showChangesDialog && (
          <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white border border-[#DCD6F5] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h4 className="font-extrabold text-[#25233A] text-base">Request Revisions from Seller</h4>
                  <p className="text-xs text-[#747287]">Product returns to seller draft state with instructions.</p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Revision Instructions (Minimum 5 characters) <span className="text-amber-500">*</span>
                </label>
                <textarea
                  value={changeNotes}
                  onChange={(e) => setChangeNotes(e.target.value)}
                  placeholder="Describe specific changes needed (e.g. please upload a certificate of authenticity or update packaging dimensions)"
                  rows={4}
                  className="w-full text-xs p-3 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-amber-500 outline-hidden"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => setShowChangesDialog(false)}
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-bold text-[#747287] hover:bg-[#F3F0FF] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRequestChanges}
                  disabled={actionLoading || changeNotes.trim().length < 5}
                  className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Send Revision Request'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
