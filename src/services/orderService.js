import apiClient from './apiClient.js';

export const orderService = {
  /**
   * Submit multi-vendor checkout order
   */
  async checkout({ shippingAddress, couponCode, items }) {
    const data = await apiClient.post('/orders/checkout', {
      shippingAddress,
      couponCode: couponCode || undefined,
      items
    });
    return data?.order || data;
  },

  /**
   * List customer's own orders
   */
  async listMyOrders(params = {}) {
    const data = await apiClient.get('/orders', { params });
    return data;
  },

  /**
   * Get single order by ID
   */
  async getOrder(id) {
    const data = await apiClient.get(`/orders/${encodeURIComponent(id)}`);
    return data?.order || data;
  },

  /**
   * Request order cancellation
   */
  async cancelOrder(id, reason) {
    const data = await apiClient.post(`/orders/${encodeURIComponent(id)}/cancel`, { reason });
    return data?.order || data;
  }
};

export default orderService;
