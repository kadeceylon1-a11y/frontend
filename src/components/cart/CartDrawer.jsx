import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { formatLKR } from '../../utils/formatters.js';
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Truck,
  Store
} from 'lucide-react';

export default function CartDrawer() {
  const {
    items,
    itemCount,
    cartTotal,
    isCartOpen,
    closeCart,
    updateCartItemQuantity,
    removeFromCart
  } = useCart();

  const navigate = useNavigate();
  const drawerRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isCartOpen) {
        closeCart();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, closeCart]);

  // Lock body scroll when open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-fade-in"
        onClick={closeCart}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          ref={drawerRef}
          className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-[#EAE9F1] animate-slide-left"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#EAE9F1] bg-[#F8F8FC]">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                <ShoppingBag className="w-5 h-5 text-[#6655C8]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#25233A]">Shopping Bag</h2>
                <p className="text-xs text-[#747287]">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeCart}
              className="p-2 text-[#747287] hover:text-[#25233A] rounded-xl hover:bg-white border border-transparent hover:border-[#EAE9F1] transition-all"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#EAE9F1]">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8] mb-4">
                  <ShoppingBag className="w-8 h-8 text-[#6655C8]" />
                </div>
                <h3 className="text-base font-bold text-[#25233A] mb-1">Your bag is empty</h3>
                <p className="text-xs text-[#747287] max-w-xs mb-6">
                  Discover authentic Ceylon perfumes, luxury timepieces, collectibles, footwear, and island crafts.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    closeCart();
                    navigate('/products');
                  }}
                  className="px-5 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center space-x-2"
                >
                  <span>Explore Marketplace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                {items.map((item, index) => {
                  const product = item.product || {};
                  const productId = product._id || product.id || item.productId;
                  const unitPrice =
                    item.discountPriceSnapshot !== null && item.discountPriceSnapshot !== undefined
                      ? item.discountPriceSnapshot
                      : item.priceSnapshot || product.sellingPrice || 0;
                  const originalPrice = product.regularPrice || product.sellingPrice;
                  const hasDiscount = originalPrice && originalPrice > unitPrice;
                  const imageSrc =
                    product.images?.[0]?.url ||
                    product.images?.[0] ||
                    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300';
                  const sellerName =
                    item.seller?.storeName ||
                    product.seller?.storeName ||
                    'Verified Merchant';
                  const productSlug = product.slug || productId;

                  return (
                    <div
                      key={productId || index}
                      className="flex space-x-3.5 py-3 group hover:bg-[#F8F8FC]/60 p-2 rounded-2xl transition-colors"
                    >
                      {/* Product Thumbnail */}
                      <Link
                        to={`/product/${productSlug}`}
                        onClick={closeCart}
                        className="w-18 h-18 rounded-xl overflow-hidden bg-white border border-[#EAE9F1] shrink-0 block"
                      >
                        <img
                          src={imageSrc}
                          alt={product.title || 'Product'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </Link>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center space-x-1 text-[11px] text-[#747287] mb-0.5 truncate">
                            <Store className="w-3 h-3 text-[#6655C8] shrink-0" />
                            <span className="truncate">{sellerName}</span>
                          </div>
                          <Link
                            to={`/product/${productSlug}`}
                            onClick={closeCart}
                            className="text-xs font-semibold text-[#25233A] hover:text-[#6655C8] transition-colors line-clamp-2 leading-snug"
                          >
                            {product.title || 'Marketplace Item'}
                          </Link>
                        </div>

                        {/* Price & Quantity Controls */}
                        <div className="flex items-center justify-between mt-2 pt-1">
                          <div>
                            <span className="text-xs font-bold text-[#25233A]">
                              {formatLKR(unitPrice)}
                            </span>
                            {hasDiscount && (
                              <span className="ml-1.5 text-[10px] text-[#747287] line-through">
                                {formatLKR(originalPrice)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-2">
                            {/* Quantity controls */}
                            <div className="flex items-center border border-[#EAE9F1] rounded-lg bg-white overflow-hidden shadow-xs">
                              <button
                                type="button"
                                onClick={() => updateCartItemQuantity(productId, item.quantity - 1)}
                                className="p-1 hover:bg-[#F3F0FF] text-[#747287] hover:text-[#6655C8] transition-colors"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2 text-xs font-semibold text-[#25233A] min-w-5 text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartItemQuantity(productId, item.quantity + 1)}
                                className="p-1 hover:bg-[#F3F0FF] text-[#747287] hover:text-[#6655C8] transition-colors"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Remove button */}
                            <button
                              type="button"
                              onClick={() => removeFromCart(productId)}
                              className="p-1 text-[#747287] hover:text-[#DC2626] rounded-lg transition-colors"
                              title="Remove item"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Drawer Footer with Actions */}
          {items.length > 0 && (
            <div className="p-6 border-t border-[#EAE9F1] bg-[#F8F8FC] space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#747287]">
                  <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
                  <span className="font-bold text-[#25233A] text-sm">{formatLKR(cartTotal)}</span>
                </div>
                <p className="text-[11px] text-[#747287] flex items-center space-x-1">
                  <Truck className="w-3 h-3 text-[#6655C8]" />
                  <span>Delivery fee calculated at checkout based on district</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    closeCart();
                    navigate('/cart');
                  }}
                  className="w-full py-2.5 px-3 border border-[#DCD6F5] text-[#6655C8] hover:bg-[#F3F0FF] text-xs font-bold rounded-xl transition-all text-center"
                >
                  View Full Cart
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeCart();
                    navigate('/checkout');
                  }}
                  className="w-full py-2.5 px-3 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center space-x-1.5 text-center"
                >
                  <span>Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-center space-x-4 pt-1 text-[11px] text-[#747287]">
                <span className="flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>100% Genuine Items</span>
                </span>
                <span>•</span>
                <span>Islandwide Courier</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
