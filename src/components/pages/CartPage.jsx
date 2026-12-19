import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import { formatLKR } from '../../utils/formatters.js';
import { getProductImage, PRODUCT_FALLBACK_IMAGE } from '../../utils/marketplaceAssets.js';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Store,
  Tag,
  ShieldCheck,
  Truck,
  X,
  Check,
  Heart,
  Loader2,
  MapPin
} from 'lucide-react';

const PROMO_SUGGESTIONS = [
  { code: 'KADE10', label: '10% Marketplace Offer' },
  { code: 'CEYLONWELCOME', label: 'Welcome Voucher' }
];

export default function CartPage() {
  useDocumentTitle('Shopping Bag • Kade Ceylon', 'Review your items and apply vouchers before checkout.');
  const navigate = useNavigate();
  const { destination, activeShippingRule } = useMarketplace();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const {
    items,
    itemCount,
    cartTotal,
    discountAmount,
    finalTotal,
    sellerGroups,
    appliedCoupon,
    couponError,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const freeThreshold = activeShippingRule?.freeShippingThreshold ?? 1000000;
  const remainingForFree = Math.max(0, freeThreshold - finalTotal);
  const progressPct = Math.min(100, Math.round((finalTotal / freeThreshold) * 100));
  const estimatedShippingFee = remainingForFree === 0 ? 0 : activeShippingRule?.baseRate ?? 35000;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim() || isApplyingCoupon) return;
    setIsApplyingCoupon(true);
    try {
      await applyCoupon(couponInput.trim());
    } catch {
      // couponError state in CartContext renders feedback cleanly
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleQuickApplyPromo = async (code) => {
    if (isApplyingCoupon) return;
    setCouponInput(code);
    setIsApplyingCoupon(true);
    try {
      await applyCoupon(code);
    } catch {
      // couponError state in CartContext renders feedback cleanly
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleMoveToWishlist = async (product, productId) => {
    if (!isInWishlist(productId)) {
      toggleWishlist(product);
    }
    await removeFromCart(productId);
  };

  if (items.length === 0) {
    return (
      <div className="py-10 sm:py-14">
        <div className="w-full">
          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#EAE9F1] p-10 text-center shadow-xs space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold text-[#25233A]">Your Shopping Bag Is Empty</h1>
              <p className="text-sm text-[#747287] leading-relaxed">
                Discover curated luxury fragrances, watches, collectibles, footwear, and artisan Ceylon lifestyle items.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/products"
                className="px-6 py-3 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold transition-colors"
              >
                Explore Full Marketplace
              </Link>
              <Link
                to="/account/wishlist"
                className="px-6 py-3 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] text-xs font-extrabold text-[#25233A] transition-colors"
              >
                View Saved Wishlist
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4 pb-10">
      <div className="w-full space-y-6">
        {/* Top Title + Free Shipping Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6655C8]">
              Multi-Merchant Shopping Bag
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight mt-0.5">
              Review Your Bag ({itemCount} {itemCount === 1 ? 'Item' : 'Items'})
            </h1>
          </div>

          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-bold text-[#747287] hover:text-[#DC2626] transition-colors self-start md:self-auto"
          >
            Clear Entire Bag
          </button>
        </div>

        {/* Islandwide Free Shipping Meter */}
        <div className="bg-white rounded-2xl border border-[#EAE9F1] p-4 sm:p-5 shadow-xs space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#25233A]">
              <MapPin className="w-4 h-4 text-[#6655C8]" />
              <span>
                Shipping to <span className="text-[#6655C8]">{destination.district}, {destination.province}</span>
              </span>
            </div>
            {remainingForFree === 0 ? (
              <span className="inline-flex items-center gap-1.5 font-extrabold text-[#15803D]">
                <Check className="w-4 h-4" />
                Eligible for Free Tracked Islandwide Delivery
              </span>
            ) : (
              <span className="text-[#747287] font-semibold">
                Add <strong className="text-[#25233A]">{formatLKR(remainingForFree)}</strong> more to waive the courier charge
              </span>
            )}
          </div>
          <div className="h-2 rounded-full bg-[#F8F8FC] border border-[#EAE9F1] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                remainingForFree === 0 ? 'bg-[#15803D]' : 'bg-[#6655C8]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* 12-Col Bag Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Cols: Multi-Seller Parcels */}
          <div className="lg:col-span-8 space-y-5">
            {sellerGroups.map((group) => (
              <section
                key={group.sellerId}
                className="bg-white rounded-2xl border border-[#EAE9F1] shadow-xs overflow-hidden"
              >
                {/* Parcel Store Header */}
                <div className="px-5 py-3.5 bg-[#F8F8FC] border-b border-[#EAE9F1] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                      <Store className="w-4 h-4" />
                    </div>
                    <div>
                      {group.storeSlug ? (
                        <Link
                          to={`/store/${group.storeSlug}`}
                          className="text-xs sm:text-sm font-extrabold text-[#25233A] hover:text-[#6655C8] transition-colors"
                        >
                          {group.sellerName}
                        </Link>
                      ) : (
                        <span className="text-xs sm:text-sm font-extrabold text-[#25233A]">
                          {group.sellerName}
                        </span>
                      )}
                      <span className="block text-[10px] text-[#747287]">
                        Direct Merchant Dispatch • Tracked Parcel
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-extrabold text-[#25233A] tabular-nums">
                    Store Subtotal: {formatLKR(group.subtotal)}
                  </span>
                </div>

                {/* Parcel Line Items */}
                <div className="divide-y divide-[#EAE9F1] px-5">
                  {group.items.map((item, idx) => {
                    const product = item.product || {};
                    const productId = product._id || product.id || item.productId;
                    const productSlug = product.slug || productId;
                    const regularPrice = product.sellingPrice || item.priceSnapshot || 0;
                    const unitPrice =
                      item.discountPriceSnapshot !== null && item.discountPriceSnapshot !== undefined
                        ? item.discountPriceSnapshot
                        : item.priceSnapshot || product.discountPrice || regularPrice;
                    const hasSavings = regularPrice > unitPrice;
                    const imageUrl = getProductImage(product);

                    return (
                      <div
                        key={productId || idx}
                        className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <Link
                            to={`/product/${productSlug}`}
                            className="w-22 h-22 sm:w-24 sm:h-24 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] overflow-hidden shrink-0"
                          >
                            <img
                              src={imageUrl}
                              alt={product.name || 'Product photo'}
                              onError={(e) => {
                                e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                              }}
                              className="w-full h-full object-cover"
                            />
                          </Link>

                          <div className="min-w-0 space-y-1.5">
                            <Link
                              to={`/product/${productSlug}`}
                              className="block text-sm font-bold text-[#25233A] hover:text-[#6655C8] line-clamp-2 leading-snug"
                            >
                              {product.name || 'Marketplace Product'}
                            </Link>

                            <div className="flex items-baseline flex-wrap gap-2">
                              <span className="text-sm font-extrabold text-[#25233A] tabular-nums">
                                {formatLKR(unitPrice)}
                              </span>
                              {hasSavings && (
                                <span className="text-xs text-[#747287] line-through tabular-nums">
                                  {formatLKR(regularPrice)}
                                </span>
                              )}
                              <span className="text-[11px] text-[#747287]">/ unit</span>
                            </div>

                            <div className="flex items-center flex-wrap gap-3 pt-1 text-[11px]">
                              <button
                                type="button"
                                onClick={() => handleMoveToWishlist(product, productId)}
                                className="inline-flex items-center gap-1 font-bold text-[#6655C8] hover:underline"
                              >
                                <Heart className="w-3.5 h-3.5" />
                                Move to Wishlist
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromCart(productId)}
                                className="inline-flex items-center gap-1 font-bold text-[#747287] hover:text-[#DC2626]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <div className="inline-flex items-center rounded-xl border border-[#EAE9F1] bg-[#F8F8FC] p-0.5">
                            <button
                              type="button"
                              onClick={() => updateCartItemQuantity(productId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="p-2 text-[#747287] hover:text-[#6655C8] rounded-lg hover:bg-white transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-9 text-center text-xs font-extrabold text-[#25233A] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartItemQuantity(productId, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="p-2 text-[#747287] hover:text-[#6655C8] rounded-lg hover:bg-white transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-base font-extrabold text-[#25233A] tabular-nums">
                            {formatLKR(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* Right 4 Cols: Sticky Order Summary & Promo Box */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
            <div className="bg-white rounded-2xl border border-[#EAE9F1] shadow-xs p-5 sm:p-6 space-y-5">
              <h2 className="text-base font-extrabold text-[#25233A]">Order Summary</h2>

              {/* Coupon Section */}
              <div className="space-y-3 pb-4 border-b border-[#EAE9F1]">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                    <div className="flex items-center gap-2 font-bold text-[#15803D]">
                      <Tag className="w-3.5 h-3.5" />
                      <span>Code Applied: {appliedCoupon.code}</span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      aria-label="Remove coupon"
                      className="p-1 text-[#15803D] hover:text-[#DC2626]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter voucher code"
                        aria-label="Promo voucher code"
                        className="flex-1 px-3 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-xs font-semibold text-[#25233A] focus:outline-none focus:border-[#6655C8]"
                      />
                      <button
                        type="submit"
                        disabled={isApplyingCoupon}
                        className="px-4 py-2 rounded-xl bg-[#141028] hover:bg-[#25233A] text-white text-xs font-extrabold flex items-center gap-1"
                      >
                        {isApplyingCoupon && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        Apply
                      </button>
                    </form>

                    {/* Quick Promo Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {PROMO_SUGGESTIONS.map((promo) => (
                        <button
                          key={promo.code}
                          type="button"
                          onClick={() => handleQuickApplyPromo(promo.code)}
                          className="px-2.5 py-1 rounded-lg bg-[#F3F0FF] hover:bg-[#6655C8] border border-[#DCD6F5] text-[10px] font-extrabold text-[#6655C8] hover:text-white transition-colors"
                        >
                          {promo.code} • {promo.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {couponError && (
                  <p className="text-[11px] font-semibold text-[#DC2626]">{couponError}</p>
                )}
              </div>

              {/* Totals Breakdown */}
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-[#747287]">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-[#25233A] tabular-nums">
                    {formatLKR(cartTotal)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Voucher Savings</span>
                    <span className="font-bold tabular-nums">-{formatLKR(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-[#747287]">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#6655C8]" />
                    Est. Courier ({destination.district})
                  </span>
                  <span className="font-bold text-[#25233A] tabular-nums">
                    {estimatedShippingFee === 0 ? 'FREE' : formatLKR(estimatedShippingFee)}
                  </span>
                </div>

                <div className="pt-3 border-t border-[#EAE9F1] flex items-baseline justify-between">
                  <span className="text-sm font-extrabold text-[#25233A]">Estimated Total</span>
                  <span className="text-xl font-extrabold text-[#6655C8] tabular-nums">
                    {formatLKR(finalTotal + estimatedShippingFee)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-[#747287] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                Islandwide tracked delivery &amp; escrow buyer safety
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
