import apiClient from './apiClient.js';

export const cartService = {
  /**
   * Get current authenticated user's cart
   */
  async getCart() {
    try {
      const data = await apiClient.get('/cart');
      return data?.cart || data;
    } catch (err) {
      if (err.status === 401) return null;
      throw err;
    }
  },

  /**
   * Add item to cart
   */
  async addItem({ productId, quantity = 1 }) {
    const data = await apiClient.post('/cart/items', { productId, quantity });
    return data?.cart || data;
  },

  /**
   * Update quantity of item in cart
   */
  async updateQuantity({ productId, quantity }) {
    const data = await apiClient.put('/cart/items', { productId, quantity });
    return data?.cart || data;
  },

  /**
   * Remove item from cart
   */
  async removeItem(productId) {
    const data = await apiClient.delete(`/cart/items/${encodeURIComponent(productId)}`);
    return data?.cart || data;
  },

  /**
   * Clear all items in cart
   */
  async clearCart() {
    const data = await apiClient.delete('/cart/clear');
    return data?.cart || data;
  }
};

export default cartService;
