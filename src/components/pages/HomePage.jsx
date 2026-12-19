import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import productService from '../../services/productService.js';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import ProductCard from '../product/ProductCard.jsx';
import KadeCeylonLogo from '../brand/KadeCeylonLogo.jsx';
import {
  VerifiedMerchantEmblem,
  CourierExpressEmblem,
  BuyerReturnEmblem,
  SecureLkrPaymentEmblem
} from '../brand/TrustPillarIcons.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { formatLKR } from '../../utils/formatters.js';
import {
  getCategoryImage,
  getProductImage,
  HERO_LOCAL_IMAGES,
  PRODUCT_FALLBACK_IMAGE
} from '../../utils/marketplaceAssets.js';
import {
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Clock,
  Flame,
  Star,
  Award,
  Loader2
} from 'lucide-react';

const CATEGORY_TINTS = [
  'bg-[#F3F0FF] border-[#DCD6F5]',
  'bg-[#FFFBF5] border-[#FDE68A]',
  'bg-[#FDF2F8] border-[#FBCFE8]',
  'bg-[#EFF6FF] border-[#BFDBFE]',
  'bg-[#F0FDF4] border-[#BBF7D0]',
  'bg-[#FFF7ED] border-[#FED7AA]'
];

function getTimeLeftToday() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, end.getTime() - now.getTime());
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return {
    hrs: String(hrs).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0')
  };
}

