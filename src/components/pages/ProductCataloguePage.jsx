import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import productService from '../../services/productService.js';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import ProductCard from '../product/ProductCard.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { formatLKR } from '../../utils/formatters.js';
import { getCategoryImage, getProductImage, PRODUCT_FALLBACK_IMAGE } from '../../utils/marketplaceAssets.js';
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
  Loader2,
  MapPin,
  Truck,
  Sparkles,
  Check,
  ArrowUpRight
} from 'lucide-react';

const SORT_OPTIONS = [
  { label: 'Newest Arrivals', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'sellingPrice' },
  { label: 'Price: High to Low', value: '-sellingPrice' },
  { label: 'Top Customer Rating', value: '-averageRating' }
];

const CONDITIONS = [
  { label: 'All Conditions', value: '' },
  { label: 'Brand New', value: 'NEW' },
  { label: 'Used / Pre-Owned', value: 'USED' },
  { label: 'Refurbished', value: 'REFURBISHED' },
  { label: 'Collectible', value: 'COLLECTIBLE' }
];

const PRICE_PRESETS = [
  { label: 'Under LKR 10,000', min: '', max: '1000000' },
  { label: 'LKR 10,000 – 25,000', min: '1000000', max: '2500000' },
  { label: 'LKR 25,000 – 50,000', min: '2500000', max: '5000000' },
  { label: 'Above LKR 50,000', min: '5000000', max: '' }
];

