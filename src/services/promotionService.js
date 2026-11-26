import apiClient from './apiClient.js';

export const promotionService = {
  /**
   * Validate a coupon code against current cart total server-side
   */
  async validateCoupon({ code, cartTotal }) {
    const data = await apiClient.post('/promotions/validate', {
      code,
      cartTotal
    });
    return data;
  }
};

export default promotionService;
