import apiClient from './apiClient.js';

export const shippingService = {
  /**
   * Calculate Sri Lankan shipping fee based on province, district, weight, and order subtotal
   */
  async calculateFee({
    country = 'Sri Lanka',
    countryCode = 'LK',
    province,
    district,
    totalWeightGrams = 500,
    orderSubtotal = 0
  }) {
    const data = await apiClient.post('/shipping/calculate-fee', {
      country,
      countryCode,
      province,
      district,
      totalWeightGrams,
      orderSubtotal
    });
    return data;
  },

  /**
   * Reverse geocode device coordinates strictly for Sri Lanka (LK) delivery validation
   */
  async reverseGeocode({ latitude, longitude, accuracy, timestamp }) {
    const data = await apiClient.post('/shipping/reverse-geocode', {
      latitude,
      longitude,
      ...(accuracy !== undefined ? { accuracy } : {}),
      ...(timestamp !== undefined ? { timestamp } : {})
    });
    return data;
  },

  /**
   * Fetch authoritative supported Sri Lankan provinces, districts, and currency settings
   */
  async getLocations() {
    const data = await apiClient.get('/shipping/locations');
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
