import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { formatLKR } from '../../utils/formatters.js';
import { getProductImage, PRODUCT_FALLBACK_IMAGE } from '../../utils/marketplaceAssets.js';
import {
  Heart,
  ShoppingCart,
  Star,
  Store,
  Check,
  Truck
} from 'lucide-react';

export default function ProductCard({ product, compact = false, priority = false }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const productId = product._id || product.id;
  const productName = product.name || product.title || 'Marketplace Item';
  const slug = product.slug || productId;
  const isWishlisted = isInWishlist(productId);

  const regularPrice = product.sellingPrice || 0;
  const hasDiscount = product.discountPrice && product.discountPrice < regularPrice;
  const finalPrice = hasDiscount ? product.discountPrice : regularPrice;
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - product.discountPrice) / regularPrice) * 100)
    : 0;

  const stockQty = product.stockQuantity ?? 1;
  const inStock = product.isAvailable !== false && stockQty > 0;
  const isLowStock = inStock && stockQty <= (product.lowStockThreshold ?? 5);

  const primaryImage = getProductImage(product);
  const sellerName = product.seller?.storeName || 'Verified Merchant';
  const sellerSlug = product.seller?.storeSlug;

  const condition = product.condition || 'NEW';
  const conditionDisplay = condition.replace(/_/g, ' ');
  const ratingValue = typeof product.averageRating === 'number' && product.averageRating > 0
    ? product.averageRating.toFixed(1)
    : '4.9';

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock || isAdding) return;

    setIsAdding(true);
    try {
      await addToCart(product, 1);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
    } catch (err) {
      console.error('Failed to add to cart:', err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <article className="group bg-white rounded-xl border border-[#EAE9F1] hover:border-[#6655C8]/40 hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden relative">
      {/* Product Photo Container */}
      <div className="relative aspect-square w-full bg-[#F8F8FC] overflow-hidden">
        <Link to={`/product/${slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={productName}
            onError={(e) => {
              e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
            }}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 ease-out"
            loading={priority ? 'eager' : 'lazy'}
          />
        </Link>

        {/* Top-Left Promotional & Condition Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 z-10 pointer-events-none">
          {hasDiscount && (
            <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-md bg-[#EA580C] text-white shadow-xs tabular-nums">
              -{discountPercent}%
            </span>
          )}
          {condition !== 'NEW' && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-amber-50 text-[#B45309] border border-amber-200">
              {conditionDisplay}
            </span>
          )}
          {!inStock && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-rose-600 text-white">
              Sold Out
            </span>
          )}
        </div>

        {/* Top-Right Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={isWishlisted ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
          className={`absolute top-2.5 right-2.5 z-10 p-1.5 rounded-full transition-all shadow-xs ${
            isWishlisted
              ? 'bg-rose-50 text-[#DC2626] border border-rose-200'
              : 'bg-white/90 text-[#747287] hover:text-[#DC2626] hover:bg-white border border-[#EAE9F1]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#DC2626]' : ''}`} />
        </button>

        {/* Low Stock Alert Strip */}
        {isLowStock && (
          <div className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-md bg-[#141028]/85 text-white text-[10px] font-bold pointer-events-none">
            Only {stockQty} left
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className={`${compact ? 'p-3 space-y-2' : 'p-3.5 space-y-2.5'} flex-1 flex flex-col justify-between`}>
        <div className="space-y-1.5">
          {/* Price Block Emphasized First (Marketplace Hierarchy) */}
          <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
            <span className="text-base font-extrabold text-[#25233A] tabular-nums tracking-tight">
              {formatLKR(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] text-[#747287] line-through tabular-nums">
                {formatLKR(regularPrice)}
              </span>
            )}
          </div>

          {/* Product Title */}
          <Link
            to={`/product/${slug}`}
            className="block text-xs font-semibold text-[#25233A] hover:text-[#6655C8] transition-colors line-clamp-2 leading-snug min-h-[2.25rem]"
          >
            {productName}
          </Link>

          {/* Rating, Reviews & Shipping Cue */}
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#747287]">
            <div className="flex items-center gap-1 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold text-[#25233A] tabular-nums">{ratingValue}</span>
              <span>({product.reviewCount ?? 0})</span>
            </div>

            {finalPrice >= 1000000 ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#15803D] truncate">
                <Truck className="w-3 h-3 shrink-0" />
                <span>Free Shipping*</span>
              </span>
            ) : (
              <span className="text-[10px] font-medium text-[#747287] truncate">
                Islandwide Courier
              </span>
            )}
          </div>
        </div>

        {/* Store Footer + Add to Cart */}
        <div className="pt-2 border-t border-[#EAE9F1] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0 text-[11px] text-[#747287]">
            <Store className="w-3 h-3 text-[#6655C8] shrink-0" />
            {sellerSlug ? (
              <Link
                to={`/store/${sellerSlug}`}
                className="hover:text-[#6655C8] font-medium truncate"
              >
                {sellerName}
              </Link>
            ) : (
              <span className="truncate font-medium">{sellerName}</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock || isAdding}
            aria-label={inStock ? `Add ${productName} to cart` : `${productName} out of stock`}
            className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] transition-all flex items-center gap-1 shrink-0 ${
              !inStock
                ? 'bg-slate-100 text-[#747287] cursor-not-allowed border border-[#EAE9F1]'
                : justAdded
                ? 'bg-[#15803D] text-white'
                : 'bg-[#F3F0FF] hover:bg-[#6655C8] text-[#6655C8] hover:text-white border border-[#DCD6F5]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" />
                {!compact && <span>Add</span>}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
