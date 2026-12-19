import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import { formatLKR } from '../../utils/formatters.js';
import { getProductImage, PRODUCT_FALLBACK_IMAGE } from '../../utils/marketplaceAssets.js';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Store,
  Truck,
  Check
} from 'lucide-react';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { destination, activeShippingRule } = useMarketplace();
  const {
    items,
    itemCount,
    cartTotal,
    discountAmount,
    finalTotal,
    appliedCoupon,
    isCartOpen,
    closeCart,
    updateCartItemQuantity,
    removeFromCart
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') closeCart();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const freeThreshold = activeShippingRule?.freeShippingThreshold ?? 1000000;
  const remainingForFree = Math.max(0, freeThreshold - cartTotal);
  const freeProgressPct = Math.min(100, Math.round((cartTotal / freeThreshold) * 100));

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  const handleViewFullCart = () => {
    closeCart();
    navigate('/cart');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141028]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag Drawer"
      onClick={closeCart}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-[#EAE9F1] animate-slide-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Obsidian-Accent Drawer Header */}
        <div className="px-5 py-4 bg-[#141028] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#DCD6F5]">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold tracking-tight">Shopping Bag</h2>
              <p className="text-[11px] text-[#DCD6F5]">
                {itemCount} {itemCount === 1 ? 'item' : 'items'} • {destination.district}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="p-2 rounded-xl text-white/75 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Strip */}
        {items.length > 0 && (
          <div className="px-5 py-3 bg-[#F3F0FF]/70 border-b border-[#DCD6F5] space-y-1.5 shrink-0">
            <div className="flex items-center justify-between text-[11px] font-bold">
              {remainingForFree === 0 ? (
                <span className="text-[#15803D] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  Unlocked: Free delivery to {destination.district}
                </span>
              ) : (
                <span className="text-[#25233A] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#6655C8]" />
                  Add <span className="text-[#6655C8]">{formatLKR(remainingForFree)}</span> for free shipping
                </span>
              )}
              <span className="text-[#747287] tabular-nums">{freeProgressPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white border border-[#DCD6F5] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  remainingForFree === 0 ? 'bg-[#15803D]' : 'bg-[#6655C8]'
                }`}
                style={{ width: `${freeProgressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-[#25233A]">Your bag is empty</h3>
                <p className="text-xs text-[#747287] max-w-xs mx-auto leading-relaxed">
                  Explore authentic perfumes, horology, fashion, and collectibles across Sri Lanka.
                </p>
              </div>
              <Link
                to="/products"
                onClick={closeCart}
                className="px-5 py-2.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold transition-colors"
              >
                Browse Marketplace
              </Link>
            </div>
          ) : (
            items.map((item, idx) => {
              const product = item.product || {};
              const productId = product._id || product.id || item.productId;
              const productSlug = product.slug || productId;
              const unitPrice =
                item.discountPriceSnapshot !== null && item.discountPriceSnapshot !== undefined
                  ? item.discountPriceSnapshot
                  : item.priceSnapshot || product.discountPrice || product.sellingPrice || 0;
              const sellerName =
                item.seller?.storeName || product.seller?.storeName || 'Verified Merchant';
              const imageUrl = getProductImage(product);

              return (
                <div
                  key={productId || idx}
                  className="flex gap-3 p-3 rounded-2xl bg-white border border-[#EAE9F1] hover:border-[#DCD6F5] transition-colors"
                >
                  <Link
                    to={`/product/${productSlug}`}
                    onClick={closeCart}
                    className="w-20 h-20 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] overflow-hidden shrink-0"
                  >
                    <img
                      src={imageUrl}
                      alt={product.name || 'Bag item'}
                      onError={(e) => {
                        e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${productSlug}`}
                          onClick={closeCart}
                          className="text-xs font-bold text-[#25233A] hover:text-[#6655C8] line-clamp-2 leading-snug"
                        >
                          {product.name || 'Marketplace Item'}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(productId)}
                          aria-label={`Remove ${product.name || 'item'} from bag`}
                          className="p-1 rounded-lg text-[#747287] hover:text-[#DC2626] hover:bg-rose-50 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[10px] font-semibold text-[#747287] flex items-center gap-1 mt-1 truncate">
                        <Store className="w-3 h-3 text-[#6655C8] shrink-0" />
                        <span className="truncate">{sellerName}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2">
                      <span className="text-sm font-extrabold text-[#25233A] tabular-nums">
                        {formatLKR(unitPrice * item.quantity)}
                      </span>

                      <div className="inline-flex items-center rounded-lg border border-[#EAE9F1] bg-[#F8F8FC]">
                        <button
                          type="button"
                          onClick={() => updateCartItemQuantity(productId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#747287] hover:text-[#6655C8]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-extrabold text-[#25233A] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartItemQuantity(productId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#747287] hover:text-[#6655C8]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="p-5 bg-[#F8F8FC] border-t border-[#EAE9F1] space-y-3 shrink-0">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-[#747287]">
                <span>Bag Subtotal</span>
                <span className="font-bold text-[#25233A] tabular-nums">
                  {formatLKR(cartTotal)}
                </span>
              </div>

              {discountAmount > 0 && appliedCoupon && (
                <div className="flex items-center justify-between text-xs text-[#15803D]">
                  <span>Voucher ({appliedCoupon.code})</span>
                  <span className="font-bold tabular-nums">-{formatLKR(discountAmount)}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-extrabold text-[#25233A]">Estimated Total</span>
                <span className="text-lg font-extrabold text-[#6655C8] tabular-nums">
                  {formatLKR(finalTotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={handleCheckout}
                className="w-full py-3 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleViewFullCart}
                className="w-full py-2.5 rounded-xl bg-white hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] text-xs font-extrabold text-[#25233A] transition-colors"
              >
                Review Full Bag &amp; Promo Codes
              </button>
            </div>

            <p className="text-[10px] text-[#747287] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
              Escrow-backed Kade Ceylon Buyer Protection
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
