import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import productService from '../../services/productService.js';
import { formatLKR } from '../../utils/formatters.js';
import { getCategoryImage, getProductImage, PRODUCT_FALLBACK_IMAGE } from '../../utils/marketplaceAssets.js';
import {
  LayoutGrid,
  ChevronDown,
  ChevronRight,
  Tag,
  Star,
  ArrowRight,
  Layers,
  CheckCircle2
} from 'lucide-react';

export default function CategoryMegaMenu() {
  const { categoryTree, brands } = useMarketplace();
  const [openMode, setOpenMode] = useState('closed'); // 'closed' | 'hover' | 'pinned'
  const [hoveredSlug, setHoveredSlug] = useState(null);
  const [categoryPreviews, setCategoryPreviews] = useState({});
  const containerRef = useRef(null);
  const closeTimeoutRef = useRef(null);

  const isOpen = openMode !== 'closed';
  const activeCategory =
    categoryTree.find((c) => c.slug === hoveredSlug) || categoryTree[0] || null;

  const activeSlug = activeCategory?.slug || '';

  // Close on Escape or outside click
  useEffect(() => {
    if (!isOpen) return;
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenMode('closed');
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setOpenMode('closed');
      }
    }
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Lazy-fetch up to 4 real products for the highlighted category
  useEffect(() => {
    if (!isOpen || !activeSlug || categoryPreviews[activeSlug]) return;
    let isMounted = true;
    productService
      .listProducts({ category: activeSlug, limit: 4 })
      .then((res) => {
        if (!isMounted) return;
        const list = Array.isArray(res) ? res : res?.products || [];
        setCategoryPreviews((prev) => ({ ...prev, [activeSlug]: list }));
      })
      .catch(() => {
        if (!isMounted) return;
        setCategoryPreviews((prev) => ({ ...prev, [activeSlug]: [] }));
      });
    return () => {
      isMounted = false;
    };
  }, [isOpen, activeSlug, categoryPreviews]);

  const handleMouseEnter = () => {
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setOpenMode((prev) => (prev === 'closed' ? 'hover' : prev));
  };

  const handleMouseLeave = () => {
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    closeTimeoutRef.current = setTimeout(() => {
      setOpenMode((prev) => (prev === 'hover' ? 'closed' : prev));
    }, 180);
  };

  const handleTriggerClick = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setOpenMode((prev) => (prev === 'pinned' ? 'closed' : 'pinned'));
  };

  const closeMenu = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setOpenMode('closed');
  };

  const previewItems = categoryPreviews[activeSlug] || [];

  return (
    <div
      className="relative"
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={handleTriggerClick}
        aria-expanded={isOpen}
        aria-controls="kc-mega-menu-panel"
        className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold border transition-all shrink-0 ${
          isOpen
            ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-xs'
            : 'bg-[#F3F0FF] hover:bg-[#EAE5FF] text-[#25233A] border-[#DCD6F5]'
        }`}
      >
        <LayoutGrid className={`w-3.5 h-3.5 ${isOpen ? 'text-white' : 'text-[#6655C8]'}`} />
        <span>All Categories</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180 text-white' : 'text-[#747287]'}`}
        />
      </button>

      {isOpen && (
        <div
          id="kc-mega-menu-panel"
          className="kc-popover-panel absolute left-0 top-full pt-2 z-50 w-[min(920px,calc(100vw-2rem))] animate-fade-in"
        >
          <div className="bg-white rounded-3xl border border-[#EAE9F1] shadow-2xl overflow-hidden grid grid-cols-12 min-h-[380px]">
            {/* Left Category Rail */}
            <div className="col-span-4 bg-[#F8F8FC] border-r border-[#EAE9F1] py-3 flex flex-col justify-between">
              <ul className="space-y-0.5 px-2">
                {categoryTree.map((cat) => {
                  const isActive = cat.slug === activeSlug;
                  return (
                    <li key={cat._id || cat.slug}>
                      <Link
                        to={`/products?category=${cat.slug}`}
                        onMouseEnter={() => setHoveredSlug(cat.slug)}
                        onFocus={() => setHoveredSlug(cat.slug)}
                        onClick={closeMenu}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-all ${
                          isActive
                            ? 'bg-white text-[#6655C8] font-bold shadow-xs border border-[#DCD6F5]'
                            : 'text-[#25233A] hover:bg-white/70 font-medium border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={getCategoryImage(cat)}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                            }}
                            className="w-7 h-7 rounded-lg object-cover border border-[#EAE9F1] shrink-0"
                          />
                          <span className="truncate">{cat.name}</span>
                        </div>
                        <ChevronRight
                          className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#6655C8]' : 'text-[#747287]'}`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="px-4 pt-3 mt-3 border-t border-[#EAE9F1]">
                <Link
                  to="/products"
                  onClick={closeMenu}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-[#F3F0FF] border border-[#DCD6F5] text-[#6655C8] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Browse Full Catalogue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Category Discovery Panel */}
            <div className="col-span-8 p-6 flex flex-col justify-between space-y-5 bg-white">
              {activeCategory && (
                <>
                  {/* Category Header */}
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EAE9F1]">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#6655C8]">
                        <Layers className="w-3 h-3" />
                        <span>Department Spotlight</span>
                      </span>
                      <h3 className="text-base font-extrabold text-[#25233A]">
                        {activeCategory.name}
                      </h3>
                      <p className="text-xs text-[#747287] line-clamp-2">
                        {activeCategory.description ||
                          `Discover verified Sri Lankan merchant listings in ${activeCategory.name}.`}
                      </p>
                    </div>
                    <Link
                      to={`/products?category=${activeCategory.slug}`}
                      onClick={closeMenu}
                      className="px-3.5 py-2 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold shrink-0 flex items-center gap-1 shadow-xs"
                    >
                      <span>Shop All</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Nested Subcategories OR Quick Discovery + Brands */}
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2.5">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
                        {activeCategory.children?.length > 0 ? 'Subcategories' : 'Quick Filters'}
                      </h4>
                      {activeCategory.children?.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {activeCategory.children.map((sub) => (
                            <Link
                              key={sub._id || sub.slug}
                              to={`/products?category=${activeCategory.slug}&subcategory=${sub.slug}`}
                              onClick={closeMenu}
                              className="px-2.5 py-1.5 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] text-xs font-semibold text-[#25233A] hover:text-[#6655C8]"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          <Link
                            to={`/products?category=${activeCategory.slug}&condition=NEW`}
                            onClick={closeMenu}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] text-xs font-semibold text-[#25233A] hover:text-[#6655C8]"
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#15803D]" />
                            <span>Brand New</span>
                          </Link>
                          <Link
                            to={`/products?category=${activeCategory.slug}&isFeatured=true`}
                            onClick={closeMenu}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] text-xs font-semibold text-[#25233A] hover:text-[#6655C8]"
                          >
                            <Tag className="w-3 h-3 text-[#6655C8]" />
                            <span>Featured Picks</span>
                          </Link>
                          <Link
                            to={`/products?category=${activeCategory.slug}&sort=-averageRating`}
                            onClick={closeMenu}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] text-xs font-semibold text-[#25233A] hover:text-[#6655C8]"
                          >
                            <Star className="w-3 h-3 text-amber-500" />
                            <span>Top Rated</span>
                          </Link>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
                        Verified Brands
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {brands.slice(0, 6).map((b) => (
                          <Link
                            key={b._id || b.slug}
                            to={`/products?brand=${b.slug}`}
                            onClick={closeMenu}
                            className="px-2.5 py-1.5 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] text-[11px] font-semibold text-[#25233A] hover:text-[#6655C8]"
                          >
                            {b.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Live Products Preview Grid */}
                  <div className="space-y-2.5 pt-2 border-t border-[#EAE9F1]">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
                        Popular in {activeCategory.name}
                      </h4>
                      <Link
                        to={`/products?category=${activeCategory.slug}`}
                        onClick={closeMenu}
                        className="text-[11px] font-bold text-[#6655C8] hover:underline"
                      >
                        See all items →
                      </Link>
                    </div>

                    {previewItems.length > 0 ? (
                      <div className="grid grid-cols-4 gap-3">
                        {previewItems.slice(0, 4).map((item) => {
                          const img = getProductImage(item);
                          const price = item.discountPrice ?? item.sellingPrice ?? 0;
                          return (
                            <Link
                              key={item._id || item.id}
                              to={`/product/${item.slug || item._id}`}
                              onClick={closeMenu}
                              className="group p-2 rounded-xl border border-[#EAE9F1] hover:border-[#DCD6F5] hover:bg-[#F8F8FC] transition-all space-y-1.5"
                            >
                              <div className="aspect-square rounded-lg overflow-hidden bg-[#F8F8FC]">
                                <img
                                  src={img}
                                  alt={item.name}
                                  onError={(e) => {
                                    e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                                  }}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                />
                              </div>
                              <p className="text-[11px] font-semibold text-[#25233A] line-clamp-1 group-hover:text-[#6655C8]">
                                {item.name}
                              </p>
                              <span className="text-xs font-extrabold text-[#6655C8] tabular-nums block">
                                {formatLKR(price)}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="py-4 text-center text-xs text-[#747287] bg-[#F8F8FC] rounded-2xl border border-[#EAE9F1]">
                        Explore curated {activeCategory.name} listings in our catalogue.
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
