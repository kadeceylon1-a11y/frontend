import apiClient from './apiClient.js';

export const sellerPortalService = {
  /**
   * Get authenticated seller's operational dashboard metrics
   */
  async getDashboard() {
    const data = await apiClient.get('/sellers/dashboard');
    return data;
  },

  /**
   * Get authenticated seller's store profile
   */
  async getMyProfile() {
    const data = await apiClient.get('/sellers/me');
    return data?.seller || data;
  },

  /**
   * Update seller profile (store description, logo, banner, policies, social links)
   */
  async updateMyProfile(profileData) {
    const data = await apiClient.put('/sellers/me', profileData);
    return data?.seller || data;
  },

  /**
   * Upload single image (for product images, store logo, store banner)
   * @param {File} file
   */
  async uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    const data = await apiClient.post('/uploads/single', formData);
    return data;
  },

  /**
   * Upload multiple images (up to 5 images for product gallery)
   * @param {FileList|File[]} files
   */
  async uploadMultipleImages(files) {
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('files', f));
    const data = await apiClient.post('/uploads/multiple', formData);
    return data;
  },

  /**
   * Get isolated seller suborders
   * @param {Object} params { status, page, limit }
   */
  async getOrders(params = {}) {
    const data = await apiClient.get('/orders', { params });
    return data;
  },

  /**
   * Update seller suborder fulfillment status & courier tracking
   * @param {string} orderId
   * @param {Object} payload { status, trackingNumber, courierName }
   */
  async updateOrderStatus(orderId, { status, trackingNumber, courierName }) {
    const data = await apiClient.patch(`/orders/${encodeURIComponent(orderId)}/status`, {
      status,
      trackingNumber,
      courierName
    });
    return data;
  },

  /**
   * List shipments dispatched by this seller
   * @param {Object} params
   */
  async getShipments(params = {}) {
    const data = await apiClient.get('/shipping', { params });
    return data?.shipments || data;
  },

  /**
   * Create separate shipment package for independent dispatch
   * @param {Object} payload { orderId, subOrderId, courierName, trackingNumber }
   */
  async createShipment(payload) {
    const data = await apiClient.post('/shipping/shipments', payload);
    return data?.shipment || data;
  },

  /**
   * List return requests related to this seller's products
   * @param {Object} params
   */
  async getReturns(params = {}) {
    const data = await apiClient.get('/returns/seller-returns', { params });
    return data?.returns || data;
  },

  /**
   * List weekly financial settlements for this seller
   * @param {Object} params
   */
  async getSettlements(params = {}) {
    const data = await apiClient.get('/settlements', { params });
    return data?.settlements || data;
  }
};

export default sellerPortalService;
