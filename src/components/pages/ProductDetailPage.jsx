import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import productService from '../../services/productService.js';
import reviewService from '../../services/reviewService.js';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import ProductCard from '../product/ProductCard.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { formatLKR, formatDate } from '../../utils/formatters.js';
import {
  Star,
  ShieldCheck,
  Truck,
  RefreshCw,
  ShoppingCart,
  Heart,
  Store,
  Check,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  AlertCircle,
  Plus,
  Minus,
  MessageSquare,
  Sparkles,
  Loader2
} from 'lucide-react';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'specs' | 'delivery' | 'reviews'
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [error, setError] = useState(null);

  const productName = product?.name || product?.title || 'Product Details';
  useDocumentTitle(
    product ? `${productName} • Kade Ceylon` : 'Product Details • Kade Ceylon',
    product?.shortDescription || product?.description || 'Authentic Sri Lankan multi-vendor e-commerce item.'
  );

  useEffect(() => {
    let isMounted = true;
    async function loadProductData() {
      setIsLoading(true);
      setError(null);
      setSelectedImageIndex(0);
      setQuantity(1);

      try {
        const prod = await productService.getProductBySlug(slug);
        if (!isMounted) return;

        if (!prod || !prod._id) {
          setError('Product not found or has been archived.');
          return;
        }

        setProduct(prod);

        // Fetch related products & reviews in parallel
        Promise.all([
          productService.getRelatedProducts(prod._id).catch(() => []),
          reviewService.listProductReviews(prod._id).catch(() => [])
        ]).then(([relatedRes, reviewRes]) => {
          if (!isMounted) return;
          const relatedList = Array.isArray(relatedRes) ? relatedRes : relatedRes?.products || [];
          const reviewList = Array.isArray(reviewRes) ? reviewRes : reviewRes?.reviews || [];
          setRelatedProducts(relatedList);
          setReviews(reviewList);
        });
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load product by slug:', err);
          setError(err.message || 'Unable to load product.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProductData();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin" />
        <p className="text-xs font-semibold text-[#747287]">Loading product specifications...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center max-w-lg mx-auto border border-[#EAE9F1] shadow-xs space-y-4 my-12">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-[#DC2626] flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-[#25233A]">Product Not Available</h2>
        <p className="text-xs text-[#747287]">
          {error || "The item you are looking for is currently unavailable or doesn't exist."}
        </p>
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 px-6 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-xl shadow-xs transition-all"
        >
          <span>Return to Catalogue</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  // Pricing calculations
  const regularPrice = product.sellingPrice || 0;
  const hasDiscount = product.discountPrice && product.discountPrice < regularPrice;
  const finalPrice = hasDiscount ? product.discountPrice : regularPrice;
  const savingsAmount = hasDiscount ? regularPrice - product.discountPrice : 0;
  const savingsPercent = hasDiscount ? Math.round((savingsAmount / regularPrice) * 100) : 0;

  // Stock & condition
  const inStock = product.isAvailable !== false && (product.stockQuantity ?? 1) > 0;
  const maxAvailable = product.stockQuantity || 1;
  const condition = (product.condition || 'NEW').replace(/_/g, ' ');

  // Images
  const images = product.images && product.images.length > 0
    ? product.images.map((img) => (typeof img === 'string' ? img : img.url))
    : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'];

  const activeImage = images[selectedImageIndex] || images[0];

  // Seller info
  const seller = product.seller || {};
  const sellerName = seller.storeName || 'Verified Merchant';
  const sellerSlug = seller.storeSlug;

  const isWishlisted = isInWishlist(product._id);

  // Cart actions
  const handleAddToCart = async () => {
    if (!inStock || isAdding) return;
    setIsAdding(true);
    try {
      await addToCart(product, quantity);
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to add to cart:', err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!inStock) return;
    try {
      await addToCart(product, quantity);
      navigate('/checkout');
    } catch (err) {
      console.error('Buy Now failed:', err);
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* 1. Breadcrumbs Navigation */}
      <nav className="flex items-center space-x-2 text-xs text-[#747287]">
        <Link to="/" className="hover:text-[#6655C8] transition-colors">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#6655C8] transition-colors">Catalogue</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              to={`/products?category=${product.category.slug}`}
              className="hover:text-[#6655C8] capitalize transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#25233A] font-semibold truncate max-w-xs">{productName}</span>
      </nav>

      {/* 2. Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Image Gallery (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-white border border-[#EAE9F1] shadow-xs group">
            <img
              src={activeImage}
              alt={productName}
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800';
              }}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
            />

            {/* Badges Overlay */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
              {hasDiscount && (
                <span className="px-3 py-1 rounded-xl text-xs font-bold bg-[#6655C8] text-white shadow-xs">
                  SAVE {savingsPercent}%
                </span>
              )}
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-white/90 backdrop-blur-md text-[#25233A] border border-[#EAE9F1] shadow-xs capitalize">
                {condition}
              </span>
            </div>

            {/* Wishlist Button Overlay */}
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className={`absolute top-4 right-4 z-10 p-2.5 rounded-2xl backdrop-blur-md transition-all shadow-xs ${
                isWishlisted
                  ? 'bg-rose-50 text-[#DC2626] border border-rose-200'
                  : 'bg-white/90 text-[#747287] hover:text-[#DC2626] hover:bg-white border border-[#EAE9F1]'
              }`}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-[#DC2626]' : ''}`} />
            </button>

            {/* Navigation Arrows for multi images */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 backdrop-blur-md text-[#25233A] shadow-md hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 backdrop-blur-md text-[#25233A] shadow-md hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails Row */}
          {images.length > 1 && (
            <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-thin">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-18 h-18 rounded-2xl overflow-hidden shrink-0 border-2 transition-all ${
                    selectedImageIndex === idx
                      ? 'border-[#6655C8] ring-2 ring-[#6655C8]/20'
                      : 'border-[#EAE9F1] hover:border-[#DCD6F5]'
                  }`}
                >
                  <img
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200';
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Pricing, Specs & Actions (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Title & Seller Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#747287]">
              <div className="flex items-center space-x-2">
                {product.brand?.name && (
                  <span className="font-bold text-[#6655C8] uppercase tracking-wider">
                    {product.brand.name}
                  </span>
                )}
                {product.brand?.name && <span>•</span>}
                <span className="font-mono text-[11px]">SKU: {product.sku}</span>
              </div>

              {inStock ? (
                <span className="inline-flex items-center space-x-1 text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 text-[11px]">
                  <Check className="w-3 h-3" />
                  <span>In Stock ({product.stockQuantity} units)</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 text-rose-700 font-bold bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200 text-[11px]">
                  <span>Currently Out of Stock</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight leading-tight">
              {productName}
            </h1>

            {/* Ratings and Reviews Summary */}
            <div className="flex items-center space-x-3 text-xs pt-1">
              <div className="flex items-center text-amber-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(product.averageRating || 5)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
                <span className="ml-1.5 font-extrabold text-[#25233A]">
                  {(product.averageRating || 4.9).toFixed(1)}
                </span>
              </div>
              <span className="text-[#747287]">|</span>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="text-[#6655C8] hover:underline font-semibold"
              >
                {product.reviewCount || reviews.length || 18} Verified Customer Reviews
              </button>
            </div>
          </div>

          {/* Pricing Card */}
          <div className="p-5 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2">
            <div className="flex items-baseline space-x-3">
              <span className="text-3xl font-extrabold text-[#25233A]">
                {formatLKR(finalPrice)}
              </span>
              {hasDiscount && (
                <span className="text-sm font-semibold text-[#747287] line-through">
                  {formatLKR(regularPrice)}
                </span>
              )}
            </div>

            {hasDiscount && (
              <p className="text-xs font-bold text-[#15803D] flex items-center space-x-1">
                <span>You save {formatLKR(savingsAmount)} ({savingsPercent}% discount)</span>
              </p>
            )}

            <p className="text-[11px] text-[#747287]">
              Price in Sri Lankan Rupees (LKR) • Islandwide Courier shipping calculated at checkout
            </p>
          </div>

          {/* Short Description */}
          {product.shortDescription && (
            <p className="text-xs sm:text-sm text-[#747287] leading-relaxed">
              {product.shortDescription}
            </p>
          )}

          {/* Quantity Selector & Purchase Actions */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center space-x-4">
              <span className="text-xs font-bold text-[#25233A]">Quantity:</span>
              <div className="flex items-center border border-[#EAE9F1] rounded-xl bg-white shadow-xs overflow-hidden">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-[#F3F0FF] text-[#747287] hover:text-[#6655C8] transition-colors disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-xs font-bold text-[#25233A] min-w-8 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= maxAvailable}
                  onClick={() => setQuantity((q) => Math.min(maxAvailable, q + 1))}
                  className="p-2.5 hover:bg-[#F3F0FF] text-[#747287] hover:text-[#6655C8] transition-colors disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-[11px] text-[#747287]">
                Max {maxAvailable} per order
              </span>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock || isAdding}
                className={`py-3.5 px-6 rounded-2xl font-bold text-xs transition-all flex items-center justify-center space-x-2 shadow-sm ${
                  !inStock
                    ? 'bg-slate-100 text-[#747287] cursor-not-allowed border border-slate-200'
                    : addedSuccess
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#6655C8] hover:bg-[#5846B7] text-white hover:shadow-md'
                }`}
              >
                {addedSuccess ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock}
                className="py-3.5 px-6 rounded-2xl font-bold text-xs bg-[#25233A] hover:bg-[#1a192a] text-white transition-all flex items-center justify-center space-x-2 shadow-sm disabled:opacity-40"
              >
                <span>Buy It Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Verified Seller Card */}
          <div className="p-4 rounded-2xl bg-white border border-[#EAE9F1] shadow-xs flex items-center justify-between">
            <div className="flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] overflow-hidden flex items-center justify-center text-[#6655C8] shrink-0 font-bold">
                {seller.storeLogo ? (
                  <img src={seller.storeLogo} alt={sellerName} className="w-full h-full object-cover" />
                ) : (
                  <Store className="w-6 h-6 text-[#6655C8]" />
                )}
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-[#25233A]">{sellerName}</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
                </div>
                <p className="text-[11px] text-[#747287]">
                  Verified Kade Ceylon Merchant • Dispatches from Sri Lanka
                </p>
              </div>
            </div>

            {sellerSlug && (
              <Link
                to={`/store/${sellerSlug}`}
                className="px-3 py-1.5 rounded-xl border border-[#DCD6F5] text-[#6655C8] hover:bg-[#F3F0FF] text-xs font-bold transition-colors shrink-0"
              >
                Visit Store
              </Link>
            )}
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-3 gap-3 pt-2 text-center text-[11px] text-[#747287]">
            <div className="p-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
              <Truck className="w-4 h-4 text-[#6655C8] mx-auto" />
              <span className="font-semibold text-[#25233A] block">Fast Courier</span>
              <span>2-4 Business Days</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
              <RefreshCw className="w-4 h-4 text-[#6655C8] mx-auto" />
              <span className="font-semibold text-[#25233A] block">7-Day Returns</span>
              <span>Hub Inspected</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
              <ShieldCheck className="w-4 h-4 text-[#6655C8] mx-auto" />
              <span className="font-semibold text-[#25233A] block">Authentic</span>
              <span>100% Genuine</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Detailed Tabs Section */}
      <section className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs space-y-6">
        {/* Tab Headers */}
        <div className="flex space-x-6 border-b border-[#EAE9F1] overflow-x-auto scrollbar-none pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('description')}
            className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all shrink-0 ${
              activeTab === 'description'
                ? 'border-[#6655C8] text-[#6655C8]'
                : 'border-transparent text-[#747287] hover:text-[#25233A]'
            }`}
          >
            Description & Highlights
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all shrink-0 ${
              activeTab === 'specs'
                ? 'border-[#6655C8] text-[#6655C8]'
                : 'border-transparent text-[#747287] hover:text-[#25233A]'
            }`}
          >
            Specifications & Details
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('delivery')}
            className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all shrink-0 ${
              activeTab === 'delivery'
                ? 'border-[#6655C8] text-[#6655C8]'
                : 'border-transparent text-[#747287] hover:text-[#25233A]'
            }`}
          >
            Shipping & Return Policy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all shrink-0 ${
              activeTab === 'reviews'
                ? 'border-[#6655C8] text-[#6655C8]'
                : 'border-transparent text-[#747287] hover:text-[#25233A]'
            }`}
          >
            Customer Reviews ({reviews.length || 0})
          </button>
        </div>

        {/* Tab 1: Description */}
        {activeTab === 'description' && (
          <div className="space-y-4 text-xs sm:text-sm text-[#747287] leading-relaxed max-w-3xl">
            <p className="whitespace-pre-line text-[#25233A] font-medium">{product.description}</p>

            {product.attributes && product.attributes.length > 0 && (
              <div className="pt-4">
                <h4 className="text-xs font-bold text-[#25233A] uppercase tracking-wider mb-2">
                  Key Attributes
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {product.attributes.map((attr, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1]">
                      <span className="text-[10px] text-[#747287] uppercase block">{attr.name}</span>
                      <span className="text-xs font-bold text-[#25233A]">{attr.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Specifications Table */}
        {activeTab === 'specs' && (
          <div className="max-w-2xl">
            <table className="w-full text-xs divide-y divide-[#EAE9F1] border border-[#EAE9F1] rounded-2xl overflow-hidden">
              <tbody className="divide-y divide-[#EAE9F1]">
                <tr className="bg-[#F8F8FC]">
                  <td className="px-4 py-3 font-semibold text-[#747287] w-1/3">SKU</td>
                  <td className="px-4 py-3 font-mono font-bold text-[#25233A]">{product.sku}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#747287]">Condition</td>
                  <td className="px-4 py-3 font-bold text-[#25233A] capitalize">{condition}</td>
                </tr>
                {product.brand?.name && (
                  <tr className="bg-[#F8F8FC]">
                    <td className="px-4 py-3 font-semibold text-[#747287]">Brand</td>
                    <td className="px-4 py-3 font-bold text-[#25233A]">{product.brand.name}</td>
                  </tr>
                )}
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#747287]">Department</td>
                  <td className="px-4 py-3 font-bold text-[#25233A]">{product.category?.name || 'General'}</td>
                </tr>
                {product.specifications?.map((spec, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-[#F8F8FC]' : 'bg-white'}>
                    <td className="px-4 py-3 font-semibold text-[#747287]">{spec.key}</td>
                    <td className="px-4 py-3 font-bold text-[#25233A]">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Delivery & Returns */}
        {activeTab === 'delivery' && (
          <div className="space-y-4 text-xs text-[#747287] max-w-3xl leading-relaxed">
            <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2">
              <h4 className="text-xs font-bold text-[#25233A] flex items-center space-x-1.5">
                <Truck className="w-4 h-4 text-[#6655C8]" />
                <span>Islandwide Tracked Courier Delivery</span>
              </h4>
              <p>
                We deliver to all 9 provinces and 25 districts across Sri Lanka (Colombo, Gampaha, Kandy, Galle, Jaffna, etc.). Priority Western Province orders arrive in 1-2 business days; other provinces arrive within 2-4 business days.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2">
              <h4 className="text-xs font-bold text-[#25233A] flex items-center space-x-1.5">
                <RefreshCw className="w-4 h-4 text-[#6655C8]" />
                <span>7-Day Hub-Inspected Return Policy</span>
              </h4>
              <p>
                If an item is damaged, defective, or significantly not as described, request a return within 7 days of delivery. The returned parcel is inspected at our Colombo central facility before a full refund is dispatched back to your original payment method.
              </p>
            </div>
          </div>
        )}

        {/* Tab 4: Reviews */}
        {activeTab === 'reviews' && (
          <div className="space-y-6 max-w-3xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#EAE9F1]">
              <div>
                <h4 className="text-sm font-bold text-[#25233A]">Verified Buyer Feedback</h4>
                <p className="text-xs text-[#747287]">
                  Average rating: {(product.averageRating || 4.9).toFixed(1)} / 5.0
                </p>
              </div>
            </div>

            {reviews.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#747287] bg-[#F8F8FC] rounded-2xl border border-[#EAE9F1]">
                <MessageSquare className="w-6 h-6 text-[#6655C8] mx-auto mb-2" />
                <p className="font-semibold text-[#25233A]">No reviews submitted yet</p>
                <p className="mt-1">Be the first verified buyer to leave feedback after your order arrives!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-full bg-[#F3F0FF] text-[#6655C8] font-bold text-xs flex items-center justify-center">
                          {rev.user?.name?.[0] || 'C'}
                        </div>
                        <span className="text-xs font-bold text-[#25233A]">
                          {rev.user?.name || 'Verified Customer'}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#747287]">
                        {formatDate(rev.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center text-amber-500">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-xs text-[#25233A] leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-end justify-between">
            <div>
              <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#6655C8] uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>You May Also Like</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#25233A] tracking-tight">
                Related Items in this Collection
              </h2>
            </div>
            <Link
              to={`/products?category=${product.category?.slug}`}
              className="text-xs font-bold text-[#6655C8] hover:text-[#5846B7] flex items-center space-x-1"
            >
              <span>Explore More</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProducts.slice(0, 4).map((p) => (
              <ProductCard key={p._id || p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
