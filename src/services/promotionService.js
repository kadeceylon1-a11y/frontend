import apiClient from './apiClient.js';

export const promotionService = {
  /**
   * Validate a coupon code against current cart total and items server-side
   */
  async validateCoupon({ code, cartTotal, items = [] }) {
    const data = await apiClient.post('/promotions/validate', {
      code,
      cartTotal,
      items
    });
    return data;
  },

  /**
   * Preview full cart discounts including promotions and coupons
   */
  async previewDiscounts({ items = [], couponCode = null, shippingTotal = 0 }) {
    const data = await apiClient.post('/promotions/preview', {
      items,
      couponCode,
      shippingTotal
    });
    return data;
  }
};

export default promotionService;
