import apiClient from './apiClient.js';

export const productService = {
  /**
   * List products with pagination, search, category, brand, condition, and price filters
   */
  async listProducts(params = {}) {
    const data = await apiClient.get('/products', { params });
    // In apiClient, if response has 'data' it returns it, or full body with meta
    return data;
  },

  /**
   * Get single product by slug
   */
  async getProductBySlug(slug) {
    const data = await apiClient.get(`/products/slug/${encodeURIComponent(slug)}`);
    return data?.product || data;
  },

  /**
   * Get single product by ID
   */
  async getProductById(id) {
    const data = await apiClient.get(`/products/${encodeURIComponent(id)}`);
    return data?.product || data;
  },

  /**
   * Get related products in the same category
   */
  async getRelatedProducts(id) {
    const data = await apiClient.get(`/products/${encodeURIComponent(id)}/related`);
    return data?.products || data;
  },

  /**
   * Create a new product (Approved Seller or Super Admin)
   */
  async createProduct(productData) {
    const data = await apiClient.post('/products', productData);
    return data?.product || data;
  },

  /**
   * Update an existing product (Approved Seller or Super Admin)
   */
  async updateProduct(id, productData) {
    const data = await apiClient.put(`/products/${encodeURIComponent(id)}`, productData);
    return data?.product || data;
  },

  /**
   * Archive / delete product
   */
  async deleteProduct(id) {
    const data = await apiClient.delete(`/products/${encodeURIComponent(id)}`);
    return data;
  }
};

export default productService;
