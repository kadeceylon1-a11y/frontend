import apiClient from './apiClient.js';

export const shippingService = {
  /**
   * Calculate shipping fee based on province, district, weight, and order subtotal
   */
  async calculateFee({ province, district, totalWeightGrams = 500, orderSubtotal = 0 }) {
    const data = await apiClient.post('/shipping/calculate-fee', {
      province,
      district,
      totalWeightGrams,
      orderSubtotal
    });
    return data;
  },

  /**
   * List active shipping rules / rates
   */
  async getRates() {
    const data = await apiClient.get('/shipping/rates');
    return data?.rules || data;
  },

  /**
   * Track shipment by courier tracking number
   */
  async track(trackingNumber) {
    const data = await apiClient.get(`/shipping/track/${encodeURIComponent(trackingNumber)}`);
    return data;
  }
};

export default shippingService;
