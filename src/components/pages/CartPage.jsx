import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { formatLKR } from '../../utils/formatters.js';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  ShoppingBag,
  Store,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Truck,
  RefreshCw,
  Tag,
  Check,
  AlertCircle,
  X,
  RotateCcw
} from 'lucide-react';

export default function CartPage() {
  useDocumentTitle('Shopping Bag • Kade Ceylon', 'Review your selected marketplace items and proceed to checkout.');

  const {
    items,
    itemCount,
    cartTotal,
    sellerGroups,
    appliedCoupon,
    couponError,
    discountAmount,
    finalTotal,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon
  } = useCart();

  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [couponSubmitting, setCouponSubmitting] = useState(false);
  const [localCouponErr, setLocalCouponErr] = useState(null);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setLocalCouponErr(null);
    setCouponSubmitting(true);
    try {
      await applyCoupon(couponInput);
      setCouponInput('');
    } catch (err) {
      setLocalCouponErr(err.message || 'Invalid coupon code');
    } finally {
      setCouponSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-12 text-center max-w-lg mx-auto shadow-xs space-y-5 my-8">
        <div className="w-20 h-20 rounded-3xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8] mx-auto">
          <ShoppingBag className="w-10 h-10 text-[#6655C8]" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#25233A]">Your Shopping Bag is Empty</h2>
          <p className="text-xs text-[#747287] max-w-xs mx-auto">
            Explore authentic Sri Lankan perfumes, watches, anime figures, footwear, and artisanal curiosities.
          </p>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 px-6 py-3 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-2xl shadow-sm transition-all"
        >
          <span>Explore Marketplace</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {/* Page Title */}
      <div className="flex items-center justify-between pb-4 border-b border-[#EAE9F1]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight">
            Shopping Bag
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            {itemCount} {itemCount === 1 ? 'item' : 'items'} from {sellerGroups.length}{' '}
            {sellerGroups.length === 1 ? 'merchant' : 'merchants'}
          </p>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-[#747287] hover:text-[#DC2626] flex items-center space-x-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear Bag</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Multi-Vendor Item Groups (7 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {sellerGroups.map((group) => (
            <div
              key={group.sellerId}
              className="bg-white rounded-3xl border border-[#EAE9F1] shadow-xs overflow-hidden"
            >
              {/* Seller Header */}
              <div className="bg-[#F8F8FC] px-6 py-3.5 border-b border-[#EAE9F1] flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                    <Store className="w-4 h-4 text-[#6655C8]" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#25233A]">
                      Shipment from {group.sellerName}
                    </span>
                    <span className="text-[10px] text-[#747287] block">
                      Dispatched independently with tracking
                    </span>
                  </div>
                </div>

                {group.storeSlug && (
                  <Link
                    to={`/store/${group.storeSlug}`}
                    className="text-[11px] font-bold text-[#6655C8] hover:underline"
                  >
                    View Store
                  </Link>
                )}
              </div>

              {/* Items List */}
              <div className="divide-y divide-[#EAE9F1] px-6">
                {group.items.map((item, idx) => {
                  const product = item.product || {};
                  const productId = product._id || product.id || item.productId;
                  const unitPrice =
                    item.discountPriceSnapshot !== null && item.discountPriceSnapshot !== undefined
                      ? item.discountPriceSnapshot
                      : item.priceSnapshot || product.sellingPrice || 0;
                  const originalPrice = product.regularPrice || product.sellingPrice;
                  const hasDiscount = originalPrice && originalPrice > unitPrice;
                  const lineTotal = unitPrice * item.quantity;
                  const imageSrc =
                    product.images?.[0]?.url ||
                    product.images?.[0] ||
                    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300';
                  const slug = product.slug || productId;

                  return (
                    <div
                      key={productId || idx}
                      className="py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      {/* Product Thumbnail & Details */}
                      <div className="flex items-center space-x-4 min-w-0">
                        <Link
                          to={`/product/${slug}`}
                          className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F8F8FC] border border-[#EAE9F1] shrink-0"
                        >
                          <img
                            src={imageSrc}
                            alt={product.name || product.title}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${slug}`}
                            className="text-xs sm:text-sm font-bold text-[#25233A] hover:text-[#6655C8] transition-colors line-clamp-1"
                          >
                            {product.name || product.title}
                          </Link>
                          <div className="flex items-center space-x-2 text-[11px] text-[#747287] mt-1">
                            <span className="font-mono">SKU: {product.sku}</span>
                            <span>•</span>
                            <span className="capitalize">
                              {(product.condition || 'NEW').replace(/_/g, ' ')}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 mt-1 sm:hidden">
                            <span className="text-xs font-bold text-[#25233A]">
                              {formatLKR(unitPrice)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Controls & Price */}
                      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-6">
                        {/* Quantity Counter */}
                        <div className="flex items-center border border-[#EAE9F1] rounded-xl bg-white shadow-xs overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateCartItemQuantity(productId, item.quantity - 1)}
                            className="p-1.5 hover:bg-[#F3F0FF] text-[#747287] hover:text-[#6655C8] transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold text-[#25233A] min-w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartItemQuantity(productId, item.quantity + 1)}
                            className="p-1.5 hover:bg-[#F3F0FF] text-[#747287] hover:text-[#6655C8] transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right min-w-24">
                          <div className="text-sm font-bold text-[#25233A]">
                            {formatLKR(lineTotal)}
                          </div>
                          {hasDiscount && (
                            <div className="text-[10px] text-[#747287] line-through">
                              {formatLKR(originalPrice * item.quantity)}
                            </div>
                          )}
                        </div>

                        {/* Remove item */}
                        <button
                          type="button"
                          onClick={() => removeFromCart(productId)}
                          className="p-1.5 text-[#747287] hover:text-[#DC2626] rounded-lg transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Group Subtotal Footer */}
              <div className="bg-[#F8F8FC]/50 px-6 py-3 border-t border-[#EAE9F1] flex items-center justify-between text-xs">
                <span className="text-[#747287]">Shipment Subtotal</span>
                <span className="font-bold text-[#25233A]">{formatLKR(group.subtotal)}</span>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between pt-2">
            <Link
              to="/products"
              className="text-xs font-bold text-[#6655C8] hover:underline flex items-center space-x-1.5"
            >
              <span>← Continue Shopping</span>
            </Link>
          </div>
        </div>

        {/* Right: Order Summary & Coupon (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-6">
            <h2 className="text-base font-bold text-[#25233A] pb-3 border-b border-[#EAE9F1]">
              Order Summary
            </h2>

            {/* Subtotal, discount & estimated shipping */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-[#747287]">
                <span>Items Subtotal ({itemCount})</span>
                <span className="font-bold text-[#25233A]">{formatLKR(cartTotal)}</span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-[#15803D] font-semibold">
                  <span className="flex items-center space-x-1">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Coupon ({appliedCoupon.code})</span>
                  </span>
                  <span>-{formatLKR(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-[#747287]">
                <span>Delivery Fee</span>
                <span className="font-medium text-[#25233A]">Calculated at Checkout</span>
              </div>

              <div className="pt-3 border-t border-[#EAE9F1] flex justify-between items-baseline">
                <span className="text-sm font-bold text-[#25233A]">Estimated Total</span>
                <span className="text-xl font-extrabold text-[#6655C8]">
                  {formatLKR(finalTotal)}
                </span>
              </div>
            </div>

            {/* Coupon Application Box */}
            <div className="pt-4 border-t border-[#EAE9F1] space-y-2">
              <span className="text-xs font-bold text-[#25233A] block">
                Have a Promo Code?
              </span>

              {appliedCoupon ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="flex items-center space-x-2 text-emerald-800 font-bold">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>{appliedCoupon.code} Applied</span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-[#747287] hover:text-[#DC2626] p-1"
                    title="Remove coupon"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex space-x-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="e.g. KADE10"
                    className="flex-1 px-3 py-2 border border-[#EAE9F1] rounded-xl text-xs font-mono uppercase focus:outline-none focus:border-[#6655C8]"
                  />
                  <button
                    type="submit"
                    disabled={couponSubmitting || !couponInput.trim()}
                    className="px-4 py-2 bg-[#F3F0FF] hover:bg-[#6655C8] text-[#6655C8] hover:text-white border border-[#DCD6F5] text-xs font-bold rounded-xl transition-all disabled:opacity-40"
                  >
                    Apply
                  </button>
                </form>
              )}

              {(localCouponErr || couponError) && (
                <p className="text-[11px] text-[#DC2626] flex items-center space-x-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{localCouponErr || couponError}</span>
                </p>
              )}
            </div>

            {/* Checkout Action */}
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-4 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Buyer Trust Guarantees */}
            <div className="pt-4 border-t border-[#EAE9F1] space-y-2 text-[11px] text-[#747287]">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Verified Multi-Vendor Platform Protection</span>
              </div>
              <div className="flex items-center space-x-2">
                <Truck className="w-3.5 h-3.5 text-[#6655C8]" />
                <span>All 25 Sri Lankan Districts Supported</span>
              </div>
              <div className="flex items-center space-x-2">
                <RefreshCw className="w-3.5 h-3.5 text-[#6655C8]" />
                <span>7-Day Inspected Return Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
