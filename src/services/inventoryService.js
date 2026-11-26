import apiClient from './apiClient.js';

export const inventoryService = {
  /**
   * Adjust product inventory stock with mandatory audit reason
   * @param {Object} payload { productId, quantityChange, reason }
   */
  async adjustStock({ productId, quantityChange, reason }) {
    const data = await apiClient.post('/inventory/adjust', {
      productId,
      quantityChange: Number(quantityChange),
      reason
    });
    return data;
  },

  /**
   * List inventory movement audit logs
   * @param {Object} params { productId, page, limit }
   */
  async listMovements(params = {}) {
    const data = await apiClient.get('/inventory/movements', { params });
    return data;
  },

  /**
   * Get products with low stock warnings
   */
  async getLowStock() {
    const data = await apiClient.get('/inventory/low-stock');
    return data?.products || data;
  }
};

export default inventoryService;