export default function HomePage() {
  useDocumentTitle(
    'Kade Ceylon — Multi-Vendor Marketplace',
    'Shop authentic Ceylon oud perfumes, luxury watches, collectibles, handcrafted footwear, and estate white tea from verified Sri Lankan merchants.'
  );

  const {
    categories,
    brands,
    recentlyViewed
  } = useMarketplace();

  const [allProducts, setAllProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [topRatedProducts, setTopRatedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('ALL');
  const [countdown, setCountdown] = useState(getTimeLeftToday);
  const [heroStackOffset, setHeroStackOffset] = useState(175);
  const carouselRef = useRef(null);

  useEffect(() => {
    const measureHeaderStack = () => {
      const headerEl = document.querySelector('header');
      const mainEl = document.querySelector('main');
      const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 151;
      const mainPadTop = mainEl ? parseFloat(getComputedStyle(mainEl).paddingTop) || 0 : 24;
      const combined = Math.ceil(headerHeight + mainPadTop);
      if (combined > 0) {
        setHeroStackOffset(combined);
      }
    };

    measureHeaderStack();
    const headerEl = document.querySelector('header');
    let observer;
    if (headerEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measureHeaderStack);
      observer.observe(headerEl);
    }
    window.addEventListener('resize', measureHeaderStack);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measureHeaderStack);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getTimeLeftToday());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function loadMarketplaceData() {
      setIsLoading(true);
      try {
        const [catalogRes, featuredRes, topRes] = await Promise.all([
          productService.listProducts({ limit: 24, sort: '-createdAt' }),
          productService.listProducts({ isFeatured: 'true', limit: 12 }),
          productService.listProducts({ limit: 12, sort: '-averageRating' })
        ]);

        if (!isMounted) return;

        const catalogList = Array.isArray(catalogRes)
          ? catalogRes
          : catalogRes?.products || [];
        const featuredList = Array.isArray(featuredRes)
          ? featuredRes
          : featuredRes?.products || [];
        const topList = Array.isArray(topRes)
          ? topRes
          : topRes?.products || [];

        setAllProducts(catalogList);
        setFeaturedProducts(featuredList.length > 0 ? featuredList : catalogList);
        setTopRatedProducts(topList.length > 0 ? topList : catalogList);
      } catch (err) {
        console.error('Failed to load homepage marketplace items:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadMarketplaceData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Real discounted items from catalog
  const flashDeals = useMemo(() => {
    const pool = allProducts.length > 0 ? allProducts : featuredProducts;
    return pool.filter((p) => p.discountPrice && p.discountPrice < p.sellingPrice);
  }, [allProducts, featuredProducts]);

  // Derive verified merchant stores from real product listings
  const verifiedStores = useMemo(() => {
    const map = new Map();
    for (const p of allProducts) {
      if (p.seller && (p.seller.storeSlug || p.seller._id)) {
        const key = p.seller.storeSlug || p.seller._id;
        if (!map.has(key)) {
          map.set(key, {
            ...p.seller,
            productCount: 1,
            sampleImage: getProductImage(p)
          });
        } else {
          map.get(key).productCount += 1;
        }
      }
    }
    return Array.from(map.values());
  }, [allProducts]);

  // Filtered discovery grid items
  const displayedGridProducts = useMemo(() => {
    const source = allProducts.length > 0 ? allProducts : featuredProducts;
    if (selectedTab === 'ALL') return source.slice(0, 8);
    return source.filter((p) => p.category?.slug === selectedTab).slice(0, 8);
  }, [allProducts, featuredProducts, selectedTab]);

  const scrollCarousel = (dir) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8 sm:space-y-10 pb-12">
      {/* 1. LUXURY EDITORIAL SINGLE-VIEWPORT HERO SHOWCASE */}
      <section aria-label="Featured marketplace showcase">
        <div
          style={{ '--kc-hero-offset': `${heroStackOffset}px` }}
          className="kc-hero-viewport relative rounded-2xl lg:rounded-3xl overflow-hidden border border-[#D8B779]/25 bg-[linear-gradient(125deg,#24132F_0%,#41205F_52%,#2A133A_100%)] shadow-[0_24px_60px_-20px_rgba(36,19,47,0.5)] flex flex-col lg:block"
        >
          {/* Subtle Royal Lavender & Berry Atmospheric Studio Lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_55%_65%_at_18%_20%,rgba(102,85,200,0.34),transparent_70%),radial-gradient(ellipse_48%_55%_at_82%_46%,rgba(165,45,104,0.28),transparent_72%)]"
          />

          {/* Asymmetrical Left Editorial Campaign Zone */}
          <div className="relative z-20 lg:h-full lg:w-[54%] xl:w-[51%] px-6 pt-6 pb-5 sm:px-9 sm:pt-8 sm:pb-6 lg:pl-11 lg:pr-8 lg:py-7 xl:pl-14 flex flex-col justify-center gap-3.5 sm:gap-4 lg:gap-5">
            <span className="inline-flex items-center gap-2 self-start text-[11px] font-bold tracking-[0.16em] uppercase text-[#D8B779]">
              <span aria-hidden="true" className="w-4 h-[1px] bg-[#D8B779]" />
              <span>Sri Lanka Curated Marketplace</span>
            </span>

            <h1 className="text-[1.85rem] sm:text-[2.35rem] lg:text-[clamp(2.1rem,3.0vw,3.05rem)] font-extrabold text-white tracking-[-0.03em] leading-[1.09]">
              <span className="block">Your World of Shopping.</span>
              <span className="block mt-1">
                <span className="text-[#D8B779]">Beautifully</span>{' '}
                <span className="text-[#A694F5]">Connected.</span>
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] text-[#FFF8F0]/80 leading-relaxed max-w-[44ch]">
              Explore curated luxury fragrances, signature timepieces, performance footwear and lifestyle finds curated by verified merchants.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/products"
                className="px-6 py-3 bg-[#D8B779] hover:bg-[#E4C78D] active:bg-[#CCA866] text-[#24132F] text-xs sm:text-sm font-extrabold rounded-xl shadow-[0_12px_28px_-10px_rgba(216,183,121,0.55)] transition-colors inline-flex items-center gap-2"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/products?isFeatured=true"
                className="px-5 py-3 bg-[#FFF8F0]/[0.07] hover:bg-[#FFF8F0]/[0.14] text-[#FFF8F0] border border-[#FFF8F0]/30 hover:border-[#D8B779]/60 text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2"
              >
                <span>Discover Offers</span>
              </Link>
            </div>

            <div className="pt-3 lg:pt-4 mt-0.5 border-t border-[#FFF8F0]/14 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium tracking-wide text-[#FFF8F0]/75">
              <span>Verified Merchants</span>
              <span aria-hidden="true" className="text-[#D8B779]/65">·</span>
              <span>Tracked Islandwide Courier</span>
              <span aria-hidden="true" className="text-[#D8B779]/65">·</span>
              <span>Protected LKR Checkout</span>
            </div>
          </div>

          {/* Seamless Integrated Studio Campaign Visual */}
          <div className="relative z-10 h-[230px] sm:h-[310px] lg:h-full lg:w-[76%] xl:w-[74%] lg:ml-auto lg:absolute lg:inset-y-0 lg:right-0 overflow-hidden pointer-events-none select-none lg:[mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.86)_28%,#000_46%)]">
            <img
              src={HERO_LOCAL_IMAGES.campaignBanner}
              alt="Kade Ceylon luxury marketplace assortment featuring fragrances, chronograph timepiece, performance sneaker, audio and leather goods"
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover object-[76%_58%] sm:object-[74%_56%] lg:object-[76%_60%]"
            />

            {/* Seamless Directional Blends (Top/Left Aubergine-Violet Fade — zero seam or border) */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-0 bg-[linear-gradient(180deg,rgba(46,23,66,0.96)_0%,rgba(46,23,66,0.28)_24%,transparent_52%,rgba(36,19,47,0.32)_100%)]"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-0 bg-[linear-gradient(96deg,rgba(36,19,47,0.92)_0%,rgba(53,26,77,0.72)_22%,rgba(42,19,58,0.12)_48%,transparent_66%),linear-gradient(180deg,rgba(36,19,47,0.2)_0%,transparent_20%,transparent_80%,rgba(36,19,47,0.36)_100%)]"
            />
          </div>
        </div>
      </section>

      {/* 2. TRUST & SERVICE PILLARS BAR */}
      <section
        aria-label="Marketplace guarantees"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3.5"
      >
        <div className="group bg-white rounded-2xl border border-[#EAE9F1] hover:border-[#DCD6F5] p-4 flex items-center gap-3.5 shadow-[0_8px_24px_-16px_rgba(37,35,58,0.14)] hover:shadow-sm transition-all">
          <VerifiedMerchantEmblem />
          <div className="min-w-0">
            <p className="text-xs sm:text-[13px] font-extrabold text-[#25233A] truncate">
              KYC Verified Merchants
            </p>
            <p className="text-[11px] text-[#747287] truncate mt-0.5">
              100% authentic listings
            </p>
          </div>
        </div>

        <div className="group bg-white rounded-2xl border border-[#EAE9F1] hover:border-[#DCD6F5] p-4 flex items-center gap-3.5 shadow-[0_8px_24px_-16px_rgba(37,35,58,0.14)] hover:shadow-sm transition-all">
          <CourierExpressEmblem />
          <div className="min-w-0">
            <p className="text-xs sm:text-[13px] font-extrabold text-[#25233A] truncate">
              25-District Courier
            </p>
            <p className="text-[11px] text-[#747287] truncate mt-0.5">
              Tracked islandwide dispatch
            </p>
          </div>
        </div>

        <div className="group bg-white rounded-2xl border border-[#EAE9F1] hover:border-[#DCD6F5] p-4 flex items-center gap-3.5 shadow-[0_8px_24px_-16px_rgba(37,35,58,0.14)] hover:shadow-sm transition-all">
          <BuyerReturnEmblem />
          <div className="min-w-0">
            <p className="text-xs sm:text-[13px] font-extrabold text-[#25233A] truncate">
              7-Day Hub Returns
            </p>
            <p className="text-[11px] text-[#747287] truncate mt-0.5">
              Escrow buyer protection
            </p>
          </div>
        </div>

        <div className="group bg-white rounded-2xl border border-[#EAE9F1] hover:border-[#DCD6F5] p-4 flex items-center gap-3.5 shadow-[0_8px_24px_-16px_rgba(37,35,58,0.14)] hover:shadow-sm transition-all">
          <SecureLkrPaymentEmblem />
          <div className="min-w-0">
            <p className="text-xs sm:text-[13px] font-extrabold text-[#25233A] truncate">
              Secure LKR Checkout
            </p>
            <p className="text-[11px] text-[#747287] truncate mt-0.5">
              Visa, Mastercard &amp; Bank IPG
            </p>
          </div>
        </div>
      </section>

      {/* 3. SHOP BY DEPARTMENT — VISUAL CATEGORY GRID */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#25233A]">
              Shop by Department
            </h2>
            <p className="text-xs text-[#747287] mt-0.5">
              Curated collections across perfumery, horology, collectibles, footwear, and Ceylon heritage
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-bold text-[#6655C8] hover:text-[#5846B7] flex items-center gap-1 shrink-0"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {categories.slice(0, 6).map((cat, idx) => {
            const tintClass = CATEGORY_TINTS[idx % CATEGORY_TINTS.length];
            return (
              <Link
                key={cat._id || cat.slug}
                to={`/products?category=${cat.slug}`}
                className={`group rounded-xl border overflow-hidden transition-all hover:shadow-md flex flex-col ${tintClass}`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-white">
                  <img
                    src={getCategoryImage(cat)}
                    alt={cat.name}
                    onError={(e) => {
                      e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-extrabold text-[#25233A] group-hover:text-[#6655C8] truncate">
                      {cat.name}
                    </h3>
                    <p className="text-[10px] text-[#747287] line-clamp-1 mt-0.5">
                      {cat.description || 'Explore collection'}
                    </p>
                  </div>
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#6655C8]">
                    <span>Explore</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. FLASH DEALS & LIMITED-TIME OFFERS */}
      {flashDeals.length > 0 && (
        <section className="rounded-2xl bg-gradient-to-br from-[#FFF7ED] via-white to-[#F3F0FF] border border-[#FED7AA] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EA580C] text-white text-xs font-extrabold uppercase tracking-wide">
                <Flame className="w-4 h-4" />
                <span>Flash Deals</span>
              </div>

              <h2 className="text-lg sm:text-xl font-extrabold text-[#25233A]">
                Limited-Time Marketplace Offers
              </h2>

              {/* Live Countdown Timer */}
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#25233A]">
                <Clock className="w-3.5 h-3.5 text-[#EA580C]" />
                <span className="text-[11px] text-[#747287]">Ends in</span>
                <span className="px-2 py-0.5 rounded bg-[#141028] text-white font-mono text-xs tabular-nums">
                  {countdown.hrs}
                </span>
                <span>:</span>
                <span className="px-2 py-0.5 rounded bg-[#141028] text-white font-mono text-xs tabular-nums">
                  {countdown.mins}
                </span>
                <span>:</span>
                <span className="px-2 py-0.5 rounded bg-[#141028] text-white font-mono text-xs tabular-nums">
                  {countdown.secs}
                </span>
              </div>
            </div>

            <Link
              to="/products?isFeatured=true"
              className="text-xs font-bold text-[#EA580C] hover:underline flex items-center gap-1 shrink-0"
            >
              <span>Shop All Deals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {flashDeals.slice(0, 4).map((item) => {
              const discountPct = Math.round(
                ((item.sellingPrice - item.discountPrice) / item.sellingPrice) * 100
              );
              const stockPct = Math.min(100, Math.max(18, Math.round(((item.stockQuantity || 10) / 60) * 100)));

              return (
                <Link
                  key={item._id || item.id}
                  to={`/product/${item.slug || item._id}`}
                  className="group bg-white rounded-xl border border-[#EAE9F1] hover:border-[#EA580C]/50 hover:shadow-md transition-all overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-square bg-[#F8F8FC] overflow-hidden">
                    <img
                      src={getProductImage(item)}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#EA580C] text-white text-[11px] font-extrabold tabular-nums">
                      Save {discountPct}%
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-[#EA580C] tabular-nums">
                          {formatLKR(item.discountPrice)}
                        </span>
                        <span className="text-[11px] text-[#747287] line-through tabular-nums">
                          {formatLKR(item.sellingPrice)}
                        </span>
                      </div>
                      <h3 className="text-xs font-semibold text-[#25233A] line-clamp-2 mt-1 group-hover:text-[#6655C8]">
                        {item.name}
                      </h3>
                    </div>

                    <div className="space-y-1 pt-1">
                      <div className="w-full h-1.5 rounded-full bg-[#FFF7ED] overflow-hidden">
                        <div
                          className="h-full bg-[#EA580C] rounded-full"
                          style={{ width: `${stockPct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-semibold text-[#747287]">
                        <span>{item.stockQuantity} available</span>
                        <span className="text-[#15803D] font-bold">Verified Stock</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. CURATED DISCOVERY GRID WITH INTERACTIVE CATEGORY TABS */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#EAE9F1] pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#25233A]">
              Recommended Marketplace Picks
            </h2>
            <p className="text-xs text-[#747287] mt-0.5">
              Real-time listings from approved Sri Lankan merchants
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
            <button
              type="button"
              onClick={() => setSelectedTab('ALL')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                selectedTab === 'ALL'
                  ? 'bg-[#6655C8] text-white'
                  : 'bg-white border border-[#EAE9F1] text-[#25233A] hover:border-[#DCD6F5]'
              }`}
            >
              All Featured
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id || cat.slug}
                type="button"
                onClick={() => setSelectedTab(cat.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                  selectedTab === cat.slug
                    ? 'bg-[#6655C8] text-white'
                    : 'bg-white border border-[#EAE9F1] text-[#25233A] hover:border-[#DCD6F5]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center space-y-2 bg-white rounded-2xl border border-[#EAE9F1]">
            <Loader2 className="w-6 h-6 text-[#6655C8] animate-spin" />
            <p className="text-xs text-[#747287]">Loading marketplace catalogue...</p>
          </div>
        ) : displayedGridProducts.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-[#EAE9F1] space-y-2">
            <p className="text-xs text-[#747287]">No listings currently in this tab.</p>
            <button
              type="button"
              onClick={() => setSelectedTab('ALL')}
              className="text-xs font-bold text-[#6655C8] hover:underline"
            >
              Show all items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {displayedGridProducts.map((product, idx) => (
              <ProductCard key={product._id || product.id} product={product} priority={idx < 4} />
            ))}
          </div>
        )}
      </section>

      {/* 7. VERIFIED MERCHANTS & BRANDS DIRECTORY */}
      {(verifiedStores.length > 0 || brands.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Verified Sellers */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EAE9F1] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#25233A]">
                  Verified Merchant Storefronts
                </h2>
                <p className="text-xs text-[#747287]">
                  Shop directly from KYC-approved Sri Lankan specialty stores
                </p>
              </div>
              <Link to="/products" className="text-xs font-bold text-[#6655C8] hover:underline">
                Explore All
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {verifiedStores.slice(0, 3).map((store) => (
                <Link
                  key={store.storeSlug || store._id}
                  to={`/store/${store.storeSlug}`}
                  className="group p-3.5 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={store.storeLogo || store.sampleImage}
                      alt={store.storeName}
                      onError={(e) => {
                        e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                      }}
                      className="w-11 h-11 rounded-xl object-cover border border-[#EAE9F1] bg-white shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-[#25233A] group-hover:text-[#6655C8] truncate">
                        {store.storeName}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#15803D]">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Verified Store</span>
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#747287] pt-2 border-t border-[#EAE9F1]">
                    <span>{store.productCount} active listings</span>
                    <span className="font-bold text-[#6655C8]">Visit →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Popular Brands */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EAE9F1] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#25233A]">
                  Featured Brands
                </h2>
                <p className="text-xs text-[#747287]">Browse authentic houses &amp; makers</p>
              </div>
              <Award className="w-5 h-5 text-[#6655C8]" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {brands.slice(0, 6).map((b) => (
                <Link
                  key={b._id || b.slug}
                  to={`/products?brand=${b.slug}`}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] flex items-center justify-between text-xs font-bold text-[#25233A] hover:text-[#6655C8]"
                >
                  <span className="truncate">{b.name}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#747287]" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. TOP RATED & POPULAR CAROUSEL */}
      {topRatedProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6655C8] uppercase tracking-wider">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>Customer Favorites</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#25233A] mt-0.5">
                Top Rated Across Sri Lanka
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Scroll top rated left"
                className="p-2 rounded-full bg-white border border-[#EAE9F1] hover:border-[#6655C8] text-[#25233A]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Scroll top rated right"
                className="p-2 rounded-full bg-white border border-[#EAE9F1] hover:border-[#6655C8] text-[#25233A]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div ref={carouselRef} className="kc-snap-x gap-4 pb-2">
            {topRatedProducts.map((product) => (
              <div key={product._id || product.id} className="w-56 sm:w-64 shrink-0">
                <ProductCard product={product} compact />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 9. RECENTLY VIEWED PRODUCTS (PERSISTENT HISTORY) */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#25233A]">
              Recently Viewed Items
            </h2>
            <Link to="/products" className="text-xs font-bold text-[#6655C8] hover:underline">
              Continue Exploring →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {recentlyViewed.slice(0, 5).map((product) => (
              <ProductCard key={product._id || product.id} product={product} compact />
            ))}
          </div>
        </section>
      )}

      {/* 10. MERCHANT ONBOARDING EDITORIAL CALLOUT */}
      <section className="rounded-2xl bg-[#141028] text-white p-6 sm:p-9 border border-[#2D255C] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <KadeCeylonLogo variant="transparent" size="md" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white pt-1">
            Partner with Kade Ceylon as a Verified Merchant
          </h2>
          <p className="text-xs sm:text-sm text-[#DCD6F5] leading-relaxed">
            Reach buyers across all 9 Sri Lankan provinces with structured seller dashboards, hub-inspected return protection, and transparent weekly bank settlements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/seller/onboarding"
            className="px-6 py-3 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs sm:text-sm font-bold rounded-xl shadow-sm inline-flex items-center gap-2"
          >
            <span>Apply to Sell</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/seller/status"
            className="px-5 py-3 bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-bold rounded-xl"
          >
            Check Application Status
          </Link>
        </div>
      </section>
    </div>
  );
}
