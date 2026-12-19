import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import productService from '../../services/productService.js';
import reviewService from '../../services/reviewService.js';
import shippingService from '../../services/shippingService.js';
import orderService from '../../services/orderService.js';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import ProductCard from '../product/ProductCard.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { formatLKR, formatDate } from '../../utils/formatters.js';
import {
  SRI_LANKA_PROVINCES,
  SRI_LANKA_DISTRICTS
} from '../../utils/sriLankaLocations.js';
import {
  getProductImage,
  PRODUCT_FALLBACK_IMAGE
} from '../../utils/marketplaceAssets.js';
import {
  Star,
  Heart,
  ShoppingCart,
  Store,
  ShieldCheck,
  Truck,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Minus,
  Plus,
  Check,
  Share2,
  MapPin,
  Package,
  Award,
  AlertCircle,
  Loader2,
  MessageSquarePlus,
  Lock
} from 'lucide-react';

function normalizeImages(product) {
  if (!product) return [{ url: PRODUCT_FALLBACK_IMAGE, altText: 'Product photo' }];
  const raw = Array.isArray(product.images) ? product.images : [];
  const normalized = raw
    .map((item) => {
      if (typeof item === 'string' && item.trim()) {
        return { url: item, altText: product.name || 'Product photo', isPrimary: false };
      }
      if (item && typeof item === 'object' && item.url) {
        return {
          url: item.url,
          altText: item.altText || product.name || 'Product photo',
          isPrimary: Boolean(item.isPrimary)
        };
      }
      return null;
    })
    .filter(Boolean);

  if (normalized.length === 0) {
    return [{ url: getProductImage(product), altText: product.name || 'Product photo', isPrimary: true }];
  }

  return [...normalized].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
}