export default function ProductCataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, brands, destination, activeShippingRule } = useMarketplace();

  const currentSearch = searchParams.get('search') || '';
  const currentCategory = searchParams.get('category') || '';
  const currentBrand = searchParams.get('brand') || '';
  const currentCondition = searchParams.get('condition') || '';
  const currentAvailability = searchParams.get('availability') || '';
  const currentFeatured = searchParams.get('isFeatured') || '';
  const currentMinPrice = searchParams.get('minPrice') || '';
  const currentMaxPrice = searchParams.get('maxPrice') || '';
  const currentSort = searchParams.get('sort') || '-createdAt';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [minPriceInput, setMinPriceInput] = useState(
      currentMinPrice ? String(Number(currentMinPrice) / 100) : ''
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
      currentMaxPrice ? String(Number(currentMaxPrice) / 100) : ''
  );

  const activeCategoryObj = categories.find((c) => c.slug === currentCategory) || null;
  const activeBrandObj = brands.find((b) => b.slug === currentBrand) || null;

  const pageTitle = currentSearch
      ? `Search: "${currentSearch}"`
      : activeCategoryObj
          ? `${activeCategoryObj.name} Catalogue`
          : currentFeatured === 'true'
              ? 'Featured Deals & Curated Picks'
              : 'Marketplace Catalogue';
  useDocumentTitle(pageTitle, 'Browse verified Sri Lankan multi-vendor products on Kade Ceylon.');

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        const params = {
          page: currentPage,
          limit: 12,
          sort: currentSort
        };

        if (currentSearch) params.search = currentSearch;
        if (currentCategory) params.category = currentCategory;
        if (currentBrand) params.brand = currentBrand;
        if (currentCondition) params.condition = currentCondition;
        if (currentAvailability) params.availability = currentAvailability;
        if (currentFeatured) params.isFeatured = currentFeatured;
        if (currentMinPrice) params.minPrice = currentMinPrice;
        if (currentMaxPrice) params.maxPrice = currentMaxPrice;

        const res = await productService.listProducts(params);
        if (!active) return;
        const items = Array.isArray(res) ? res : res?.products || [];
        const paginationMeta = res?.meta || { page: 1, totalPages: 1, total: items.length };

        setProducts(items);
        setMeta(paginationMeta);
      } catch (err) {
        console.error('Failed to load products:', err);
        if (active) setProducts([]);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, [
    currentPage,
    currentSort,
    currentSearch,
    currentCategory,
    currentBrand,
    currentCondition,
    currentAvailability,
    currentFeatured,
    currentMinPrice,
    currentMaxPrice
  ]);

  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    if (key !== 'page') {
      nextParams.set('page', '1');
    }
    setSearchParams(nextParams);
  };

  const applyPriceRange = (minCents, maxCents) => {
    const nextParams = new URLSearchParams(searchParams);
    if (minCents) nextParams.set('minPrice', minCents);
    else nextParams.delete('minPrice');
    if (maxCents) nextParams.set('maxPrice', maxCents);
    else nextParams.delete('maxPrice');
    nextParams.set('page', '1');
    setMinPriceInput(minCents ? String(Number(minCents) / 100) : '');
    setMaxPriceInput(maxCents ? String(Number(maxCents) / 100) : '');
    setSearchParams(nextParams);
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    let min = minPriceInput ? Math.max(0, Number(minPriceInput)) : null;
    let max = maxPriceInput ? Math.max(0, Number(maxPriceInput)) : null;

    if (min !== null && max !== null && min > max) {
      const temp = min;
      min = max;
      max = temp;
      setMinPriceInput(String(min));
      setMaxPriceInput(String(max));
    }

    applyPriceRange(
        min !== null && min > 0 ? String(Math.round(min * 100)) : '',
        max !== null && max > 0 ? String(Math.round(max * 100)) : ''
    );
  };

  const handleResetFilters = () => {
    setMinPriceInput('');
    setMaxPriceInput('');
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters = Boolean(
      currentSearch ||
      currentCategory ||
      currentBrand ||
      currentCondition ||
      currentAvailability ||
      currentFeatured ||
      currentMinPrice ||
      currentMaxPrice
  );

  return (
      <div className="space-y-6 pb-16">
        {/* 1. Editorial Hero / Header Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#FAF9FF] to-[#F3F0FF]/80 border border-[#E5E3F2] p-6 sm:p-8 shadow-[0_8px_30px_-12px_rgba(37,35,58,0.06)]">
          {/* Subtle Decorative Mesh */}
          <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#6655C8]/[0.06] blur-3xl"
          />
          <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-[#8B7AE8]/[0.05] blur-3xl"
          />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-5 min-w-0">
              {activeCategoryObj && (
                  <div className="relative shrink-0 group">
                    <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-[#6655C8]/25 to-[#A899FF]/25 blur-xs opacity-75" />
                    <img
                        src={getCategoryImage(activeCategoryObj)}
                        alt={activeCategoryObj.name}
                        onError={(e) => {
                          e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                        }}
                        className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-2 ring-white shadow-md"
                    />
                  </div>
              )}

              <div className="min-w-0 space-y-1.5">
                <nav
                    aria-label="Breadcrumb"
                    className="flex items-center flex-wrap gap-1.5 text-[11px] font-semibold tracking-wide text-[#747287]"
                >
                  <Link to="/" className="hover:text-[#6655C8] transition-colors">
                    Home
                  </Link>
                  <span className="text-[#C8C5DA]">/</span>
                  <Link to="/products" className="hover:text-[#6655C8] transition-colors">
                    Catalogue
                  </Link>
                  {activeCategoryObj && (
                      <>
                        <span className="text-[#C8C5DA]">/</span>
                        <span className="text-[#6655C8] font-bold bg-[#6655C8]/10 px-2 py-0.5 rounded-md">
                      {activeCategoryObj.name}
                    </span>
                      </>
                  )}
                </nav>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A182B] truncate">
                  {currentSearch
                      ? `Results for "${currentSearch}"`
                      : activeCategoryObj
                          ? activeCategoryObj.name
                          : activeBrandObj
                              ? activeBrandObj.name
                              : currentFeatured === 'true'
                                  ? 'Featured Deals & Spotlight'
                                  : 'Marketplace Catalogue'}
                </h1>

                <p className="text-xs sm:text-sm text-[#636078] max-w-2xl leading-relaxed">
                  {activeCategoryObj?.description || (
                      <>
                        Explore <span className="font-bold text-[#25233A]">{meta.total}</span> verified{' '}
                        {meta.total === 1 ? 'listing' : 'listings'} curated for delivery to{' '}
                        <span className="inline-flex items-center gap-1 font-semibold text-[#6655C8]">
                      <MapPin className="w-3.5 h-3.5 inline" />
                          {destination.district}, LK
                    </span>
                      </>
                  )}
                </p>
              </div>
            </div>

            {/* Controls Toolbar */}
            <div className="flex flex-wrap items-center gap-3 shrink-0 self-start lg:self-center">
              <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden h-10 px-4 rounded-xl border border-[#E2E0EF] bg-white/90 hover:bg-white text-xs font-bold text-[#25233A] shadow-2xs flex items-center gap-2 transition-all active:scale-[0.98]"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#6655C8]" />
                <span>Filters</span>
                {hasActiveFilters && (
                    <span className="w-2 h-2 rounded-full bg-[#6655C8] ring-2 ring-[#6655C8]/20" />
                )}
              </button>

              {/* View Switcher */}
              <div className="flex items-center bg-[#F2F1F9] border border-[#E5E3F2] rounded-xl p-1">
                <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-2 rounded-lg transition-all duration-200 ${
                        viewMode === 'grid'
                            ? 'bg-white text-[#6655C8] shadow-xs ring-1 ring-black/[0.04]'
                            : 'text-[#747287] hover:text-[#25233A]'
                    }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`p-2 rounded-lg transition-all duration-200 ${
                        viewMode === 'list'
                            ? 'bg-white text-[#6655C8] shadow-xs ring-1 ring-black/[0.04]'
                            : 'text-[#747287] hover:text-[#25233A]'
                    }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Sort Select */}
              <div className="relative">
                <label htmlFor="kc-catalogue-sort" className="sr-only">
                  Sort products
                </label>
                <select
                    id="kc-catalogue-sort"
                    value={currentSort}
                    onChange={(e) => updateFilter('sort', e.target.value)}
                    className="h-10 pl-3.5 pr-9 bg-white border border-[#E2E0EF] hover:border-[#C9C3EC] rounded-xl text-xs font-bold text-[#25233A] shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#6655C8]/20 focus:border-[#6655C8] cursor-pointer appearance-none transition-all"
                >
                  {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#6655C8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Quick Visual Category Pills Strip */}
        <div className="kc-snap-x flex items-center gap-2.5 pb-1.5 pt-0.5 overflow-x-auto">
          <button
              type="button"
              onClick={() => updateFilter('category', '')}
              className={`h-10 px-4 rounded-2xl border text-xs font-bold whitespace-nowrap shrink-0 transition-all duration-200 ${
                  !currentCategory
                      ? 'bg-[#18152C] text-white border-[#18152C] shadow-[0_6px_16px_-4px_rgba(24,21,44,0.3)]'
                      : 'bg-white text-[#34314C] border-[#E7E5F2] hover:border-[#C7BFF0] hover:bg-[#FAF9FF] shadow-2xs'
              }`}
          >
            All Departments
          </button>

          {categories.map((cat) => {
            const isSelected = currentCategory === cat.slug;
            return (
                <button
                    key={cat._id || cat.slug}
                    type="button"
                    onClick={() => updateFilter('category', cat.slug)}
                    className={`group h-10 flex items-center gap-2.5 pl-1.5 pr-4 rounded-2xl border text-xs font-bold whitespace-nowrap shrink-0 transition-all duration-200 ${
                        isSelected
                            ? 'bg-gradient-to-r from-[#6655C8] to-[#5746BA] text-white border-[#6655C8] shadow-[0_6px_18px_-4px_rgba(102,85,200,0.4)]'
                            : 'bg-white text-[#34314C] border-[#E7E5F2] hover:border-[#C7BFF0] hover:bg-[#FAF9FF] shadow-2xs'
                    }`}
                >
                  <img
                      src={getCategoryImage(cat)}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                      }}
                      className={`w-7 h-7 rounded-xl object-cover shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                          isSelected ? 'ring-1 ring-white/40' : 'bg-[#F8F8FC]'
                      }`}
                  />
                  <span>{cat.name}</span>
                </button>
            );
          })}
        </div>

        {/* 3. Active Filter Chips Bar */}
        {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 bg-white/80 backdrop-blur-xs border border-[#E2DDF8] rounded-2xl px-4 py-3 text-xs shadow-2xs">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6655C8] mr-1">
            Active Filters
          </span>

              {currentSearch && (
                  <span className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-[#F5F3FF] text-[#25233A] border border-[#DCD6F5] font-semibold">
              <span>Search: “{currentSearch}”</span>
              <button
                  type="button"
                  onClick={() => updateFilter('search', '')}
                  aria-label="Remove search filter"
                  className="p-0.5 rounded-full hover:bg-[#6655C8]/15 text-[#747287] hover:text-[#DC2626] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
              )}

              {currentCategory && (
                  <span className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-[#F5F3FF] text-[#25233A] border border-[#DCD6F5] font-semibold capitalize">
              <span>Dept: {currentCategory.replace(/-/g, ' ')}</span>
              <button
                  type="button"
                  onClick={() => updateFilter('category', '')}
                  aria-label="Remove category filter"
                  className="p-0.5 rounded-full hover:bg-[#6655C8]/15 text-[#747287] hover:text-[#DC2626] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
              )}

              {currentBrand && (
                  <span className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-[#F5F3FF] text-[#25233A] border border-[#DCD6F5] font-semibold">
              <span>Brand: {activeBrandObj?.name || currentBrand}</span>
              <button
                  type="button"
                  onClick={() => updateFilter('brand', '')}
                  aria-label="Remove brand filter"
                  className="p-0.5 rounded-full hover:bg-[#6655C8]/15 text-[#747287] hover:text-[#DC2626] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
              )}

              {currentCondition && (
                  <span className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-[#F5F3FF] text-[#25233A] border border-[#DCD6F5] font-semibold">
              <span>Condition: {currentCondition.replace(/_/g, ' ')}</span>
              <button
                  type="button"
                  onClick={() => updateFilter('condition', '')}
                  aria-label="Remove condition filter"
                  className="p-0.5 rounded-full hover:bg-[#6655C8]/15 text-[#747287] hover:text-[#DC2626] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
              )}

              {currentAvailability && (
                  <span className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-[#F5F3FF] text-[#25233A] border border-[#DCD6F5] font-semibold">
              <span>In Stock Only</span>
              <button
                  type="button"
                  onClick={() => updateFilter('availability', '')}
                  aria-label="Remove availability filter"
                  className="p-0.5 rounded-full hover:bg-[#6655C8]/15 text-[#747287] hover:text-[#DC2626] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
              )}

              {currentFeatured === 'true' && (
                  <span className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-[#F5F3FF] text-[#25233A] border border-[#DCD6F5] font-semibold">
              <span>Featured Only</span>
              <button
                  type="button"
                  onClick={() => updateFilter('isFeatured', '')}
                  aria-label="Remove featured filter"
                  className="p-0.5 rounded-full hover:bg-[#6655C8]/15 text-[#747287] hover:text-[#DC2626] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
              )}

              {(currentMinPrice || currentMaxPrice) && (
                  <span className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-[#F5F3FF] text-[#25233A] border border-[#DCD6F5] font-semibold">
              <span>
                {currentMinPrice ? formatLKR(Number(currentMinPrice)) : 'LKR 0'} –{' '}
                {currentMaxPrice ? formatLKR(Number(currentMaxPrice)) : 'Any'}
              </span>
              <button
                  type="button"
                  onClick={() => applyPriceRange('', '')}
                  aria-label="Remove price filter"
                  className="p-0.5 rounded-full hover:bg-[#6655C8]/15 text-[#747287] hover:text-[#DC2626] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
              )}

              <button
                  type="button"
                  onClick={handleResetFilters}
                  className="ml-auto px-3 py-1 rounded-full text-xs font-bold text-[#6655C8] hover:bg-[#F3F0FF] transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All</span>
              </button>
            </div>
        )}

        {/* 4. Main Sidebar + Product Listing Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-5 bg-white rounded-3xl p-6 border border-[#E8E6F2] shadow-[0_8px_28px_-12px_rgba(37,35,58,0.06)]">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#EFEFF6]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] flex items-center justify-center text-[#6655C8]">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-extrabold tracking-tight text-[#1A182B]">Refine Results</h2>
              </div>
              {hasActiveFilters && (
                  <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-[11px] font-bold text-[#6655C8] hover:text-[#4E3EB0] hover:underline transition-colors"
                  >
                    Clear All
                  </button>
              )}
            </div>

            {/* Delivery Zone Notice */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#F7F6FC] to-[#F1EEFF]/70 border border-[#E4E0F5] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1A182B]">
                <MapPin className="w-3.5 h-3.5 text-[#6655C8] shrink-0" />
                <span className="truncate">Ships to {destination.district}, LK</span>
              </div>
              <p className="text-[11px] font-medium text-[#64617A] flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                <span>
                {activeShippingRule?.name} • Est. {activeShippingRule?.estimatedDaysMin ?? 2}–
                  {activeShippingRule?.estimatedDaysMax ?? 5} days
              </span>
              </p>
            </div>

            {/* Quick Toggles */}
            <div className="space-y-2.5 pt-1">
              <label className="flex items-center justify-between cursor-pointer p-2.5 rounded-xl hover:bg-[#F8F7FC] transition-colors">
                <span className="text-xs font-bold text-[#25233A]">In Stock Only</span>
                <input
                    type="checkbox"
                    checked={currentAvailability === 'IN_STOCK'}
                    onChange={(e) => updateFilter('availability', e.target.checked ? 'IN_STOCK' : '')}
                    className="w-4 h-4 rounded-md border-[#D4D1E6] text-[#6655C8] focus:ring-[#6655C8]/30 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer p-2.5 rounded-xl hover:bg-[#F8F7FC] transition-colors">
              <span className="text-xs font-bold text-[#25233A] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#6655C8]" />
                <span>Featured Deals</span>
              </span>
                <input
                    type="checkbox"
                    checked={currentFeatured === 'true'}
                    onChange={(e) => updateFilter('isFeatured', e.target.checked ? 'true' : '')}
                    className="w-4 h-4 rounded-md border-[#D4D1E6] text-[#6655C8] focus:ring-[#6655C8]/30 cursor-pointer"
                />
              </label>
            </div>

            {/* Departments */}
            <div className="space-y-2 pt-4 border-t border-[#EFEFF6]">
              <h3 className="text-[11px] font-extrabold text-[#7C7991] uppercase tracking-wider px-1">
                Departments
              </h3>
              <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                <button
                    type="button"
                    onClick={() => updateFilter('category', '')}
                    className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl text-xs transition-all ${
                        !currentCategory
                            ? 'bg-[#F3F0FF] text-[#6655C8] font-bold shadow-2xs'
                            : 'text-[#34314C] font-medium hover:bg-[#F8F7FC]'
                    }`}
                >
                  <span>All Departments</span>
                  {!currentCategory && <Check className="w-3.5 h-3.5 text-[#6655C8] shrink-0" />}
                </button>
                {categories.map((cat) => {
                  const active = currentCategory === cat.slug;
                  return (
                      <button
                          key={cat._id || cat.slug}
                          type="button"
                          onClick={() => updateFilter('category', cat.slug)}
                          className={`w-full flex items-center justify-between gap-2 text-left px-3 py-2 rounded-xl text-xs transition-all ${
                              active
                                  ? 'bg-[#F3F0FF] text-[#6655C8] font-bold shadow-2xs'
                                  : 'text-[#34314C] font-medium hover:bg-[#F8F7FC]'
                          }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        {active && <Check className="w-3.5 h-3.5 text-[#6655C8] shrink-0" />}
                      </button>
                  );
                })}
              </div>
            </div>

            {/* Brands */}
            {brands.length > 0 && (
                <div className="space-y-2 pt-4 border-t border-[#EFEFF6]">
                  <h3 className="text-[11px] font-extrabold text-[#7C7991] uppercase tracking-wider px-1">
                    Brands
                  </h3>
                  <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                    <button
                        type="button"
                        onClick={() => updateFilter('brand', '')}
                        className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl text-xs transition-all ${
                            !currentBrand
                                ? 'bg-[#F3F0FF] text-[#6655C8] font-bold shadow-2xs'
                                : 'text-[#34314C] font-medium hover:bg-[#F8F7FC]'
                        }`}
                    >
                      <span>All Brands</span>
                      {!currentBrand && <Check className="w-3.5 h-3.5 text-[#6655C8] shrink-0" />}
                    </button>
                    {brands.map((b) => {
                      const active = currentBrand === b.slug;
                      return (
                          <button
                              key={b._id || b.slug}
                              type="button"
                              onClick={() => updateFilter('brand', b.slug)}
                              className={`w-full flex items-center justify-between gap-2 text-left px-3 py-2 rounded-xl text-xs transition-all ${
                                  active
                                      ? 'bg-[#F3F0FF] text-[#6655C8] font-bold shadow-2xs'
                                      : 'text-[#34314C] font-medium hover:bg-[#F8F7FC]'
                              }`}
                          >
                            <span className="truncate">{b.name}</span>
                            {active && <Check className="w-3.5 h-3.5 text-[#6655C8] shrink-0" />}
                          </button>
                      );
                    })}
                  </div>
                </div>
            )}

            {/* Condition */}
            <div className="space-y-2 pt-4 border-t border-[#EFEFF6]">
              <h3 className="text-[11px] font-extrabold text-[#7C7991] uppercase tracking-wider px-1">
                Condition
              </h3>
              <div className="space-y-1">
                {CONDITIONS.map((cond) => {
                  const active = currentCondition === cond.value;
                  return (
                      <button
                          key={cond.value}
                          type="button"
                          onClick={() => updateFilter('condition', cond.value)}
                          className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl text-xs transition-all ${
                              active
                                  ? 'bg-[#F3F0FF] text-[#6655C8] font-bold shadow-2xs'
                                  : 'text-[#34314C] font-medium hover:bg-[#F8F7FC]'
                          }`}
                      >
                        <span>{cond.label}</span>
                        {active && <Check className="w-3.5 h-3.5 text-[#6655C8] shrink-0" />}
                      </button>
                  );
                })}
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-3 pt-4 border-t border-[#EFEFF6]">
              <h3 className="text-[11px] font-extrabold text-[#7C7991] uppercase tracking-wider px-1">
                Price Range (LKR)
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {PRICE_PRESETS.map((preset) => {
                  const isSelected = currentMinPrice === preset.min && currentMaxPrice === preset.max;
                  return (
                      <button
                          key={preset.label}
                          type="button"
                          onClick={() => applyPriceRange(preset.min, preset.max)}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                              isSelected
                                  ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-xs'
                                  : 'bg-[#F8F8FC] text-[#34314C] border-[#E7E5F2] hover:border-[#C7BFF0] hover:bg-white'
                          }`}
                      >
                        {preset.label}
                      </button>
                  );
                })}
              </div>

              <form onSubmit={handlePriceApply} className="space-y-2.5 pt-1">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                        htmlFor="kc-min-price"
                        className="text-[10px] font-bold uppercase tracking-wider text-[#747287] block mb-1"
                    >
                      Min (Rs)
                    </label>
                    <input
                        id="kc-min-price"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={minPriceInput}
                        onChange={(e) => setMinPriceInput(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF9FD] border border-[#E4E2F0] rounded-xl text-xs font-semibold text-[#1A182B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6655C8]/20 focus:border-[#6655C8] transition-all"
                    />
                  </div>
                  <div>
                    <label
                        htmlFor="kc-max-price"
                        className="text-[10px] font-bold uppercase tracking-wider text-[#747287] block mb-1"
                    >
                      Max (Rs)
                    </label>
                    <input
                        id="kc-max-price"
                        type="number"
                        min="0"
                        placeholder="Any"
                        value={maxPriceInput}
                        onChange={(e) => setMaxPriceInput(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF9FD] border border-[#E4E2F0] rounded-xl text-xs font-semibold text-[#1A182B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6655C8]/20 focus:border-[#6655C8] transition-all"
                    />
                  </div>
                </div>
                <button
                    type="submit"
                    className="w-full py-2.5 bg-[#F3F0FF] hover:bg-[#6655C8] text-[#6655C8] hover:text-white border border-[#DCD6F5] hover:border-[#6655C8] rounded-xl text-xs font-bold transition-all duration-200 shadow-2xs"
                >
                  Apply Price
                </button>
              </form>
            </div>
          </aside>

          {/* Product Results Column */}
          <section className="lg:col-span-9 space-y-6">
            {isLoading ? (
                <div className="h-[26rem] bg-white rounded-3xl border border-[#E8E6F2] shadow-2xs flex flex-col items-center justify-center space-y-4">
                  <div className="relative flex items-center justify-center">
                    <div className="absolute w-14 h-14 rounded-full bg-[#6655C8]/10 animate-ping" />
                    <div className="relative w-12 h-12 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-[#6655C8] animate-spin" />
                    </div>
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-sm font-bold text-[#1A182B]">Curating marketplace listings</p>
                    <p className="text-xs text-[#747287]">Fetching verified items across Sri Lanka...</p>
                  </div>
                </div>
            ) : products.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E8E6F2] p-14 text-center space-y-4 shadow-2xs">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F3F0FF] to-[#EAE5FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8] mx-auto shadow-xs">
                    <PackageX className="w-8 h-8" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-extrabold text-[#1A182B]">No matching products found</h3>
                    <p className="text-xs sm:text-sm text-[#747287] max-w-md mx-auto leading-relaxed">
                      We couldn’t find any listings matching your current criteria. Try removing a filter or broadening your search.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                        type="button"
                        onClick={handleResetFilters}
                        className="px-6 py-3 bg-gradient-to-r from-[#6655C8] to-[#5746BA] hover:from-[#5846B7] hover:to-[#4A3AA8] text-white text-xs font-bold rounded-2xl inline-flex items-center gap-2 shadow-[0_8px_20px_-6px_rgba(102,85,200,0.45)] transition-all active:scale-[0.98]"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reset All Filters</span>
                    </button>
                  </div>
                </div>
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {products.map((p) => (
                      <ProductCard key={p._id || p.id} product={p} />
                  ))}
                </div>
            ) : (
                <div className="space-y-4">
                  {products.map((product) => {
                    const slug = product.slug || product._id;
                    const primaryImage = getProductImage(product);
                    const regularPrice = product.sellingPrice || 0;
                    const hasDiscount = product.discountPrice && product.discountPrice < regularPrice;
                    const finalPrice = hasDiscount ? product.discountPrice : regularPrice;

                    return (
                        <div
                            key={product._id}
                            className="group bg-white rounded-2xl border border-[#E8E6F2] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 hover:border-[#C5BDF0] hover:shadow-[0_12px_28px_-10px_rgba(37,35,58,0.08)] transition-all duration-200"
                        >
                          <Link
                              to={`/product/${slug}`}
                              className="w-full sm:w-32 h-44 sm:h-32 rounded-2xl overflow-hidden bg-[#F8F8FC] border border-[#EFEFF6] shrink-0 relative"
                          >
                            <img
                                src={primaryImage}
                                alt={product.name}
                                onError={(e) => {
                                  e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                                }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </Link>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-center flex-wrap gap-2 text-[11px] font-semibold text-[#747287]">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#6655C8] font-bold">
                          <Store className="w-3 h-3" />
                          <span>{product.seller?.storeName || 'Verified Merchant'}</span>
                        </span>
                              {product.category?.name && (
                                  <span className="text-[#747287]">• {product.category.name}</span>
                              )}
                            </div>

                            <Link
                                to={`/product/${slug}`}
                                className="block text-base font-extrabold text-[#1A182B] group-hover:text-[#6655C8] transition-colors line-clamp-1"
                            >
                              {product.name}
                            </Link>

                            <p className="text-xs text-[#64617A] line-clamp-2 leading-relaxed">
                              {product.shortDescription || product.description}
                            </p>
                          </div>

                          <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#F1EFF8]">
                            <div>
                              <div className="text-lg font-extrabold text-[#1A182B] tabular-nums tracking-tight">
                                {formatLKR(finalPrice)}
                              </div>
                              {hasDiscount && (
                                  <div className="text-xs font-medium text-[#8E8BA2] line-through tabular-nums">
                                    {formatLKR(regularPrice)}
                                  </div>
                              )}
                            </div>

                            <Link
                                to={`/product/${slug}`}
                                className="px-4 py-2.5 bg-[#6655C8] hover:bg-[#5746BA] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow-xs transition-all"
                            >
                              <span>View Item</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                    );
                  })}
                </div>
            )}

            {/* Pagination */}
            {meta.totalPages > 1 && (
                <div className="flex items-center justify-between bg-white rounded-2xl px-5 py-4 border border-[#E8E6F2] shadow-2xs">
                  <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => updateFilter('page', String(currentPage - 1))}
                      className="px-4 py-2 rounded-xl border border-[#E5E3F2] bg-[#FAF9FD] hover:bg-[#F3F0FF] hover:border-[#D4CCF5] text-xs font-bold text-[#25233A] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#6655C8]" />
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#747287]">
                    <span>Page</span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#F3F0FF] text-[#6655C8] font-extrabold">
                  {meta.page}
                </span>
                    <span>of</span>
                    <span className="font-bold text-[#1A182B]">{meta.totalPages}</span>
                  </div>

                  <button
                      type="button"
                      disabled={currentPage >= meta.totalPages}
                      onClick={() => updateFilter('page', String(currentPage + 1))}
                      className="px-4 py-2 rounded-xl border border-[#E5E3F2] bg-[#FAF9FD] hover:bg-[#F3F0FF] hover:border-[#D4CCF5] text-xs font-bold text-[#25233A] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-all"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4 text-[#6655C8]" />
                  </button>
                </div>
            )}
          </section>
        </div>

        {/* Mobile Filters Drawer */}
        {mobileFilterOpen && (
            <div className="fixed inset-0 z-50 overflow-hidden lg:hidden">
              <div
                  className="fixed inset-0 bg-[#141028]/50 backdrop-blur-xs transition-opacity"
                  onClick={() => setMobileFilterOpen(false)}
              />
              <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
                <div className="w-screen max-w-sm bg-white shadow-2xl flex flex-col h-full">
                  {/* Drawer Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFF6]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] flex items-center justify-center text-[#6655C8]">
                        <SlidersHorizontal className="w-4 h-4" />
                      </div>
                      <h3 className="text-base font-extrabold text-[#1A182B]">Filter Catalogue</h3>
                    </div>
                    <button
                        type="button"
                        onClick={() => setMobileFilterOpen(false)}
                        aria-label="Close filters"
                        className="p-2 rounded-xl bg-[#F8F8FC] text-[#747287] hover:text-[#1A182B] transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Drawer Body */}
                  <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
                    <div>
                      <h4 className="text-[11px] font-extrabold text-[#7C7991] uppercase tracking-wider mb-2.5">
                        Departments
                      </h4>
                      <div className="space-y-1">
                        <button
                            type="button"
                            onClick={() => {
                              updateFilter('category', '');
                              setMobileFilterOpen(false);
                            }}
                            className={`w-full flex items-center justify-between text-left px-3.5 py-2.5 rounded-xl text-xs transition-colors ${
                                !currentCategory
                                    ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                                    : 'text-[#34314C] font-medium hover:bg-[#F8F8FC]'
                            }`}
                        >
                          <span>All Departments</span>
                          {!currentCategory && <Check className="w-3.5 h-3.5 text-[#6655C8]" />}
                        </button>
                        {categories.map((c) => {
                          const active = currentCategory === c.slug;
                          return (
                              <button
                                  key={c._id || c.slug}
                                  type="button"
                                  onClick={() => {
                                    updateFilter('category', c.slug);
                                    setMobileFilterOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between text-left px-3.5 py-2.5 rounded-xl text-xs transition-colors ${
                                      active
                                          ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                                          : 'text-[#34314C] font-medium hover:bg-[#F8F8FC]'
                                  }`}
                              >
                                <span>{c.name}</span>
                                {active && <Check className="w-3.5 h-3.5 text-[#6655C8]" />}
                              </button>
                          );
                        })}
                      </div>
                    </div>

                    {brands.length > 0 && (
                        <div className="border-t border-[#EFEFF6] pt-5">
                          <h4 className="text-[11px] font-extrabold text-[#7C7991] uppercase tracking-wider mb-2.5">
                            Brands
                          </h4>
                          <div className="space-y-1">
                            {brands.map((b) => {
                              const active = currentBrand === b.slug;
                              return (
                                  <button
                                      key={b._id || b.slug}
                                      type="button"
                                      onClick={() => {
                                        updateFilter('brand', b.slug);
                                        setMobileFilterOpen(false);
                                      }}
                                      className={`w-full flex items-center justify-between text-left px-3.5 py-2.5 rounded-xl text-xs transition-colors ${
                                          active
                                              ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                                              : 'text-[#34314C] font-medium hover:bg-[#F8F8FC]'
                                      }`}
                                  >
                                    <span>{b.name}</span>
                                    {active && <Check className="w-3.5 h-3.5 text-[#6655C8]" />}
                                  </button>
                              );
                            })}
                          </div>
                        </div>
                    )}

                    <div className="border-t border-[#EFEFF6] pt-5">
                      <h4 className="text-[11px] font-extrabold text-[#7C7991] uppercase tracking-wider mb-2.5">
                        Condition
                      </h4>
                      <div className="space-y-1">
                        {CONDITIONS.map((c) => {
                          const active = currentCondition === c.value;
                          return (
                              <button
                                  key={c.value}
                                  type="button"
                                  onClick={() => {
                                    updateFilter('condition', c.value);
                                    setMobileFilterOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between text-left px-3.5 py-2.5 rounded-xl text-xs transition-colors ${
                                      active
                                          ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                                          : 'text-[#34314C] font-medium hover:bg-[#F8F8FC]'
                                  }`}
                              >
                                <span>{c.label}</span>
                                {active && <Check className="w-3.5 h-3.5 text-[#6655C8]" />}
                              </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Drawer Footer */}
                  <div className="p-5 border-t border-[#EFEFF6] bg-[#FAF9FD]">
                    <button
                        type="button"
                        onClick={() => setMobileFilterOpen(false)}
                        className="w-full py-3.5 bg-gradient-to-r from-[#6655C8] to-[#5746BA] text-white font-bold rounded-2xl text-xs shadow-[0_8px_20px_-6px_rgba(102,85,200,0.45)] active:scale-[0.99] transition-all"
                    >
                      Show {meta.total} Results
                    </button>
                  </div>
                </div>
              </div>
            </div>
        )}
      </div>
  );
}