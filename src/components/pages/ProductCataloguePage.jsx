import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import productService from '../../services/productService.js';
import categoryService from '../../services/categoryService.js';
import ProductCard from '../product/ProductCard.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { formatLKR } from '../../utils/formatters.js';
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  LayoutGrid,
  List,
  RotateCcw,
  PackageX,
  ChevronLeft,
  ChevronRight,
  Store,
  Loader2
} from 'lucide-react';

const SORT_OPTIONS = [
  { label: 'Newest Arrivals', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'sellingPrice' },
  { label: 'Price: High to Low', value: '-sellingPrice' },
  { label: 'Customer Rating', value: '-averageRating' }
];

const CONDITIONS = [
  { label: 'All Conditions', value: '' },
  { label: 'Brand New', value: 'NEW' },
  { label: 'Like New', value: 'LIKE_NEW' },
  { label: 'Used / Pre-Owned', value: 'USED' },
  { label: 'Refurbished', value: 'REFURBISHED' }
];

export default function ProductCataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL state
  const currentSearch = searchParams.get('search') || '';
  const currentCategory = searchParams.get('category') || '';
  const currentCondition = searchParams.get('condition') || '';
  const currentMinPrice = searchParams.get('minPrice') || '';
  const currentMaxPrice = searchParams.get('maxPrice') || '';
  const currentSort = searchParams.get('sort') || '-createdAt';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Local state
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Local price filter inputs
  const [minPriceInput, setMinPriceInput] = useState(currentMinPrice ? Number(currentMinPrice) / 100 : '');
  const [maxPriceInput, setMaxPriceInput] = useState(currentMaxPrice ? Number(currentMaxPrice) / 100 : '');

  // Dynamic document title
  const pageTitle = currentSearch
    ? `Search: "${currentSearch}" • Kade Ceylon`
    : currentCategory
    ? `${currentCategory.replace(/-/g, ' ').toUpperCase()} • Kade Ceylon Catalogue`
    : 'Product Catalogue • Kade Ceylon';
  useDocumentTitle(pageTitle, 'Browse all verified Sri Lankan multi-vendor products on Kade Ceylon.');

  // Fetch categories for sidebar filter
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await categoryService.listCategories({ limit: 50 });
        const list = Array.isArray(res) ? res : res?.categories || [];
        setCategories(list);
      } catch (err) {
        console.warn('Could not load categories for sidebar:', err.message);
      }
    }
    loadCategories();
  }, []);

  // Fetch products whenever filters change
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: 12,
        sort: currentSort
      };

      if (currentSearch) params.search = currentSearch;
      if (currentCategory) params.category = currentCategory;
      if (currentCondition) params.condition = currentCondition;
      if (currentMinPrice) params.minPrice = currentMinPrice;
      if (currentMaxPrice) params.maxPrice = currentMaxPrice;

      const res = await productService.listProducts(params);
      const items = Array.isArray(res) ? res : res?.products || [];
      const paginationMeta = res?.meta || { page: 1, totalPages: 1, total: items.length };

      setProducts(items);
      setMeta(paginationMeta);
    } catch (err) {
      console.error('Failed to load products:', err);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, currentSort, currentSearch, currentCategory, currentCondition, currentMinPrice, currentMaxPrice]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Update a single filter in URL params
  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    // Reset to page 1 on filter changes
    if (key !== 'page') {
      nextParams.set('page', '1');
    }
    setSearchParams(nextParams);
  };

  // Apply custom price range filter (convert LKR rupees to minor units cents)
  const handlePriceApply = (e) => {
    e.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    let min = minPriceInput ? Math.max(0, Number(minPriceInput)) : null;
    let max = maxPriceInput ? Math.max(0, Number(maxPriceInput)) : null;

    if (min !== null && max !== null && min > max) {
      const temp = min;
      min = max;
      max = temp;
      setMinPriceInput(min);
      setMaxPriceInput(max);
    }

    if (min !== null && min > 0) {
      nextParams.set('minPrice', String(Math.round(min * 100)));
    } else {
      nextParams.delete('minPrice');
    }
    if (max !== null && max > 0) {
      nextParams.set('maxPrice', String(Math.round(max * 100)));
    } else {
      nextParams.delete('maxPrice');
    }
    nextParams.set('page', '1');
    setSearchParams(nextParams);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setMinPriceInput('');
    setMaxPriceInput('');
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters = Boolean(
    currentSearch || currentCategory || currentCondition || currentMinPrice || currentMaxPrice
  );

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Top Header Banner & Breadcrumbs */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE9F1] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs text-[#747287] mb-2">
            <Link to="/" className="hover:text-[#6655C8]">Home</Link>
            <span>/</span>
            <span className="text-[#25233A] font-semibold">Catalogue</span>
            {currentCategory && (
              <>
                <span>/</span>
                <span className="text-[#6655C8] font-bold capitalize">
                  {currentCategory.replace(/-/g, ' ')}
                </span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight">
            {currentSearch ? (
              <span>Search: "{currentSearch}"</span>
            ) : currentCategory ? (
              <span className="capitalize">{currentCategory.replace(/-/g, ' ')}</span>
            ) : (
              <span>Marketplace Catalogue</span>
            )}
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Showing {meta.total} {meta.total === 1 ? 'verified product' : 'verified products'} across Sri Lanka
          </p>
        </div>

        {/* View Switcher & Mobile Filter Button */}
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="md:hidden px-3.5 py-2 rounded-xl border border-[#EAE9F1] bg-[#F8F8FC] text-xs font-bold text-[#25233A] flex items-center space-x-2"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#6655C8]" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-[#6655C8]" />
            )}
          </button>

          {/* Grid / List switch */}
          <div className="flex items-center bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-[#6655C8] shadow-xs'
                  : 'text-[#747287] hover:text-[#25233A]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-[#6655C8] shadow-xs'
                  : 'text-[#747287] hover:text-[#25233A]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={currentSort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="h-10 pl-3 pr-8 bg-white border border-[#EAE9F1] rounded-xl text-xs font-semibold text-[#25233A] focus:outline-none focus:ring-2 focus:ring-[#6655C8]/20 cursor-pointer appearance-none shadow-xs"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#747287] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Active Filter Pills Bar */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 bg-[#F3F0FF] border border-[#DCD6F5] rounded-2xl px-4 py-3 text-xs">
          <span className="font-bold text-[#6655C8]">Active Filters:</span>
          {currentSearch && (
            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-white text-[#25233A] border border-[#DCD6F5] font-medium">
              <span>Keyword: {currentSearch}</span>
              <button
                type="button"
                onClick={() => updateFilter('search', '')}
                className="hover:text-[#DC2626]"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {currentCategory && (
            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-white text-[#25233A] border border-[#DCD6F5] font-medium capitalize">
              <span>Category: {currentCategory.replace(/-/g, ' ')}</span>
              <button
                type="button"
                onClick={() => updateFilter('category', '')}
                className="hover:text-[#DC2626]"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {currentCondition && (
            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-white text-[#25233A] border border-[#DCD6F5] font-medium">
              <span>Condition: {currentCondition.replace(/_/g, ' ')}</span>
              <button
                type="button"
                onClick={() => updateFilter('condition', '')}
                className="hover:text-[#DC2626]"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {(currentMinPrice || currentMaxPrice) && (
            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-white text-[#25233A] border border-[#DCD6F5] font-medium">
              <span>
                Price:{' '}
                {currentMinPrice ? formatLKR(Number(currentMinPrice)) : '0'} –{' '}
                {currentMaxPrice ? formatLKR(Number(currentMaxPrice)) : 'Any'}
              </span>
              <button
                type="button"
                onClick={() => {
                  updateFilter('minPrice', '');
                  updateFilter('maxPrice', '');
                }}
                className="hover:text-[#DC2626]"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={handleResetFilters}
            className="ml-auto text-xs font-bold text-[#6655C8] hover:underline flex items-center space-x-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset All</span>
          </button>
        </div>
      )}

      {/* Main 2-Column Catalogue Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Left Filter Sidebar (Desktop) */}
        <aside className="hidden lg:block space-y-6 bg-white rounded-3xl p-6 border border-[#EAE9F1] shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-[#EAE9F1]">
            <div className="flex items-center space-x-2">
              <SlidersHorizontal className="w-4 h-4 text-[#6655C8]" />
              <h2 className="text-sm font-bold text-[#25233A]">Filters</h2>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] font-semibold text-[#747287] hover:text-[#DC2626]"
              >
                Clear
              </button>
            )}
          </div>

          {/* 1. Category Filter */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#25233A] uppercase tracking-wider">
              Departments
            </h3>
            <div className="space-y-1 max-h-56 overflow-y-auto scrollbar-thin">
              <button
                type="button"
                onClick={() => updateFilter('category', '')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between ${
                  !currentCategory
                    ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                    : 'text-[#747287] hover:bg-[#F8F8FC] hover:text-[#25233A]'
                }`}
              >
                <span>All Departments</span>
              </button>
              {categories.map((cat) => {
                const isSelected = currentCategory === cat.slug;
                return (
                  <button
                    key={cat._id || cat.slug}
                    type="button"
                    onClick={() => updateFilter('category', cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                        : 'text-[#747287] hover:bg-[#F8F8FC] hover:text-[#25233A]'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Condition Filter */}
          <div className="space-y-3 pt-4 border-t border-[#EAE9F1]">
            <h3 className="text-xs font-bold text-[#25233A] uppercase tracking-wider">
              Condition
            </h3>
            <div className="space-y-1">
              {CONDITIONS.map((cond) => {
                const isSelected = currentCondition === cond.value;
                return (
                  <button
                    key={cond.value}
                    type="button"
                    onClick={() => updateFilter('condition', cond.value)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                        : 'text-[#747287] hover:bg-[#F8F8FC] hover:text-[#25233A]'
                    }`}
                  >
                    <span>{cond.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Price Range Filter */}
          <div className="space-y-3 pt-4 border-t border-[#EAE9F1]">
            <h3 className="text-xs font-bold text-[#25233A] uppercase tracking-wider">
              Price Range (LKR)
            </h3>
            <form onSubmit={handlePriceApply} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#747287] block mb-1">Min (Rs)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#EAE9F1] rounded-xl text-xs focus:outline-none focus:border-[#6655C8]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#747287] block mb-1">Max (Rs)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Max"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#EAE9F1] rounded-xl text-xs focus:outline-none focus:border-[#6655C8]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-[#F3F0FF] hover:bg-[#6655C8] text-[#6655C8] hover:text-white border border-[#DCD6F5] rounded-xl text-xs font-bold transition-all"
              >
                Apply Range
              </button>
            </form>
          </div>
        </aside>

        {/* Right Main Product Feed */}
        <section className="lg:col-span-3 space-y-6">
          {isLoading ? (
            <div className="h-96 bg-white rounded-3xl border border-[#EAE9F1] flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin" />
              <p className="text-xs font-semibold text-[#747287]">
                Fetching verified products from across Sri Lanka...
              </p>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EAE9F1] p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8] mx-auto">
                <PackageX className="w-8 h-8 text-[#6655C8]" />
              </div>
              <h3 className="text-lg font-bold text-[#25233A]">No matching products found</h3>
              <p className="text-xs text-[#747287] max-w-md mx-auto">
                We couldn't find any items matching your selected criteria. Try removing filters or searching with different keywords.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-xl shadow-xs transition-all inline-flex items-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p._id || p.id} product={p} />
              ))}
            </div>
          ) : (
            /* List View */
            <div className="space-y-4">
              {products.map((product) => {
                const slug = product.slug || product._id;
                const primaryImage =
                  product.images?.[0]?.url ||
                  product.images?.[0] ||
                  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500';
                const regularPrice = product.sellingPrice || 0;
                const hasDiscount = product.discountPrice && product.discountPrice < regularPrice;
                const finalPrice = hasDiscount ? product.discountPrice : regularPrice;

                return (
                  <div
                    key={product._id}
                    className="bg-white rounded-2xl border border-[#EAE9F1] p-4 flex flex-col sm:flex-row items-center gap-4 hover:border-[#DCD6F5] hover:shadow-md transition-all"
                  >
                    <Link
                      to={`/product/${slug}`}
                      className="w-28 h-28 rounded-xl overflow-hidden bg-[#F8F8FC] shrink-0"
                    >
                      <img
                        src={primaryImage}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 text-[11px] text-[#747287] mb-1">
                        <Store className="w-3 h-3 text-[#6655C8]" />
                        <span>{product.seller?.storeName || 'Verified Merchant'}</span>
                        <span>•</span>
                        <span className="capitalize">{product.category?.name}</span>
                      </div>
                      <Link
                        to={`/product/${slug}`}
                        className="text-sm font-bold text-[#25233A] hover:text-[#6655C8] transition-colors line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-[#747287] line-clamp-2 mt-1">
                        {product.shortDescription || product.description}
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3">
                      <div>
                        <div className="text-base font-bold text-[#25233A]">
                          {formatLKR(finalPrice)}
                        </div>
                        {hasDiscount && (
                          <div className="text-xs text-[#747287] line-through">
                            {formatLKR(regularPrice)}
                          </div>
                        )}
                      </div>
                      <Link
                        to={`/product/${slug}`}
                        className="px-4 py-2 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-2xl p-4 border border-[#EAE9F1] shadow-xs">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => updateFilter('page', String(currentPage - 1))}
                className="px-3 py-1.5 rounded-xl border border-[#EAE9F1] text-xs font-semibold text-[#25233A] hover:bg-[#F8F8FC] disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <span className="text-xs font-semibold text-[#747287]">
                Page <span className="text-[#25233A] font-bold">{meta.page}</span> of{' '}
                <span className="text-[#25233A] font-bold">{meta.totalPages}</span>
              </span>

              <button
                type="button"
                disabled={currentPage >= meta.totalPages}
                onClick={() => updateFilter('page', String(currentPage + 1))}
                className="px-3 py-1.5 rounded-xl border border-[#EAE9F1] text-xs font-semibold text-[#25233A] hover:bg-[#F8F8FC] disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Mobile Filters Slide-in Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-sm bg-white shadow-2xl flex flex-col p-6 space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-[#EAE9F1]">
                <div className="flex items-center space-x-2">
                  <SlidersHorizontal className="w-5 h-5 text-[#6655C8]" />
                  <h3 className="text-base font-bold text-[#25233A]">Filters</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 text-[#747287] hover:text-[#25233A]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Category */}
              <div>
                <h4 className="text-xs font-bold text-[#25233A] uppercase mb-2">Category</h4>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      updateFilter('category', '');
                      setMobileFilterOpen(false);
                    }}
                    className="w-full text-left py-1.5 text-xs text-[#25233A]"
                  >
                    All Categories
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c._id || c.slug}
                      type="button"
                      onClick={() => {
                        updateFilter('category', c.slug);
                        setMobileFilterOpen(false);
                      }}
                      className="w-full text-left py-1.5 text-xs text-[#25233A]"
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Condition */}
              <div className="border-t border-[#EAE9F1] pt-4">
                <h4 className="text-xs font-bold text-[#25233A] uppercase mb-2">Condition</h4>
                <div className="space-y-1">
                  {CONDITIONS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => {
                        updateFilter('condition', c.value);
                        setMobileFilterOpen(false);
                      }}
                      className="w-full text-left py-1.5 text-xs text-[#25233A]"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Close / Apply */}
              <div className="border-t border-[#EAE9F1] pt-4">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full py-3 bg-[#6655C8] text-white font-bold rounded-xl text-xs"
                >
                  View Results ({meta.total})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
