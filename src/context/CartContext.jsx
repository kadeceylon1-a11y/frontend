import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from './AuthContext.jsx';
import cartService from '../services/cartService.js';
import promotionService from '../services/promotionService.js';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'kc_guest_cart';
const APPLIED_COUPON_KEY = 'kc_applied_coupon';

function serializeCartItemsForPromo(cartItems) {
  return (cartItems || []).map((item) => {
    const product = item.product || {};
    const productId = product._id || product.id || item.productId;
    const sellerId = item.seller?._id || item.seller || product.seller?._id || product.seller || null;
    const unitPrice =
      item.discountPriceSnapshot !== null && item.discountPriceSnapshot !== undefined
        ? item.discountPriceSnapshot
        : item.priceSnapshot || product.discountPrice || product.sellingPrice || 0;
    return {
      product: productId,
      seller: sellerId,
      price: unitPrice,
      quantity: item.quantity || 1
    };
  });
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState(() => {
    try {
      const stored = localStorage.getItem(GUEST_CART_KEY);
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const raw = sessionStorage.getItem(APPLIED_COUPON_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [couponError, setCouponError] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(() => Boolean(isAuthenticated));

  // Load cart from backend (if authenticated) or localStorage (if guest)
  const syncCart = useCallback(async () => {
    if (isAuthenticated) {
      setIsLoading(true);
      try {
        // Migrate guest cart items to backend if user recently authenticated
        let guestItems = [];
        try {
          const stored = localStorage.getItem(GUEST_CART_KEY);
          if (stored) guestItems = JSON.parse(stored);
        } catch {
          // ignore
        }

        if (Array.isArray(guestItems) && guestItems.length > 0) {
          for (const item of guestItems) {
            const pId = item.product?._id || item.product?.id || item.productId;
            if (pId) {
              try {
                await cartService.addItem({ productId: pId, quantity: item.quantity || 1 });
              } catch {
                // Ignore individual item merge errors
              }
            }
          }
          try {
            localStorage.removeItem(GUEST_CART_KEY);
          } catch {
            // ignore
          }
        }

        const backendCart = await cartService.getCart();
        if (backendCart && Array.isArray(backendCart.items)) {
          // Normalize backend items format
          const formatted = backendCart.items.map((it) => ({
            product: it.product,
            seller: it.seller || it.product?.seller,
            quantity: it.quantity,
            priceSnapshot: it.priceSnapshot || it.product?.sellingPrice || 0,
            discountPriceSnapshot: it.discountPriceSnapshot ?? it.product?.discountPrice ?? null,
            itemTotal: it.itemTotal || (it.discountPriceSnapshot ?? it.priceSnapshot) * it.quantity
          }));
          setItems(formatted);
        }
      } catch (err) {
        console.warn('Cart sync note:', err.message);
      } finally {
        setIsLoading(false);
      }
    } else {
      try {
        const stored = localStorage.getItem(GUEST_CART_KEY);
        setItems(stored ? JSON.parse(stored) : []);
      } catch {
        setItems([]);
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    syncCart();
  }, [syncCart]);

  // Save guest cart to localStorage when unauthenticated
  useEffect(() => {
    if (!isAuthenticated) {
      try {
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
      } catch {
        // storage unavailable
      }
    }
  }, [items, isAuthenticated]);

  // Calculate totals
  const { cartTotal, itemCount } = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        const unitPrice =
          item.discountPriceSnapshot !== null && item.discountPriceSnapshot !== undefined
            ? item.discountPriceSnapshot
            : item.priceSnapshot || item.product?.sellingPrice || 0;
        const total = unitPrice * item.quantity;
        return {
          cartTotal: acc.cartTotal + total,
          itemCount: acc.itemCount + item.quantity
        };
      },
      { cartTotal: 0, itemCount: 0 }
    );
  }, [items]);

  // Group items by Seller for Multi-Vendor transparency
  const sellerGroups = useMemo(() => {
    const groups = {};
    for (const item of items) {
      const sellerId =
        item.seller?._id ||
        item.seller?.id ||
        item.product?.seller?._id ||
        item.product?.seller ||
        'unknown_seller';

      const sellerName =
        item.seller?.storeName ||
        item.product?.seller?.storeName ||
        'Kade Ceylon Verified Merchant';

      const storeSlug =
        item.seller?.storeSlug ||
        item.product?.seller?.storeSlug ||
        '';

      if (!groups[sellerId]) {
        groups[sellerId] = {
          sellerId,
          sellerName,
          storeSlug,
          items: [],
          subtotal: 0
        };
      }

      const unitPrice =
        item.discountPriceSnapshot !== null && item.discountPriceSnapshot !== undefined
          ? item.discountPriceSnapshot
          : item.priceSnapshot || item.product?.sellingPrice || 0;
      const total = unitPrice * item.quantity;

      groups[sellerId].items.push(item);
      groups[sellerId].subtotal += total;
    }
    return Object.values(groups);
  }, [items]);

  // Add Item to Cart
  const addToCart = useCallback(
    async (product, quantity = 1) => {
      if (!product) return;
      const productId = product._id || product.id;

      if (isAuthenticated) {
        try {
          await cartService.addItem({ productId, quantity });
          await syncCart();
        } catch (err) {
          console.error('Failed to add item to backend cart:', err);
          throw err;
        }
      } else {
        setItems((prev) => {
          const index = prev.findIndex(
            (it) => (it.product?._id || it.product?.id || it.productId) === productId
          );
          if (index > -1) {
            const next = [...prev];
            const currentQty = next[index].quantity;
            next[index] = {
              ...next[index],
              quantity: currentQty + quantity
            };
            return next;
          } else {
            const unitPrice = product.discountPrice ?? product.sellingPrice ?? 0;
            return [
              ...prev,
              {
                product,
                seller: product.seller,
                quantity,
                priceSnapshot: product.sellingPrice,
                discountPriceSnapshot: product.discountPrice,
                itemTotal: unitPrice * quantity
              }
            ];
          }
        });
      }
      setIsCartOpen(true);
    },
    [isAuthenticated, syncCart]
  );

  // Remove item
  const removeFromCart = useCallback(
    async (productId) => {
      if (isAuthenticated) {
        try {
          await cartService.removeItem(productId);
          await syncCart();
        } catch (err) {
          console.error('Failed to remove item on backend:', err);
          throw err;
        }
      } else {
        setItems((prev) =>
          prev.filter(
            (it) => (it.product?._id || it.product?.id || it.productId) !== productId
          )
        );
      }
    },
    [isAuthenticated, syncCart]
  );

  // Update item quantity
  const updateCartItemQuantity = useCallback(
    async (productId, quantity) => {
      if (quantity < 1) {
        return removeFromCart(productId);
      }

      if (isAuthenticated) {
        try {
          await cartService.updateQuantity({ productId, quantity });
          await syncCart();
        } catch (err) {
          console.error('Failed to update cart quantity on backend:', err);
          throw err;
        }
      } else {
        setItems((prev) =>
          prev.map((it) => {
            const id = it.product?._id || it.product?.id || it.productId;
            if (id === productId) {
              const unitPrice =
                it.discountPriceSnapshot !== null && it.discountPriceSnapshot !== undefined
                  ? it.discountPriceSnapshot
                  : it.priceSnapshot || it.product?.sellingPrice || 0;
              return {
                ...it,
                quantity,
                itemTotal: unitPrice * quantity
              };
            }
            return it;
          })
        );
      }
    },
    [isAuthenticated, syncCart, removeFromCart]
  );

  // Clear cart
  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        await cartService.clearCart();
      } catch (err) {
        console.error('Failed to clear cart on backend:', err);
      }
    }
    setItems([]);
    setAppliedCoupon(null);
    setCouponError(null);
    try {
      localStorage.removeItem(GUEST_CART_KEY);
      sessionStorage.removeItem(APPLIED_COUPON_KEY);
    } catch {
      // storage unavailable
    }
  }, [isAuthenticated]);

  // Apply Coupon (Validated server-side for both guests & authenticated customers)
  const applyCoupon = useCallback(
    async (code) => {
      if (!code || !code.trim()) return;
      const normalizedCode = code.trim().toUpperCase();
      setCouponError(null);

      try {
        const result = await promotionService.validateCoupon({
          code: normalizedCode,
          cartTotal,
          items: serializeCartItemsForPromo(items)
        });

        if (
          result &&
          (result.isValid ||
            result.coupon ||
            result.code ||
            typeof result.discountAmount === 'number')
        ) {
          const nextCoupon = {
            code: result.code || result.coupon?.code || normalizedCode,
            discountType: result.discountType || result.coupon?.discountType,
            discountValue: result.discountValue ?? result.coupon?.discountValue,
            discountAmount: result.discountAmount || 0,
            coupon: result.coupon || null,
            validatedCartTotal: cartTotal
          };
          setAppliedCoupon(nextCoupon);
          try {
            sessionStorage.setItem(APPLIED_COUPON_KEY, JSON.stringify(nextCoupon));
          } catch {
            // storage unavailable
          }
          return result;
        } else {
          const msg = result?.message || 'Invalid or expired coupon code';
          setCouponError(msg);
          throw new Error(msg);
        }
      } catch (err) {
        const msg =
          err.message || 'Coupon code is invalid or does not meet minimum order requirements';
        setCouponError(msg);
        throw new Error(msg, { cause: err });
      }
    },
    [cartTotal, items]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponError(null);
    try {
      sessionStorage.removeItem(APPLIED_COUPON_KEY);
    } catch {
      // storage unavailable
    }
  }, []);

  // Re-validate active coupon automatically only when bag contents or totals change
  const appliedCouponCode = appliedCoupon?.code || null;
  const validatedCartTotal = appliedCoupon?.validatedCartTotal ?? null;
  useEffect(() => {
    let active = true;

    async function revalidateActiveCoupon() {
      await Promise.resolve();
      if (!active || !appliedCouponCode || isLoading) return;

      if (items.length === 0 || cartTotal <= 0) {
        setAppliedCoupon(null);
        setCouponError(null);
        try {
          sessionStorage.removeItem(APPLIED_COUPON_KEY);
        } catch {
          // ignore
        }
        return;
      }

      if (validatedCartTotal === cartTotal) {
        return;
      }

      try {
        const result = await promotionService.validateCoupon({
          code: appliedCouponCode,
          cartTotal,
          items: serializeCartItemsForPromo(items)
        });
        if (!active) return;

        const nextAmount = result?.discountAmount || 0;
        setAppliedCoupon((prev) => {
          if (!prev || prev.code !== appliedCouponCode) return prev;
          if (prev.discountAmount === nextAmount && prev.validatedCartTotal === cartTotal) {
            return prev;
          }
          const updated = { ...prev, discountAmount: nextAmount, validatedCartTotal: cartTotal };
          try {
            sessionStorage.setItem(APPLIED_COUPON_KEY, JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
        setCouponError(null);
      } catch (err) {
        if (!active) return;
        setAppliedCoupon(null);
        setCouponError(err?.message || 'Promo code is no longer valid for current bag total.');
        try {
          sessionStorage.removeItem(APPLIED_COUPON_KEY);
        } catch {
          // ignore
        }
      }
    }

    revalidateActiveCoupon();
    return () => {
      active = false;
    };
  }, [appliedCouponCode, validatedCartTotal, cartTotal, items, isLoading]);

  const discountAmount = appliedCoupon?.discountAmount || 0;
  const finalTotal = Math.max(0, cartTotal - discountAmount);

  const value = useMemo(
    () => ({
      items,
      itemCount,
      cartTotal,
      discountAmount,
      finalTotal,
      sellerGroups,
      appliedCoupon,
      couponError,
      isCartOpen,
      isLoading,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      toggleCart: () => setIsCartOpen((prev) => !prev),
      addToCart,
      updateCartItemQuantity,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
      syncCart
    }),
    [
      items,
      itemCount,
      cartTotal,
      discountAmount,
      finalTotal,
      sellerGroups,
      appliedCoupon,
      couponError,
      isCartOpen,
      isLoading,
      addToCart,
      updateCartItemQuantity,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
      syncCart
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export default CartContext;
