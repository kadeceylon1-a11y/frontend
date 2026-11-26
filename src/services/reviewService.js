import apiClient from './apiClient.js';

export const reviewService = {
  /**
   * List customer reviews for a product
   */
  async listProductReviews(productId, params = {}) {
    const data = await apiClient.get(`/reviews/product/${encodeURIComponent(productId)}`, { params });
    return data?.reviews || data;
  },

  /**
   * Submit a verified customer review for a purchased product
   */
  async createReview({ productId, orderId, rating, comment, images = [] }) {
    const data = await apiClient.post('/reviews', {
      productId,
      orderId,
      rating: Number(rating),
      comment,
      images
    });
    return data?.review || data;
  }
};

export default reviewService;