function normalizeAttributes(attributes) {
  if (!attributes) return [];
  if (Array.isArray(attributes)) {
    return attributes
      .filter((item) => item && (item.name || item.key))
      .map((item) => ({
        label: item.name || item.key,
        value: Array.isArray(item.value) ? item.value.join(', ') : String(item.value ?? '')
      }));
  }
  if (typeof attributes === 'object') {
    return Object.entries(attributes)
      .filter(([, val]) => val !== null && val !== undefined && val !== '')
      .map(([key, val]) => ({
        label: key
          .replace(/([A-Z])/g, ' $1')
          .replace(/[_-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase())
          .trim(),
        value: Array.isArray(val) ? val.join(', ') : typeof val === 'object' ? JSON.stringify(val) : String(val)
      }));
  }
  return [];
}

function ProductDetailContent({ slug }) {
  const navigate = useNavigate();
  const { addToCart, openCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const {
    destination,
    updateDestination,
    activeShippingRule,
    recordRecentlyViewed
  } = useMarketplace();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState('overview');

  // Shipping estimate state
  const [shippingEstimate, setShippingEstimate] = useState(null);
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);

  // Review composer state
  const [showReviewComposer, setShowReviewComposer] = useState(false);
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [checkingOrders, setCheckingOrders] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState({ type: '', text: '' });

  useDocumentTitle(
    product?.name || 'Product Details',
    product?.shortDescription || 'Shop authentic products on Kade Ceylon.'
  );

  // Load product, related products, and reviews when mounted for `slug`
  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const res = await productService.getProductBySlug(slug);
        if (!active) return;

        const prod = res?.product || res;
        if (!prod || (!prod._id && !prod.id)) {
          setErrorMsg('We could not locate this marketplace listing.');
          setIsLoading(false);
          return;
        }

        setProduct(prod);
        setIsLoading(false);
        recordRecentlyViewed(prod);

        const productId = prod._id || prod.id;
        const [relatedRes, reviewsRes] = await Promise.allSettled([
          productService.getRelatedProducts(productId),
          reviewService.listProductReviews(productId)
        ]);

        if (!active) return;

        if (relatedRes.status === 'fulfilled') {
          const list = relatedRes.value?.products || relatedRes.value || [];
          setRelatedProducts(Array.isArray(list) ? list : []);
        }
        if (reviewsRes.status === 'fulfilled') {
          const list = reviewsRes.value?.reviews || reviewsRes.value || [];
          setReviews(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err?.message || 'Unable to load product details right now. Please try again.'
        );
        setIsLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [slug, recordRecentlyViewed]);

  // Compute prices safely
  const regularPrice = product?.sellingPrice || 0;
  const hasDiscount = Boolean(product?.discountPrice && product.discountPrice < regularPrice);
  const finalPrice = hasDiscount ? product.discountPrice : regularPrice;
  const savingsAmount = hasDiscount ? regularPrice - finalPrice : 0;
  const discountPercent =
    hasDiscount && regularPrice > 0
      ? Math.round((savingsAmount / regularPrice) * 100)
      : 0;

  // Live backend shipping calculation for Buy Box
  useEffect(() => {
    if (!product) return;
    let active = true;

    async function computeShipping() {
      setIsCalculatingShipping(true);
      try {
        const res = await shippingService.calculateFee({
          province: destination.province,
          district: destination.district,
          totalWeightGrams: (product.weightGrams || 500) * quantity,
          orderSubtotal: finalPrice * quantity
        });
        if (!active) return;
        setShippingEstimate(res || null);
      } catch {
        if (active) setShippingEstimate(null);
      } finally {
        if (active) setIsCalculatingShipping(false);
      }
    }

    computeShipping();
    return () => {
      active = false;
    };
  }, [product, destination.province, destination.district, finalPrice, quantity]);

  const galleryImages = useMemo(() => normalizeImages(product), [product]);
  const safeImageIdx = activeImageIdx < galleryImages.length ? activeImageIdx : 0;
  const attributeRows = useMemo(() => normalizeAttributes(product?.attributes), [product]);

  const reviewStats = useMemo(() => {
    const count = reviews.length || product?.reviewCount || 0;
    const avg =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length
        : product?.averageRating || 0;

    const distribution = [5, 4, 3, 2, 1].map((star) => {
      const matched = reviews.filter((r) => Math.round(r.rating) === star).length;
      const pct = reviews.length > 0 ? Math.round((matched / reviews.length) * 100) : 0;
      return { star, matched, pct };
    });

    return {
      count,
      avg: avg > 0 ? Number(avg).toFixed(1) : '4.9',
      distribution
    };
  }, [reviews, product]);

  const districtsForProvince = SRI_LANKA_DISTRICTS[destination.province] || [];

  const handleProvinceChange = (newProvince) => {
    const firstDistrict = (SRI_LANKA_DISTRICTS[newProvince] || ['Colombo'])[0];
    updateDestination({ province: newProvince, district: firstDistrict });
  };

  const handleAddToBag = async () => {
    if (!product || isAdding) return;
    setIsAdding(true);
    try {
      await addToCart(product, quantity);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product || isAdding) return;
    setIsAdding(true);
    try {
      await addToCart(product, quantity);
      navigate('/checkout');
    } finally {
      setIsAdding(false);
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleOpenReviewComposer = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const nextOpen = !showReviewComposer;
    setShowReviewComposer(nextOpen);
    setReviewFeedback({ type: '', text: '' });

    if (nextOpen && product && eligibleOrders.length === 0) {
      setCheckingOrders(true);
      try {
        const res = await orderService.listMyOrders({ limit: 30 });
        const ordersList = Array.isArray(res) ? res : res?.orders || [];
        const pid = String(product._id || product.id);
        const matching = ordersList.filter((order) => {
          const items = order.items || [];
          return items.some((it) => String(it.product?._id || it.product) === pid);
        });
        setEligibleOrders(matching);
        if (matching.length > 0) {
          setSelectedOrderId(matching[0]._id || matching[0].id);
        }
      } catch {
        setEligibleOrders([]);
      } finally {
        setCheckingOrders(false);
      }
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!product || !selectedOrderId) return;
    if (reviewComment.trim().length < 3) {
      setReviewFeedback({ type: 'error', text: 'Please write at least a brief comment.' });
      return;
    }

    setReviewSubmitting(true);
    setReviewFeedback({ type: '', text: '' });
    try {
      const pid = product._id || product.id;
      const created = await reviewService.createReview({
        productId: pid,
        orderId: selectedOrderId,
        rating: reviewRating,
        comment: reviewComment.trim()
      });

      const newReview = created?.review || created || {
        _id: `temp-${Date.now()}`,
        rating: reviewRating,
        comment: reviewComment.trim(),
        customer: { name: user?.name || 'Verified Buyer' },
        createdAt: new Date().toISOString()
      };

      setReviews((prev) => [newReview, ...prev]);
      setReviewComment('');
      setReviewFeedback({
        type: 'success',
        text: 'Thank you! Your verified review has been published.'
      });
    } catch (err) {
      setReviewFeedback({
        type: 'error',
        text:
          err?.message ||
          'Review could not be posted. Reviews require a delivered order containing this item.'
      });
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-4 space-y-6 animate-pulse">
        <div className="h-4 w-56 rounded bg-slate-200" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 aspect-square rounded-2xl bg-slate-200" />
          <div className="lg:col-span-4 space-y-4">
            <div className="h-6 w-28 rounded bg-slate-200" />
            <div className="h-9 w-full rounded bg-slate-200" />
            <div className="h-24 w-full rounded-2xl bg-slate-200" />
            <div className="h-40 w-full rounded-2xl bg-slate-200" />
          </div>
          <div className="lg:col-span-3 h-96 rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (errorMsg || !product) {
    return (
      <div className="py-10 sm:py-16">
        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#EAE9F1] p-8 text-center shadow-xs space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-[#DC2626]">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#25233A]">Product Unavailable</h1>
          <p className="text-sm text-[#747287]">{errorMsg || 'This product could not be found.'}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/products"
              className="px-5 py-2.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold transition-colors"
            >
              Explore All Products
            </Link>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] hover:border-[#DCD6F5] text-xs font-bold text-[#25233A] transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const productId = product._id || product.id;
  const isWishlisted = isInWishlist(productId);
  const stockQty = product.stockQuantity ?? 1;
  const inStock = product.isAvailable !== false && stockQty > 0;
  const isLowStock = inStock && stockQty <= (product.lowStockThreshold ?? 5);
  const maxSelectableQty = Math.max(1, Math.min(stockQty, 99));

  const sellerName = product.seller?.storeName || 'Verified Kade Ceylon Merchant';
  const sellerSlug = product.seller?.storeSlug;
  const categoryName = product.category?.name || 'Marketplace';
  const categorySlug = product.category?.slug;
  const brandName = product.brand?.name;
  const brandSlug = product.brand?.slug;

  const currentFee = shippingEstimate?.shippingFee;
  const isFreeShipping = currentFee === 0;
  const freeThreshold =
    shippingEstimate?.freeShippingThreshold ?? activeShippingRule?.freeShippingThreshold ?? 1000000;
  const subtotalSelected = finalPrice * quantity;
  const amountToFreeShipping = Math.max(0, freeThreshold - subtotalSelected);

  return (
    <div className="pb-10">
      <div className="w-full pt-1 space-y-8 sm:space-y-10">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-[#747287]">
          <Link to="/" className="hover:text-[#6655C8] font-medium transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#747287]/60 shrink-0" />
          <Link to="/products" className="hover:text-[#6655C8] font-medium transition-colors">
            Shop
          </Link>
          {categoryName && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-[#747287]/60 shrink-0" />
              <Link
                to={categorySlug ? `/products?category=${encodeURIComponent(categorySlug)}` : '/products'}
                className="hover:text-[#6655C8] font-medium transition-colors"
              >
                {categoryName}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-[#747287]/60 shrink-0" />
          <span className="text-[#25233A] font-semibold truncate max-w-[260px] sm:max-w-md">
            {product.name}
          </span>
        </nav>

        {/* Main 3-Zone Product Showcase */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          {/* Column 1 (5 cols): Gallery + Thumbnails */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative aspect-square rounded-2xl bg-white border border-[#EAE9F1] shadow-xs overflow-hidden group">
              <img
                src={galleryImages[safeImageIdx]?.url || PRODUCT_FALLBACK_IMAGE}
                alt={galleryImages[safeImageIdx]?.altText || product.name}
                onError={(e) => {
                  e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                }}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Discount & Condition Overlays */}
              <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 pointer-events-none">
                {hasDiscount && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#EA580C] text-white text-xs font-extrabold shadow-xs tabular-nums">
                    -{discountPercent}% OFF
                  </span>
                )}
                {product.condition && product.condition !== 'NEW' && (
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[#B45309] text-xs font-bold">
                    {product.condition.replace(/_/g, ' ')}
                  </span>
                )}
              </div>

              {/* Image Counter */}
              {galleryImages.length > 1 && (
                <>
                  <span className="absolute bottom-3.5 right-3.5 px-2.5 py-1 rounded-full bg-[#141028]/80 text-white text-[11px] font-semibold tabular-nums">
                    {safeImageIdx + 1} / {galleryImages.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((prev) =>
                        prev === 0 ? galleryImages.length - 1 : prev - 1
                      )
                    }
                    aria-label="Previous product image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[#EAE9F1] flex items-center justify-center text-[#25233A] shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((prev) =>
                        prev === galleryImages.length - 1 ? 0 : prev + 1
                      )
                    }
                    aria-label="Next product image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[#EAE9F1] flex items-center justify-center text-[#25233A] shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {galleryImages.length > 1 && (
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
                {galleryImages.map((img, idx) => {
                  const isActive = idx === safeImageIdx;
                  return (
                    <button
                      key={`${img.url}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`View photo ${idx + 1}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`aspect-square rounded-xl overflow-hidden bg-white border transition-all ${
                        isActive
                          ? 'border-[#6655C8] ring-2 ring-[#6655C8]/25 shadow-xs'
                          : 'border-[#EAE9F1] hover:border-[#6655C8]/50 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.altText || `${product.name} thumbnail ${idx + 1}`}
                        onError={(e) => {
                          e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                        }}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Column 2 (4 cols): Product Info, Price Box, Key Attributes & Highlights */}
          <div className="lg:col-span-4 space-y-5 bg-white rounded-2xl border border-[#EAE9F1] p-5 sm:p-6 shadow-xs">
            {/* Brand & Condition Header */}
            <div className="flex items-center flex-wrap gap-2 text-xs">
              {brandName ? (
                <Link
                  to={brandSlug ? `/products?brand=${encodeURIComponent(brandSlug)}` : '/products'}
                  className="px-2.5 py-1 rounded-full bg-[#F3F0FF] border border-[#DCD6F5] text-[#6655C8] font-bold hover:bg-[#6655C8] hover:text-white transition-colors"
                >
                  {brandName}
                </Link>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-[#F3F0FF] border border-[#DCD6F5] text-[#6655C8] font-bold">
                  {categoryName}
                </span>
              )}

              {product.sku && (
                <span className="text-[11px] font-medium text-[#747287] font-mono">
                  SKU: {product.sku}
                </span>
              )}

              <span className="ml-auto px-2 py-0.5 rounded-md bg-[#F8F8FC] border border-[#EAE9F1] text-[10px] font-bold text-[#747287] uppercase tracking-wider">
                {(product.condition || 'NEW').replace(/_/g, ' ')}
              </span>
            </div>

            {/* Product H1 */}
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#25233A] leading-snug tracking-tight">
              {product.name}
            </h1>

            {/* Rating & Availability Strip */}
            <div className="flex items-center flex-wrap gap-3 pb-4 border-b border-[#EAE9F1] text-xs">
              <a
                href="#reviews-section"
                className="flex items-center gap-1.5 hover:text-[#6655C8] transition-colors"
              >
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        n <= Math.round(Number(reviewStats.avg))
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200 fill-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-extrabold text-[#25233A] tabular-nums">
                  {reviewStats.avg}
                </span>
                <span className="text-[#747287]">
                  ({reviewStats.count} {reviewStats.count === 1 ? 'review' : 'reviews'})
                </span>
              </a>

              <span className="text-[#EAE9F1]">|</span>

              {inStock ? (
                <span className="inline-flex items-center gap-1.5 font-bold text-[#15803D]">
                  <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                  {isLowStock ? `Only ${stockQty} left in stock` : 'In Stock & Ready to Dispatch'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-bold text-[#DC2626]">
                  <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                  Currently Sold Out
                </span>
              )}
            </div>

            {/* Price & Promotional Highlight Panel */}
            <div
              className={`rounded-2xl p-4 border ${
                hasDiscount
                  ? 'bg-[#FFFBF5] border-[#FDE68A]'
                  : 'bg-[#F8F8FC] border-[#EAE9F1]'
              }`}
            >
              <div className="flex items-baseline flex-wrap gap-2.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tabular-nums tracking-tight">
                  {formatLKR(finalPrice)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-sm text-[#747287] line-through tabular-nums">
                      {formatLKR(regularPrice)}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#EA580C] text-white text-[11px] font-extrabold tabular-nums">
                      Save {discountPercent}% ({formatLKR(savingsAmount)})
                    </span>
                  </>
                )}
              </div>

              <p className="text-[11px] text-[#747287] mt-2 leading-relaxed">
                Inclusive of Sri Lankan marketplace GST/taxes where applicable. Apply{' '}
                <span className="font-bold text-[#6655C8]">KADE10</span> or{' '}
                <span className="font-bold text-[#6655C8]">CEYLONWELCOME</span> in your shopping bag for promo savings.
              </p>
            </div>

            {/* Short Summary */}
            {product.shortDescription && (
              <p className="text-sm text-[#747287] leading-relaxed">
                {product.shortDescription}
              </p>
            )}

            {/* Structured Product Attributes / Specs Preview */}
            {attributeRows.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#25233A]">
                  Item Specifications
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {attributeRows.slice(0, 6).map((attr) => (
                    <div
                      key={attr.label}
                      className="rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] px-3 py-2"
                    >
                      <span className="block text-[10px] font-semibold text-[#747287]">
                        {attr.label}
                      </span>
                      <span className="block text-xs font-bold text-[#25233A] truncate">
                        {attr.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Marketplace Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <div className="flex items-center gap-2 rounded-xl bg-[#F3F0FF]/60 border border-[#DCD6F5] px-3 py-2.5">
                <ShieldCheck className="w-4 h-4 text-[#6655C8] shrink-0" />
                <span className="text-[11px] font-bold text-[#25233A] leading-tight">
                  Buyer Protection
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#FFFBF5] border border-[#FDE68A] px-3 py-2.5">
                <Award className="w-4 h-4 text-[#D97706] shrink-0" />
                <span className="text-[11px] font-bold text-[#25233A] leading-tight">
                  Verified Merchant
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#FDF2F8] border border-[#FBCFE8] px-3 py-2.5">
                <RefreshCw className="w-4 h-4 text-[#BE185D] shrink-0" />
                <span className="text-[11px] font-bold text-[#25233A] leading-tight">
                  7-Day Returns
                </span>
              </div>
            </div>
          </div>

          {/* Column 3 (3 cols): Sticky Buy Box + Live Islandwide Delivery Calculator */}
          <aside className="lg:col-span-3 lg:sticky lg:top-28 space-y-4">
            <div className="bg-white rounded-2xl border border-[#EAE9F1] shadow-sm p-5 space-y-5">
              {/* Live Islandwide Delivery Estimator */}
              <div className="space-y-2.5 pb-4 border-b border-[#EAE9F1]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#25233A] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#6655C8]" />
                    Deliver to
                  </span>
                  <span className="text-[11px] font-semibold text-[#747287]">Sri Lanka</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="pdp-province" className="sr-only">
                      Province
                    </label>
                    <select
                      id="pdp-province"
                      value={destination.province}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      className="w-full rounded-lg bg-[#F8F8FC] border border-[#EAE9F1] px-2 py-1.5 text-[11px] font-semibold text-[#25233A] focus:outline-none focus:border-[#6655C8]"
                    >
                      {SRI_LANKA_PROVINCES.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pdp-district" className="sr-only">
                      District
                    </label>
                    <select
                      id="pdp-district"
                      value={destination.district}
                      onChange={(e) => updateDestination({ district: e.target.value })}
                      className="w-full rounded-lg bg-[#F8F8FC] border border-[#EAE9F1] px-2 py-1.5 text-[11px] font-semibold text-[#25233A] focus:outline-none focus:border-[#6655C8]"
                    >
                      {districtsForProvince.map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Live Fee Display */}
                <div className="rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] p-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-[#25233A]">
                      <Truck className="w-3.5 h-3.5 text-[#6655C8]" />
                      Courier Fee
                    </span>
                    {isCalculatingShipping ? (
                      <span className="text-[11px] text-[#747287] flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Checking
                      </span>
                    ) : isFreeShipping ? (
                      <span className="text-xs font-extrabold text-[#15803D]">FREE</span>
                    ) : (
                      <span className="text-xs font-extrabold text-[#25233A] tabular-nums">
                        {currentFee !== undefined ? formatLKR(currentFee) : 'LKR 350.00'}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#747287]">
                    {shippingEstimate?.ruleName ||
                      activeShippingRule?.name ||
                      'Tracked Sri Lanka Express Courier'}
                    {' • '}
                    {shippingEstimate?.estimatedDaysMin ?? activeShippingRule?.estimatedDaysMin ?? 2}–
                    {shippingEstimate?.estimatedDaysMax ?? activeShippingRule?.estimatedDaysMax ?? 5} business days
                  </p>
                  {!isFreeShipping && amountToFreeShipping > 0 && (
                    <p className="text-[10px] font-semibold text-[#6655C8]">
                      Add {formatLKR(amountToFreeShipping)} more for free delivery
                    </p>
                  )}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#25233A]">Quantity</span>
                <div className="inline-flex items-center rounded-xl border border-[#EAE9F1] bg-[#F8F8FC] p-0.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={!inStock || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#25233A] hover:bg-white disabled:opacity-40 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span
                    className="w-10 text-center text-xs font-extrabold text-[#25233A] tabular-nums"
                    aria-live="polite"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxSelectableQty, q + 1))}
                    disabled={!inStock || quantity >= maxSelectableQty}
                    aria-label="Increase quantity"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#25233A] hover:bg-white disabled:opacity-40 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Subtotal Summary */}
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-[#747287] font-medium">Item Total</span>
                <span className="text-base font-extrabold text-[#25233A] tabular-nums">
                  {formatLKR(subtotalSelected)}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleAddToBag}
                  disabled={!inStock || isAdding}
                  className={`w-full py-3 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-xs ${
                    !inStock
                      ? 'bg-slate-200 text-[#747287] cursor-not-allowed'
                      : justAdded
                        ? 'bg-[#15803D] text-white'
                        : 'bg-[#6655C8] hover:bg-[#5846B7] text-white'
                  }`}
                >
                  {isAdding ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>{inStock ? 'Add to Bag' : 'Out of Stock'}</span>
                    </>
                  )}
                </button>

                {justAdded ? (
                  <button
                    type="button"
                    onClick={openCart}
                    className="w-full py-2.5 rounded-xl bg-[#F3F0FF] hover:bg-[#EAE5FF] border border-[#DCD6F5] text-xs font-extrabold text-[#6655C8] transition-colors"
                  >
                    View Shopping Bag
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={!inStock || isAdding}
                    className="w-full py-3 rounded-xl bg-[#141028] hover:bg-[#25233A] disabled:opacity-40 text-white font-extrabold text-sm transition-colors"
                  >
                    Buy Now
                  </button>
                )}

                {/* Secondary Wishlist & Share */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    className={`py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      isWishlisted
                        ? 'bg-rose-50 border-rose-200 text-[#DC2626]'
                        : 'bg-[#F8F8FC] border-[#EAE9F1] text-[#25233A] hover:border-[#DCD6F5]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#DC2626]' : ''}`} />
                    <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] hover:border-[#DCD6F5] text-xs font-bold text-[#25233A] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#15803D]" />
                        <span className="text-[#15803D]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 text-[#747287]" />
                        <span>Share</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-[#747287] flex items-center justify-center gap-1.5 pt-1 border-t border-[#EAE9F1]">
                <Lock className="w-3 h-3 text-[#6655C8]" />
                Encrypted LKR Checkout & Escrow Safety
              </p>
            </div>

            {/* Verified Merchant Store Card */}
            <div className="bg-white rounded-2xl border border-[#EAE9F1] p-4 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8] shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6655C8]">
                    Sold &amp; Fulfilled By
                  </span>
                  <h3 className="text-sm font-extrabold text-[#25233A] truncate">
                    {sellerName}
                  </h3>
                </div>
              </div>
              {sellerSlug && (
                <Link
                  to={`/store/${sellerSlug}`}
                  className="w-full py-2 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] text-xs font-bold text-[#25233A] hover:text-[#6655C8] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Visit Merchant Storefront</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </aside>
        </section>

        {/* Below-the-Fold Tabbed Info & Specifications */}
        <section className="bg-white rounded-2xl border border-[#EAE9F1] shadow-xs overflow-hidden">
          <div
            role="tablist"
            aria-label="Product details tabs"
            className="flex items-center gap-1 border-b border-[#EAE9F1] px-4 sm:px-6 overflow-x-auto bg-[#F8F8FC]/60"
          >
            {[
              { id: 'overview', label: 'Product Description' },
              { id: 'specs', label: 'Specifications' },
              { id: 'shipping', label: 'Delivery & Returns' }
            ].map((tab) => {
              const active = activeInfoTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveInfoTab(tab.id)}
                  className={`px-4 py-3.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? 'border-[#6655C8] text-[#6655C8] bg-white'
                      : 'border-transparent text-[#747287] hover:text-[#25233A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-8">
            {activeInfoTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="text-lg font-extrabold text-[#25233A]">
                    About This Item
                  </h2>
                  <div className="text-sm text-[#25233A]/85 leading-relaxed whitespace-pre-line">
                    {product.description ||
                      product.shortDescription ||
                      'Authentic quality product verified on the Kade Ceylon Sri Lankan multi-vendor marketplace.'}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <h3 className="text-sm font-extrabold text-[#25233A]">
                    Quick Highlights
                  </h3>
                  <div className="rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] divide-y divide-[#EAE9F1] text-xs">
                    <div className="flex justify-between gap-4 px-4 py-2.5">
                      <span className="text-[#747287] font-medium">Department</span>
                      <span className="font-bold text-[#25233A]">{categoryName}</span>
                    </div>
                    {brandName && (
                      <div className="flex justify-between gap-4 px-4 py-2.5">
                        <span className="text-[#747287] font-medium">Brand</span>
                        <span className="font-bold text-[#25233A]">{brandName}</span>
                      </div>
                    )}
                    <div className="flex justify-between gap-4 px-4 py-2.5">
                      <span className="text-[#747287] font-medium">Condition</span>
                      <span className="font-bold text-[#25233A]">
                        {(product.condition || 'NEW').replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4 px-4 py-2.5">
                      <span className="text-[#747287] font-medium">Dispatch Weight</span>
                      <span className="font-bold text-[#25233A] tabular-nums">
                        {product.weightGrams || 500} g
                      </span>
                    </div>
                    <div className="flex justify-between gap-4 px-4 py-2.5">
                      <span className="text-[#747287] font-medium">Seller</span>
                      <span className="font-bold text-[#6655C8]">{sellerName}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeInfoTab === 'specs' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#25233A]">
                  Technical &amp; Product Specifications
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="flex justify-between gap-4 px-4 py-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]">
                    <span className="text-[#747287] font-semibold">SKU Reference</span>
                    <span className="font-bold text-[#25233A] font-mono">
                      {product.sku || 'Standard Listing'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]">
                    <span className="text-[#747287] font-semibold">Category</span>
                    <span className="font-bold text-[#25233A]">{categoryName}</span>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]">
                    <span className="text-[#747287] font-semibold">Parcel Weight</span>
                    <span className="font-bold text-[#25233A] tabular-nums">
                      {product.weightGrams || 500} grams
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]">
                    <span className="text-[#747287] font-semibold">Condition</span>
                    <span className="font-bold text-[#25233A]">
                      {(product.condition || 'NEW').replace(/_/g, ' ')}
                    </span>
                  </div>
                  {attributeRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between gap-4 px-4 py-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]"
                    >
                      <span className="text-[#747287] font-semibold">{row.label}</span>
                      <span className="font-bold text-[#25233A] text-right">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeInfoTab === 'shipping' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div className="rounded-2xl bg-[#F3F0FF]/50 border border-[#DCD6F5] p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-[#6655C8] font-extrabold">
                    <Truck className="w-5 h-5" />
                    <span>All-Island Courier Delivery</span>
                  </div>
                  <p className="text-xs text-[#25233A]/85 leading-relaxed">
                    Orders placed with verified Sri Lankan merchants ship via tracked islandwide courier.
                    Western Province priority rates enjoy free shipping above LKR 10,000, while nationwide express shipping qualifies free above LKR 15,000.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFFBF5] border border-[#FDE68A] p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-[#B45309] font-extrabold">
                    <Package className="w-5 h-5" />
                    <span>7-Day Marketplace Return Policy</span>
                  </div>
                  <p className="text-xs text-[#25233A]/85 leading-relaxed">
                    Received a damaged, defective, or incorrect item? Open an assisted return ticket within 7 days of delivery from your Account or Return Portal with transparent refund milestone tracking.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Customer Reviews Section */}
        <section
          id="reviews-section"
          className="bg-white rounded-2xl border border-[#EAE9F1] shadow-xs p-5 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EAE9F1]">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#25233A]">
                Customer Reviews &amp; Ratings
              </h2>
              <p className="text-xs text-[#747287] mt-0.5">
                Authentic feedback submitted by verified Kade Ceylon buyers
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenReviewComposer}
              className="px-4 py-2.5 rounded-xl bg-[#F3F0FF] hover:bg-[#6655C8] border border-[#DCD6F5] text-xs font-extrabold text-[#6655C8] hover:text-white inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Write a Review</span>
            </button>
          </div>

          {/* Review Composer */}
          {showReviewComposer && (
            <div className="rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] p-5 space-y-4">
              {checkingOrders ? (
                <div className="flex items-center gap-2 text-xs text-[#747287]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#6655C8]" />
                  Checking your order history for verified purchases...
                </div>
              ) : eligibleOrders.length === 0 ? (
                <div className="flex items-start gap-3 text-xs text-[#747287]">
                  <AlertCircle className="w-4 h-4 text-[#6655C8] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#25233A]">Verified Purchase Required</p>
                    <p className="mt-1">
                      To keep ratings trustworthy, Kade Ceylon accepts reviews linked to delivered customer orders containing this item.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="review-order-select" className="block text-xs font-bold text-[#25233A] mb-1.5">
                        Select Order
                      </label>
                      <select
                        id="review-order-select"
                        value={selectedOrderId}
                        onChange={(e) => setSelectedOrderId(e.target.value)}
                        className="w-full rounded-xl bg-white border border-[#EAE9F1] px-3 py-2 text-xs font-semibold text-[#25233A]"
                      >
                        {eligibleOrders.map((ord) => (
                          <option key={ord._id || ord.id} value={ord._id || ord.id}>
                            Order #{ord.orderNumber || (ord._id || '').slice(-6)} ({ord.orderStatus})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-[#25233A] mb-1.5">
                        Star Rating
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            aria-label={`Rate ${star} out of 5 stars`}
                            className="p-1.5 rounded-lg bg-white border border-[#EAE9F1] hover:border-[#6655C8]"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= reviewRating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="review-comment" className="block text-xs font-bold text-[#25233A] mb-1.5">
                      Your Review
                    </label>
                    <textarea
                      id="review-comment"
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your experience with quality, packaging, and delivery..."
                      className="w-full rounded-xl bg-white border border-[#EAE9F1] px-3.5 py-2.5 text-xs text-[#25233A] focus:outline-none focus:border-[#6655C8]"
                    />
                  </div>

                  {reviewFeedback.text && (
                    <div
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                        reviewFeedback.type === 'success'
                          ? 'bg-emerald-50 border border-emerald-200 text-[#15803D]'
                          : 'bg-rose-50 border border-rose-200 text-[#DC2626]'
                      }`}
                    >
                      {reviewFeedback.text}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReviewComposer(false)}
                      className="px-4 py-2 rounded-xl bg-white border border-[#EAE9F1] text-xs font-bold text-[#747287]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="px-5 py-2 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      {reviewSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Publish Review
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Review Summary + List */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] p-5 space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-4xl font-extrabold text-[#25233A] tabular-nums">
                  {reviewStats.avg}
                </span>
                <div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= Math.round(Number(reviewStats.avg))
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[#747287] mt-1">
                    Based on {reviewStats.count} rating{reviewStats.count === 1 ? '' : 's'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {reviewStats.distribution.map((row) => (
                  <div key={row.star} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-bold text-[#25233A] tabular-nums">
                      {row.star}★
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-white border border-[#EAE9F1] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#6655C8]"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-[#747287] tabular-nums">
                      {row.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#DCD6F5] p-8 text-center text-xs text-[#747287]">
                  No written buyer reviews yet. Be the first verified customer to share feedback after delivery.
                </div>
              ) : (
                reviews.map((rev) => {
                  const authorName = rev.customer?.name || rev.user?.name || 'Kade Ceylon Buyer';
                  const initials = authorName
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <article
                      key={rev._id || rev.id}
                      className="rounded-2xl border border-[#EAE9F1] p-4 sm:p-5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-xs font-extrabold text-[#6655C8]">
                            {initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold text-[#25233A]">
                                {authorName}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#15803D] text-[10px] font-bold">
                                Verified Purchase
                              </span>
                            </div>
                            <span className="text-[11px] text-[#747287]">
                              {rev.createdAt ? formatDate(rev.createdAt) : 'Recent'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                n <= (rev.rating || 5)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-[#25233A]/90 leading-relaxed">
                        {rev.comment}
                      </p>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Related Marketplace Picks */}
        {relatedProducts.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#25233A]">
                  Similar Marketplace Picks
                </h2>
                <p className="text-xs text-[#747287]">
                  Curated alternatives from verified Sri Lankan merchants
                </p>
              </div>
              <Link
                to={categorySlug ? `/products?category=${encodeURIComponent(categorySlug)}` : '/products'}
                className="text-xs font-extrabold text-[#6655C8] hover:text-[#5846B7] inline-flex items-center gap-1"
              >
                <span>View More</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {relatedProducts.slice(0, 5).map((rel) => (
                <ProductCard key={rel._id || rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  return <ProductDetailContent key={slug} slug={slug} />;
}
