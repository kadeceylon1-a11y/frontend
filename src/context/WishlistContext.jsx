import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

const WishlistContext = createContext(null);
const WISHLIST_STORAGE_KEY = 'kc_wishlist';

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // storage unavailable
    }
  }, [wishlist]);

  const isInWishlist = useCallback(
    (productId) => {
      if (!productId) return false;
      return wishlist.some((item) => (item._id || item.id || item) === productId);
    },
    [wishlist]
  );

  const addToWishlist = useCallback((product) => {
    if (!product) return;
    const id = product._id || product.id;
    setWishlist((prev) => {
      if (prev.some((item) => (item._id || item.id) === id)) {
        return prev;
      }
      return [...prev, product];
    });
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setWishlist((prev) => prev.filter((item) => (item._id || item.id) !== productId));
  }, []);

  const toggleWishlist = useCallback(
    (product) => {
      if (!product) return false;
      const id = product._id || product.id;
      if (isInWishlist(id)) {
        removeFromWishlist(id);
        return false;
      } else {
        addToWishlist(product);
        return true;
      }
    },
    [isInWishlist, removeFromWishlist, addToWishlist]
  );

  const clearWishlist = useCallback(() => {
    setWishlist([]);
  }, []);

  const value = useMemo(
    () => ({
      wishlist,
      wishlistCount: wishlist.length,
      isInWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      clearWishlist
    }),
    [wishlist, isInWishlist, addToWishlist, removeFromWishlist, toggleWishlist, clearWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}

export default WishlistContext;
