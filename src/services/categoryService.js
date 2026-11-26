import apiClient from './apiClient.js';

export const categoryService = {
  /**
   * List all active categories
   */
  async listCategories(params = {}) {
    const data = await apiClient.get('/categories', { params });
    return data?.categories || data;
  },

  /**
   * Get single category by ID
   */
  async getCategory(id) {
    const data = await apiClient.get(`/categories/${encodeURIComponent(id)}`);
    return data?.category || data;
  }
};

export default categoryService;
