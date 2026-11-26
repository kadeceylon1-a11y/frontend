import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  PackageCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  ExternalLink,
  Layers,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  SlidersHorizontal,
  Clock,
  RotateCcw
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import ProductReviewModal from './ProductReviewModal.jsx';
import { formatLkr } from '../../utils/formatters.js';

export default function ProductModerationQueue({ onShowToast }) {
  const [products, setProducts] = useState([]);
  const [queueMetrics, setQueueMetrics] = useState({
    pending: 0,
    resubmitted: 0,
    active: 0,
    rejected: 0,
    draft: 0,
    inactive: 0,
    total: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Pagination State
  const [activeTab, setActiveTab] = useState('PENDING_APPROVAL'); // 'PENDING_APPROVAL', 'RESUBMITTED', 'ACTIVE', 'REJECTED', 'DRAFT', 'ALL'
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Review Modal State
  const [selectedProduct, setSelectedProduct] = useState(null);

  const fetchModerationProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit
      };

      if (activeTab === 'RESUBMITTED') {
        params.status = 'PENDING_APPROVAL';
        params.resubmitted = 'true';
      } else if (activeTab !== 'ALL') {
        params.status = activeTab;
      } else {
        params.status = 'ALL';
      }

      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }

      const res = await adminService.listModerationProducts(params);
      setProducts(res.data?.products || []);
      if (res.data?.queueMetrics) {
        setQueueMetrics(res.data.queueMetrics);
      }
      if (res.meta) {
        setTotalPages(res.meta.totalPages || 1);
        setTotalCount(res.meta.total || 0);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load moderation products');
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, limit, searchTerm]);

  useEffect(() => {
    fetchModerationProducts();
  }, [fetchModerationProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchModerationProducts();
  };

  const handleToggleFeatured = async (product, e) => {
    e.stopPropagation();
    try {
      const newFeatured = !product.isFeatured;
      await adminService.toggleFeaturedProduct(product._id, newFeatured);
      onShowToast?.(
        `Product "${product.name}" ${newFeatured ? 'marked as Featured' : 'removed from Featured'}!`,
        'success'
      );
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, isFeatured: newFeatured } : p))
      );
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to update featured status', 'error');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1" />
            Active
          </span>
        );
      case 'PENDING_APPROVAL':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1 animate-pulse" />
            Pending Review
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1" />
            Rejected
          </span>
        );
      case 'DRAFT':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Revisions
          </span>
        );
      case 'INACTIVE':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200">
            Inactive
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#25233A] tracking-tight">
              Product Moderation & Catalogue Queue
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              {queueMetrics.pending} Awaiting Review
            </span>
          </div>
          <p className="text-xs text-[#747287] mt-1">
            Review seller product submissions, verify catalogue compliance, manage dynamic category attributes and featured curation.
          </p>
        </div>

        {/* Quick links to Category & Brand management */}
        <div className="flex items-center space-x-2">
          <Link
            to="/admin/categories"
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl border border-[#DCD6F5] bg-white text-xs font-bold text-[#6655C8] hover:bg-[#F3F0FF] transition-all shadow-xs"
          >
            <Layers className="w-4 h-4" />
            <span>Categories</span>
          </Link>
          <Link
            to="/admin/brands"
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl border border-[#DCD6F5] bg-white text-xs font-bold text-[#6655C8] hover:bg-[#F3F0FF] transition-all shadow-xs"
          >
            <Sparkles className="w-4 h-4" />
            <span>Brands</span>
          </Link>
          <button
            onClick={fetchModerationProducts}
            disabled={loading}
            className="p-2 rounded-xl border border-[#DCD6F5] bg-white text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] transition-all shadow-xs"
            title="Refresh moderation list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#6655C8]' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <button
          onClick={() => {
            setActiveTab('PENDING_APPROVAL');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTab === 'PENDING_APPROVAL'
              ? 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-400/20 shadow-xs'
              : 'bg-white border-[#DCD6F5] hover:border-amber-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#747287] uppercase">Pending Approval</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#25233A] mt-2">
            {queueMetrics.pending}
          </div>
          <span className="text-[10px] text-amber-700 font-semibold">Requires moderator review</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('RESUBMITTED');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTab === 'RESUBMITTED'
              ? 'bg-purple-50/70 border-purple-300 ring-2 ring-purple-400/20 shadow-xs'
              : 'bg-white border-[#DCD6F5] hover:border-purple-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#747287] uppercase">Resubmitted</span>
            <RotateCcw className="w-4 h-4 text-[#6655C8]" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#25233A] mt-2">
            {queueMetrics.resubmitted}
          </div>
          <span className="text-[10px] text-[#6655C8] font-semibold">Updated following revisions</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('ACTIVE');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTab === 'ACTIVE'
              ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-400/20 shadow-xs'
              : 'bg-white border-[#DCD6F5] hover:border-emerald-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#747287] uppercase">Active Catalogue</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#25233A] mt-2">
            {queueMetrics.active}
          </div>
          <span className="text-[10px] text-emerald-700 font-semibold">Live on customer storefront</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('REJECTED');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTab === 'REJECTED'
              ? 'bg-rose-50/70 border-rose-300 ring-2 ring-rose-400/20 shadow-xs'
              : 'bg-white border-[#DCD6F5] hover:border-rose-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#747287] uppercase">Rejected Submissions</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#25233A] mt-2">
            {queueMetrics.rejected}
          </div>
          <span className="text-[10px] text-rose-700 font-semibold">Listing standard issues</span>
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-4 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center space-x-1 overflow-x-auto pb-1 md:pb-0 text-xs font-bold">
            {[
              { id: 'PENDING_APPROVAL', label: 'Pending Review', count: queueMetrics.pending },
              { id: 'RESUBMITTED', label: 'Resubmitted', count: queueMetrics.resubmitted },
              { id: 'ACTIVE', label: 'Active Listed', count: queueMetrics.active },
              { id: 'DRAFT', label: 'Revisions / Draft', count: queueMetrics.draft },
              { id: 'REJECTED', label: 'Rejected', count: queueMetrics.rejected },
              { id: 'ALL', label: 'All Products', count: queueMetrics.total }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap flex items-center space-x-1.5 ${
                  activeTab === tab.id
                    ? 'bg-[#6655C8] text-white shadow-xs'
                    : 'text-[#747287] hover:bg-[#F3F0FF] hover:text-[#25233A]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-[#F8F8FC] text-[#747287]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative min-w-[240px] sm:min-w-[280px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#747287]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title, SKU, seller..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#DCD6F5] bg-[#F8F8FC] text-[#25233A] placeholder-[#747287] focus:bg-white focus:ring-2 focus:ring-[#6655C8] outline-hidden transition-all"
            />
          </form>
        </div>
      </div>

      {/* Moderation Products Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl overflow-hidden shadow-xs">
        {error ? (
          <div className="p-8 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
            <div className="text-sm font-bold text-[#25233A]">{error}</div>
            <button
              onClick={fetchModerationProducts}
              className="px-4 py-1.5 rounded-xl bg-[#6655C8] text-white text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-[#6655C8] border-t-transparent rounded-full animate-spin mx-auto" />
            <span className="text-xs text-[#747287]">Loading moderation catalog...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <PackageCheck className="w-12 h-12 text-[#DCD6F5] mx-auto" />
            <h3 className="font-extrabold text-[#25233A] text-base">No products match this queue filter</h3>
            <p className="text-xs text-[#747287] max-w-sm mx-auto">
              {activeTab === 'PENDING_APPROVAL'
                ? 'All seller submissions are up to date! Great job on keeping the moderation queue clear.'
                : 'Try adjusting your search criteria or switching to a different queue filter tab.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCD6F5] bg-[#F8F8FC] text-[11px] font-bold text-[#747287] uppercase tracking-wider">
                  <th className="py-3.5 px-4">Product & SKU</th>
                  <th className="py-3.5 px-4">Seller Store</th>
                  <th className="py-3.5 px-4">Category & Brand</th>
                  <th className="py-3.5 px-4">Selling Price</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Featured</th>
                  <th className="py-3.5 px-4 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD6F5] text-xs">
                {products.map((item) => {
                  const primaryImg =
                    item.images?.find((img) => img.isPrimary)?.url ||
                    item.images?.[0]?.url ||
                    'https://placehold.co/100x100/F3F0FF/6655C8?text=Item';

                  return (
                    <tr
                      key={item._id}
                      onClick={() => setSelectedProduct(item)}
                      className="hover:bg-[#F8F8FC] cursor-pointer transition-colors group"
                    >
                      {/* Product Thumbnail + Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={primaryImg}
                            alt=""
                            className="w-11 h-11 rounded-xl object-cover border border-[#DCD6F5] shrink-0 bg-[#F8F8FC]"
                          />
                          <div className="space-y-0.5 max-w-xs">
                            <div className="font-bold text-[#25233A] group-hover:text-[#6655C8] transition-colors line-clamp-1">
                              {item.name}
                            </div>
                            <div className="font-mono text-[10px] text-[#747287]">
                              {item.sku}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Seller Store */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#25233A]">
                          {item.seller?.storeName || 'Artisan Seller'}
                        </div>
                        <div className="text-[10px] text-[#747287] font-mono">
                          {item.seller?.businessEmail || ''}
                        </div>
                      </td>

                      {/* Category & Brand */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F3F0FF] text-[#6655C8] font-semibold text-[10px] mr-1.5">
                          {item.category?.name || 'General'}
                        </span>
                        {item.brand && (
                          <span className="text-[10px] text-[#747287] font-semibold">
                            {item.brand.name}
                          </span>
                        )}
                      </td>

                      {/* Selling Price */}
                      <td className="py-3.5 px-4 font-extrabold text-[#25233A]">
                        {formatLkr(item.sellingPrice)}
                        {item.discountPrice && (
                          <span className="block text-[10px] text-emerald-700 font-semibold">
                            Sale: {formatLkr(item.discountPrice)}
                          </span>
                        )}
                      </td>

                      {/* Stock Quantity */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`font-semibold ${
                            item.stockQuantity <= 0
                              ? 'text-rose-600'
                              : item.stockQuantity <= 5
                              ? 'text-amber-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {item.stockQuantity} units
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {getStatusBadge(item.status)}
                      </td>

                      {/* Featured Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={(e) => handleToggleFeatured(item, e)}
                          title={item.isFeatured ? 'Remove from Featured' : 'Mark as Featured'}
                          className={`p-1.5 rounded-lg transition-colors ${
                            item.isFeatured
                              ? 'text-amber-500 hover:text-amber-600 bg-amber-50'
                              : 'text-slate-300 hover:text-amber-400 hover:bg-[#F3F0FF]'
                          }`}
                        >
                          <Sparkles className="w-4 h-4 fill-current" />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProduct(item);
                          }}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] hover:bg-[#6655C8] hover:text-white text-xs font-bold transition-all shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Server-Side Pagination Footer */}
        {products.length > 0 && totalPages > 1 && (
          <div className="p-4 border-t border-[#DCD6F5] bg-[#F8F8FC] flex items-center justify-between text-xs text-[#747287]">
            <span>
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, totalCount)} of {totalCount} products
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loading}
                className="p-1.5 rounded-xl border border-[#DCD6F5] bg-white hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-[#25233A]">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || loading}
                className="p-1.5 rounded-xl border border-[#DCD6F5] bg-white hover:bg-[#F3F0FF] disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Product Review Modal */}
      {selectedProduct && (
        <ProductReviewModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onRefresh={fetchModerationProducts}
          onShowToast={onShowToast}
        />
      )}
    </div>
  );
}
