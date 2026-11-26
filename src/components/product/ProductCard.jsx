import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { formatLKR } from '../../utils/formatters.js';
import {
  Heart,
  ShoppingCart,
  Star,
  Store,
  Check,
  Eye
} from 'lucide-react';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const productId = product._id || product.id;
  const productName = product.name || product.title || 'Marketplace Item';
  const slug = product.slug || productId;
  const isWishlisted = isInWishlist(productId);

  // Determine pricing
  const regularPrice = product.sellingPrice || 0;
  const hasDiscount = product.discountPrice && product.discountPrice < regularPrice;
  const finalPrice = hasDiscount ? product.discountPrice : regularPrice;
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - product.discountPrice) / regularPrice) * 100)
    : 0;

  // Stock status
  const inStock = product.isAvailable !== false && (product.stockQuantity ?? 1) > 0;

  // Primary image
  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    product.images?.[0] ||
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500';

  // Seller info
  const sellerName = product.seller?.storeName || 'Verified Merchant';
  const sellerSlug = product.seller?.storeSlug;

  // Condition styling
  const condition = product.condition || 'NEW';
  const conditionDisplay = condition.replace('_', ' ');

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock || isAdding) return;

    setIsAdding(true);
    try {
      await addToCart(product, 1);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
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
    <div className="group bg-white rounded-2xl border border-[#EAE9F1] hover:border-[#DCD6F5] hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Thumbnail Container */}
      <div className="relative aspect-square w-full bg-[#F8F8FC] overflow-hidden">
        <Link to={`/product/${slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={productName}
            onError={(e) => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500';
            }}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        </Link>

        {/* Badges on Top Left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          {hasDiscount && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-lg bg-[#6655C8] text-white shadow-xs">
              {discountPercent}% OFF
            </span>
          )}
          {condition !== 'NEW' && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-lg bg-amber-50 text-[#B45309] border border-amber-200 shadow-xs">
              {conditionDisplay}
            </span>
          )}
          {!inStock && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-lg bg-rose-50 text-[#DC2626] border border-rose-200 shadow-xs">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Button on Top Right */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 z-10 p-2 rounded-xl backdrop-blur-md transition-all ${
            isWishlisted
              ? 'bg-rose-50 text-[#DC2626] border border-rose-200'
              : 'bg-white/85 text-[#747287] hover:text-[#DC2626] hover:bg-white border border-[#EAE9F1]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#DC2626]' : ''}`} />
        </button>

        {/* Quick View Hover Action */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none sm:pointer-events-auto flex items-center justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              navigate(`/product/${slug}`);
            }}
            className="w-full py-2 bg-white/95 backdrop-blur-md text-[#25233A] hover:text-[#6655C8] text-xs font-semibold rounded-xl border border-[#EAE9F1] shadow-md flex items-center justify-center space-x-1.5 transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Seller / Brand Info */}
          <div className="flex items-center justify-between text-[11px] text-[#747287] mb-1">
            <div className="flex items-center space-x-1 truncate">
              <Store className="w-3 h-3 text-[#6655C8] shrink-0" />
              {sellerSlug ? (
                <Link
                  to={`/store/${sellerSlug}`}
                  className="hover:text-[#6655C8] transition-colors truncate"
                  onClick={(e) => e.stopPropagation()}
                >
                  {sellerName}
                </Link>
              ) : (
                <span className="truncate">{sellerName}</span>
              )}
            </div>
            {product.category?.name && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#F3F0FF] text-[#6655C8] font-medium shrink-0">
                {product.category.name}
              </span>
            )}
          </div>

          {/* Product Title */}
          <Link
            to={`/product/${slug}`}
            className="text-xs font-semibold text-[#25233A] hover:text-[#6655C8] transition-colors line-clamp-2 leading-snug group-hover:underline"
          >
            {productName}
          </Link>
        </div>

        {/* Rating and Reviews */}
        <div className="flex items-center space-x-1 text-xs">
          <div className="flex items-center text-amber-500">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="ml-1 font-bold text-[#25233A] text-xs">
              {(product.averageRating || 4.9).toFixed(1)}
            </span>
          </div>
          <span className="text-[11px] text-[#747287]">
            ({product.reviewCount ?? 0})
          </span>
        </div>

        {/* Price & Add to Cart button */}
        <div className="pt-2 border-t border-[#EAE9F1] flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-[#25233A] leading-tight">
              {formatLKR(finalPrice)}
            </div>
            {hasDiscount && (
              <div className="text-[11px] text-[#747287] line-through leading-tight">
                {formatLKR(regularPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock || isAdding}
            aria-label={inStock ? 'Add to cart' : 'Out of stock'}
            className={`p-2.5 rounded-xl font-semibold text-xs transition-all flex items-center justify-center shadow-xs ${
              !inStock
                ? 'bg-slate-100 text-[#747287] cursor-not-allowed border border-slate-200'
                : justAdded
                ? 'bg-[#15803D] text-white'
                : 'bg-[#6655C8] hover:bg-[#5846B7] text-white hover:shadow-md'
            }`}
          >
            {justAdded ? (
              <Check className="w-4 h-4" />
            ) : (
              <ShoppingCart className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
