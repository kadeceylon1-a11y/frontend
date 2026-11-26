import apiClient from './apiClient.js';

export const paymentService = {
  /**
   * Initiate payment transaction for order
   */
  async initiatePayment({ orderId, returnUrl, cancelUrl }) {
    const data = await apiClient.post('/payments/initiate', {
      orderId,
      returnUrl,
      cancelUrl
    });
    return data;
  },

  /**
   * Get payment details by transactionId
   */
  async getPayment(transactionId) {
    const data = await apiClient.get(`/payments/${encodeURIComponent(transactionId)}`);
    return data?.payment || data;
  },

  /**
   * Handle mock/development payment gateway callback
   */
  async processCallback({ transactionId, gatewayReference, status, amount, idempotencyKey }) {
    const data = await apiClient.post('/payments/callback', {
      transactionId,
      gatewayReference,
      status,
      amount,
      idempotencyKey
    });
    return data;
  }
};

export default paymentService;
