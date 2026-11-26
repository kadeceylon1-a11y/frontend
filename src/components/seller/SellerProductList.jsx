import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import productService from '../../services/productService.js';
import categoryService from '../../services/categoryService.js';
import { formatLKR, formatDate } from '../../utils/formatters.js';
import {
  Package,
  PlusCircle,
  Search,
  Filter,
  Eye,
  Edit3,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Archive,
  RefreshCw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
  Boxes
} from 'lucide-react';

export default function SellerProductList() {
  const { sellerProfile } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1, limit: 10 });

  // Delete / Archive modal state
  const [deleteModalProduct, setDeleteModalProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load categories
  useEffect(() => {
    let isMounted = true;
    async function loadCats() {
      try {
        const catRes = await categoryService.listCategories();
        const list = Array.isArray(catRes) ? catRes : catRes?.categories || [];
        if (isMounted) setCategories(list);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    }
    loadCats();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch seller's products
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: 10,
        status: selectedStatus,
        sellerId: sellerProfile?._id
      };
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (selectedCategory) params.category = selectedCategory;
      if (selectedAvailability) params.availability = selectedAvailability;

      const res = await productService.listProducts(params);
      const items = Array.isArray(res) ? res : res?.products || [];
      const metaData = res?.meta || { total: items.length, totalPages: 1, limit: 10 };

      setProducts(items);
      setMeta(metaData);
    } catch (err) {
      console.error('Failed to load seller products:', err);
      setError(err.message || 'Unable to load products.');
    } finally {
      setIsLoading(false);
    }
  }, [page, selectedStatus, selectedCategory, selectedAvailability, searchTerm, sellerProfile?._id]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleArchiveProduct = async () => {
    if (!deleteModalProduct) return;
    setIsDeleting(true);
    try {
      await productService.deleteProduct(deleteModalProduct._id);
      setDeleteModalProduct(null);
      fetchProducts();
    } catch (err) {
      alert(err.message || 'Failed to archive product.');
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (status, rejectionReason) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Active
          </span>
        );
      case 'PENDING_APPROVAL':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3 mr-1" />
            Under Moderation
          </span>
        );
      case 'DRAFT':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Draft
          </span>
        );
      case 'INACTIVE':
        return (
          <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 cursor-help"
            title={rejectionReason ? `Moderation Note: ${rejectionReason}` : 'Inactive'}
          >
            <AlertCircle className="w-3 h-3 mr-1" />
            {rejectionReason ? 'Needs Revision' : 'Inactive'}
          </span>
        );
      case 'ARCHIVED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-600 border border-zinc-200">
            <Archive className="w-3 h-3 mr-1" />
            Archived
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
            Store Product Catalogue
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Manage product listings, moderation statuses, and live inventory.
          </p>
        </div>

        <Link
          to="/seller/products/new"
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-[#6655C8] text-white text-xs font-bold hover:bg-[#5846B7] shadow-xs transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#747287] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by title, SKU, brand..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white transition-all"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
            >
              <option value="ALL">All Listing Statuses</option>
              <option value="ACTIVE">Active (Live)</option>
              <option value="PENDING_APPROVAL">Pending Moderation</option>
              <option value="DRAFT">Drafts</option>
              <option value="INACTIVE">Inactive / Rejected</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.slug || c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Availability */}
          <div>
            <select
              value={selectedAvailability}
              onChange={(e) => {
                setSelectedAvailability(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
            >
              <option value="">All Stock Levels</option>
              <option value="IN_STOCK">In Stock (&gt; 5)</option>
              <option value="LOW_STOCK">Low Stock (&le; 5)</option>
              <option value="OUT_OF_STOCK">Out of Stock (0)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
        {isLoading ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-16 bg-[#F8F8FC] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="py-12 text-center text-xs text-rose-600 space-y-2">
            <p>{error}</p>
            <button
              onClick={fetchProducts}
              className="px-3 py-1.5 bg-[#6655C8] text-white rounded-xl font-bold"
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-[#25233A]">No Products Found</h3>
            <p className="text-xs text-[#747287] max-w-sm mx-auto">
              No products match your current search or filters. Create your first product listing to get started.
            </p>
            <Link
              to="/seller/products/new"
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#6655C8] text-white text-xs font-bold"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add First Product</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8FC] text-[#747287] uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Price (LKR)</th>
                  <th className="px-4 py-3">Stock Available</th>
                  <th className="px-4 py-3">Moderation</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 rounded-r-xl text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE9F1]">
                {products.map((p) => {
                  const imageSrc =
                    p.images?.[0]?.url ||
                    p.images?.[0] ||
                    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&auto=format&fit=crop&q=80';
                  const availableStock = Math.max(0, (p.stock || 0) - (p.reservedStock || 0));

                  return (
                    <tr key={p._id} className="hover:bg-[#F8F8FC] transition-colors">
                      {/* Product Thumbnail & Title */}
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-3">
                          <img
                            src={imageSrc}
                            alt={p.title}
                            className="w-10 h-10 rounded-xl object-cover border border-[#EAE9F1] bg-white shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="font-bold text-[#25233A] text-xs truncate block max-w-xs sm:max-w-sm">
                              {p.title}
                            </span>
                            <span className="text-[11px] text-[#747287] block">
                              {p.category?.name || p.brand?.name || 'General'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* SKU */}
                      <td className="px-4 py-3 font-mono text-[11px] text-[#747287]">
                        {p.sku || '—'}
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#25233A]">
                          {formatLKR(p.discountPrice || p.sellingPrice || 0)}
                        </div>
                        {p.discountPrice && (
                          <div className="text-[10px] text-[#747287] line-through">
                            {formatLKR(p.sellingPrice)}
                          </div>
                        )}
                      </td>

                      {/* Stock Level */}
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-1.5">
                          <span
                            className={`font-bold ${
                              availableStock === 0
                                ? 'text-rose-600'
                                : availableStock <= 5
                                ? 'text-amber-600'
                                : 'text-emerald-700'
                            }`}
                          >
                            {availableStock}
                          </span>
                          <span className="text-[10px] text-[#747287]">
                            (Total: {p.stock || 0}, Rsv: {p.reservedStock || 0})
                          </span>
                        </div>
                      </td>

                      {/* Moderation Status */}
                      <td className="px-4 py-3">
                        {getStatusBadge(p.status, p.rejectionReason)}
                        {p.rejectionReason && (
                          <p className="text-[10px] text-rose-600 mt-1 max-w-xs leading-tight">
                            Reason: {p.rejectionReason}
                          </p>
                        )}
                      </td>

                      {/* Created Date */}
                      <td className="px-4 py-3 text-[#747287] text-[11px]">
                        {formatDate(p.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {p.slug && p.status === 'ACTIVE' && (
                            <Link
                              to={`/product/${p.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-[#747287] hover:bg-[#F3F0FF] hover:text-[#6655C8]"
                              title="Preview on Marketplace"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => navigate(`/seller/products/edit/${p._id}`)}
                            className="p-1.5 rounded-lg text-[#747287] hover:bg-[#F3F0FF] hover:text-[#6655C8]"
                            title="Edit Product"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteModalProduct(p)}
                            className="p-1.5 rounded-lg text-[#747287] hover:bg-rose-50 hover:text-rose-600"
                            title="Archive Listing"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t border-[#EAE9F1] text-xs">
            <span className="text-[#747287]">
              Showing page {page} of {meta.totalPages} ({meta.total} products)
            </span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-xl border border-[#EAE9F1] text-[#25233A] disabled:opacity-40 hover:bg-[#F8F8FC]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                className="p-2 rounded-xl border border-[#EAE9F1] text-[#25233A] disabled:opacity-40 hover:bg-[#F8F8FC]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Archive / Delete Confirmation Modal */}
      {deleteModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25233A]/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-[#EAE9F1] space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center">
                <Archive className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-sm text-[#25233A]">
                Archive Product Listing?
              </h3>
            </div>

            <p className="text-xs text-[#747287] leading-relaxed">
              Are you sure you want to archive <strong>{deleteModalProduct.title}</strong>? It will no longer be visible on your storefront or searchable on Kade Ceylon.
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalProduct(null)}
                className="px-4 py-2 rounded-xl border border-[#EAE9F1] text-xs font-semibold text-[#747287] hover:bg-[#F8F8FC]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleArchiveProduct}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50"
              >
                {isDeleting ? 'Archiving...' : 'Yes, Archive Listing'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
