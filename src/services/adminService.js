import apiClient from './apiClient.js';

export const adminService = {
  // System operational status & database telemetry
  getSystemStatus: async () => {
    const res = await apiClient.get('/admin/system-status');
    return res?.data || res;
  },

  // Authenticated admin profile & assigned permissions
  getAdminProfile: async () => {
    const res = await apiClient.get('/admin/me');
    return res?.data || res;
  },

  // Staff accounts listing & filtering
  listStaff: async (params = {}) => {
    const res = await apiClient.get('/admin/staff', { params });
    return res;
  },

  // Provision a new administrative staff account
  createStaff: async (staffData) => {
    const res = await apiClient.post('/admin/staff', staffData);
    return res.data?.staff;
  },

  // Suspend or reactivate staff account with mandatory reason
  updateStaffStatus: async (staffId, statusData) => {
    const res = await apiClient.patch(`/admin/staff/${staffId}/status`, statusData);
    return res.data?.staff;
  },

  // Query immutable audit logs
  listAuditLogs: async (params = {}) => {
    const res = await apiClient.get('/audit-logs', { params });
    return res;
  },

  // Module A: Executive Dashboard metrics with server-side date range filtering
  getDashboardMetrics: async (params = {}) => {
    const res = await apiClient.get('/admin/dashboard', { params });
    return res?.data || res;
  },

  // Module B: Admin Seller Management
  listSellers: async (params = {}) => {
    const res = await apiClient.get('/admin/sellers', { params });
    return res;
  },

  getSellerDetails: async (sellerId) => {
    const res = await apiClient.get(`/admin/sellers/${sellerId}`);
    return res.data;
  },

  getSellerPerformance: async (sellerId) => {
    const res = await apiClient.get(`/admin/sellers/${sellerId}/performance`);
    return res.data;
  },

  getSellerHistory: async (sellerId) => {
    const res = await apiClient.get(`/admin/sellers/${sellerId}/history`);
    return res.data;
  },

  getSellerKyc: async (sellerId) => {
    const res = await apiClient.get(`/admin/sellers/${sellerId}/kyc`);
    return res.data;
  },

  getSellerKycDocumentBlob: async (sellerId, documentId) => {
    return apiClient.getBlob(`/admin/sellers/${sellerId}/kyc/documents/${documentId}`);
  },

  approveSellerKyc: async (sellerId, data = {}) => {
    const res = await apiClient.patch(`/admin/sellers/${sellerId}/kyc/approve`, data);
    return res.data;
  },

  rejectSellerKyc: async (sellerId, data) => {
    const res = await apiClient.patch(`/admin/sellers/${sellerId}/kyc/reject`, data);
    return res.data;
  },

  requestSellerKycDocs: async (sellerId, data) => {
    const res = await apiClient.patch(`/admin/sellers/${sellerId}/kyc/request-documents`, data);
    return res.data;
  },

  updateSellerStatus: async (sellerId, data) => {
    const res = await apiClient.patch(`/admin/sellers/${sellerId}/status`, data);
    return res.data?.seller;
  },

  // Module C: Commission Policy Configuration
  getCommissionPolicy: async () => {
    const res = await apiClient.get('/admin/commission-policy');
    return res.data;
  },

  updateCommissionPolicy: async (data) => {
    const res = await apiClient.patch('/admin/commission-policy', data);
    return res.data?.rule;
  },

  // Module D: Product Moderation & Catalogue Management
  listModerationProducts: async (params = {}) => {
    const res = await apiClient.get('/admin/products/moderation', { params });
    return res;
  },

  getProductReview: async (id) => {
    const res = await apiClient.get(`/admin/products/${id}/review`);
    return res.data?.product;
  },

  approveProduct: async (id, data = {}) => {
    const res = await apiClient.patch(`/admin/products/${id}/approve`, data);
    return res.data?.product;
  },

  rejectProduct: async (id, data) => {
    const res = await apiClient.patch(`/admin/products/${id}/reject`, data);
    return res.data?.product;
  },

  requestProductChanges: async (id, data) => {
    const res = await apiClient.patch(`/admin/products/${id}/request-changes`, data);
    return res.data?.product;
  },

  updateProductStatus: async (id, data) => {
    const res = await apiClient.patch(`/admin/products/${id}/status`, data);
    return res.data?.product;
  },

  toggleFeaturedProduct: async (id, isFeatured) => {
    const res = await apiClient.patch(`/admin/products/${id}/featured`, { isFeatured });
    return res.data?.product;
  },

  listAdminCategories: async (params = {}) => {
    const res = await apiClient.get('/admin/categories', { params });
    return res;
  },

  createAdminCategory: async (data) => {
    const res = await apiClient.post('/admin/categories', data);
    return res.data?.category;
  },

  updateAdminCategory: async (id, data) => {
    const res = await apiClient.put(`/admin/categories/${id}`, data);
    return res.data?.category;
  },

  deleteAdminCategory: async (id) => {
    const res = await apiClient.delete(`/admin/categories/${id}`);
    return res.data;
  },

  listAdminBrands: async (params = {}) => {
    const res = await apiClient.get('/admin/brands', { params });
    return res;
  },

  createAdminBrand: async (data) => {
    const res = await apiClient.post('/admin/brands', data);
    return res.data?.brand;
  },

  updateAdminBrand: async (id, data) => {
    const res = await apiClient.put(`/admin/brands/${id}`, data);
    return res.data?.brand;
  },

  deleteAdminBrand: async (id) => {
    const res = await apiClient.delete(`/admin/brands/${id}`);
    return res.data;
  },

  // ==========================================
  // MODULE E: ORDERS, SHIPMENTS & COURIERS (PHASE 4.3)
  // ==========================================

  listOrders: async (params = {}) => {
    const res = await apiClient.get('/admin/orders', { params });
    return res;
  },

  getOrderDetails: async (orderId) => {
    const res = await apiClient.get(`/admin/orders/${orderId}`);
    return res?.data?.order || res?.order || res?.data || res;
  },

  updateOrderStatus: async (orderId, data) => {
    const res = await apiClient.patch(`/admin/orders/${orderId}/status`, data);
    return res?.data?.order || res?.order || res;
  },

  updateSubOrderStatus: async (orderId, subOrderId, data) => {
    const res = await apiClient.patch(`/admin/orders/${orderId}/suborders/${subOrderId}/status`, data);
    return res?.data?.order || res?.order || res;
  },

  cancelOrder: async (orderId, data) => {
    const res = await apiClient.post(`/admin/orders/${orderId}/cancel`, data);
    return res?.data?.order || res?.order || res;
  },

  listShipments: async (params = {}) => {
    const res = await apiClient.get('/admin/shipments', { params });
    return res;
  },

  getShipmentDetails: async (shipmentId) => {
    const res = await apiClient.get(`/admin/shipments/${shipmentId}`);
    return res?.data?.shipment || res?.shipment || res?.data || res;
  },

  updateShipmentStatus: async (shipmentId, data) => {
    const res = await apiClient.patch(`/admin/shipments/${shipmentId}/status`, data);
    return res?.data?.shipment || res?.shipment || res;
  },

  listCouriers: async (params = {}) => {
    const res = await apiClient.get('/admin/couriers', { params });
    return res?.couriers ? res : (res?.data || res);
  },

  createCourier: async (data) => {
    const res = await apiClient.post('/admin/couriers', data);
    return res?.data?.courier || res?.courier || res;
  },

  updateCourier: async (id, data) => {
    const res = await apiClient.put(`/admin/couriers/${id}`, data);
    return res?.data?.courier || res?.courier || res;
  },

  toggleCourier: async (id) => {
    const res = await apiClient.patch(`/admin/couriers/${id}/toggle`);
    return res?.data?.courier || res?.courier || res;
  },

  getOrderShippingAnalytics: async (params = {}) => {
    const res = await apiClient.get('/admin/orders/analytics', { params });
    return res?.data || res;
  },

  // ==========================================
  // MODULE F: FINANCIAL MANAGEMENT & RECONCILIATION (PHASE 4.4)
  // ==========================================

  getFinancialOverview: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/overview', { params });
    return res?.data || res;
  },

  listFinancialLedger: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/ledger', { params });
    return res;
  },

  getFinancialLedgerEntry: async (id) => {
    const res = await apiClient.get(`/admin/finance/ledger/${id}`);
    return res?.data?.entry || res?.entry || res?.data || res;
  },

  listSellerWallets: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/seller-wallets', { params });
    return res;
  },

  getSellerWalletDetails: async (sellerId) => {
    const res = await apiClient.get(`/admin/finance/seller-wallets/${sellerId}`);
    return res?.data || res;
  },

  listShippingReimbursements: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/shipping-reimbursements', { params });
    return res;
  },

  listAdminSettlements: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/settlements', { params });
    return res;
  },

  getAdminSettlementDetails: async (id) => {
    const res = await apiClient.get(`/admin/finance/settlements/${id}`);
    return res?.data?.settlement || res?.settlement || res;
  },

  createAdminSettlement: async (data) => {
    const res = await apiClient.post('/admin/finance/settlements', data);
    return res?.data?.settlement || res?.settlement || res;
  },

  updateAdminSettlementStatus: async (id, data) => {
    const res = await apiClient.patch(`/admin/finance/settlements/${id}/status`, data);
    return res?.data?.settlement || res?.settlement || res;
  },

  listReconciliationRecords: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/reconciliation', { params });
    return res;
  },

  runFinancialReconciliation: async (params = {}) => {
    const res = await apiClient.post('/admin/finance/reconciliation/run', {}, { params });
    return res?.data || res;
  },

  resolveReconciliationDiscrepancy: async (id, data) => {
    const res = await apiClient.post(`/admin/finance/reconciliation/${id}/resolve`, data);
    return res?.data?.record || res?.record || res;
  },

  createFinancialAdjustment: async (data) => {
    const res = await apiClient.post('/admin/finance/adjustments', data);
    return res?.data?.adjustment || res?.adjustment || res;
  },

  getCommissionOverview: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/commission', { params });
    return res?.data || res;
  },

  listFinancialRefunds: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/refunds', { params });
    return res;
  },

  getFinancialReports: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/reports', { params });
    return res?.data || res;
  },

  // ==========================================
  // MODULE G: CUSTOMER MANAGEMENT & SUPPORT (PHASE 4.5)
  // ==========================================

  listAdminCustomers: async (params = {}) => {
    const res = await apiClient.get('/admin/customers', { params });
    return res;
  },

  getAdminCustomerDetails: async (id) => {
    const res = await apiClient.get(`/admin/customers/${id}`);
    return res?.data?.customer ? res.data : (res?.customer ? res : (res?.data || res));
  },

  updateAdminCustomerStatus: async (id, data) => {
    const res = await apiClient.patch(`/admin/customers/${id}/status`, data);
    return res?.data?.customer || res?.customer || res;
  },

  getCustomerAnalytics: async (params = {}) => {
    const res = await apiClient.get('/admin/customers/analytics', { params });
    return res?.data || res;
  },

  // Support Tickets
  listAdminTickets: async (params = {}) => {
    const res = await apiClient.get('/admin/support/tickets', { params });
    return res;
  },

  getAdminTicketDetails: async (id) => {
    const res = await apiClient.get(`/admin/support/tickets/${id}`);
    return res?.data?.ticket || res?.ticket || res;
  },

  addStaffReply: async (id, data) => {
    const res = await apiClient.post(`/admin/support/tickets/${id}/replies`, data);
    return res?.data?.ticket || res?.ticket || res;
  },

  addStaffInternalNote: async (id, data) => {
    const res = await apiClient.post(`/admin/support/tickets/${id}/notes`, data);
    return res?.data?.ticket || res?.ticket || res;
  },

  updateTicketStatus: async (id, data) => {
    const res = await apiClient.patch(`/admin/support/tickets/${id}/status`, data);
    return res?.data?.ticket || res?.ticket || res;
  },

  assignTicket: async (id, data) => {
    const res = await apiClient.patch(`/admin/support/tickets/${id}/assignment`, data);
    return res?.data?.ticket || res?.ticket || res;
  },

  updateTicketPriority: async (id, data) => {
    const res = await apiClient.patch(`/admin/support/tickets/${id}/priority`, data);
    return res?.data?.ticket || res?.ticket || res;
  },

  resolveTicket: async (id, data) => {
    const res = await apiClient.post(`/admin/support/tickets/${id}/resolve`, data);
    return res?.data?.ticket || res?.ticket || res;
  },

  getSupportAnalytics: async (params = {}) => {
    const res = await apiClient.get('/admin/support/analytics', { params });
    return res?.data || res;
  },

  // Disputes
  listAdminDisputes: async (params = {}) => {
    const res = await apiClient.get('/admin/disputes', { params });
    return res;
  },

  getAdminDisputeDetails: async (id) => {
    const res = await apiClient.get(`/admin/disputes/${id}`);
    return res?.data?.dispute || res?.dispute || res;
  },

  updateDisputeStatus: async (id, data) => {
    const res = await apiClient.patch(`/admin/disputes/${id}/status`, data);
    return res?.data?.dispute || res?.dispute || res;
  },

  assignDispute: async (id, data) => {
    const res = await apiClient.patch(`/admin/disputes/${id}/assignment`, data);
    return res?.data?.dispute || res?.dispute || res;
  },

  resolveDispute: async (id, data) => {
    const res = await apiClient.post(`/admin/disputes/${id}/resolve`, data);
    return res?.data?.dispute || res?.dispute || res;
  },

  // Returns Management
  listAdminReturns: async (params = {}) => {
    const res = await apiClient.get('/admin/returns', { params });
    return res;
  },

  getAdminReturnDetails: async (id) => {
    const res = await apiClient.get(`/admin/returns/${id}`);
    return res?.data?.returnRequest || res?.returnRequest || res;
  },

  reviewAdminReturn: async (id, data) => {
    const res = await apiClient.post(`/admin/returns/${id}/review`, data);
    return res?.data?.returnRequest || res?.returnRequest || res;
  },

  updateAdminReturnStatus: async (id, data) => {
    const res = await apiClient.patch(`/admin/returns/${id}/status`, data);
    return res?.data?.returnRequest || res?.returnRequest || res;
  },

  recordAdminReturnInspection: async (id, data) => {
    const res = await apiClient.post(`/admin/returns/${id}/inspection`, data);
    return res.data?.data?.returnRequest;
  },

  executeAdminReturnRefund: async (id, data) => {
    const res = await apiClient.post(`/admin/returns/${id}/refund`, data);
    return res.data?.data;
  },

  getReturnsAnalytics: async (params = {}) => {
    const res = await apiClient.get('/admin/returns/analytics', { params });
    return res.data?.data;
  },

  // ==========================================
  // MODULE I: PROMOTIONS & MARKETING (PHASE 4.6)
  // ==========================================

  listPromotions: async (params = {}) => {
    const res = await apiClient.get('/promotions', { params });
    return res;
  },

  getPromotionById: async (id) => {
    const res = await apiClient.get(`/promotions/${id}`);
    return res?.data?.promotion || res?.promotion || res?.data || res;
  },

  createPromotion: async (data) => {
    const res = await apiClient.post('/promotions', data);
    return res?.data?.promotion || res?.promotion || res?.data || res;
  },

  updatePromotion: async (id, data) => {
    const res = await apiClient.put(`/promotions/${id}`, data);
    return res?.data?.promotion || res?.promotion || res?.data || res;
  },

  deletePromotion: async (id) => {
    const res = await apiClient.delete(`/promotions/${id}`);
    return res;
  },

  approvePromotion: async (id) => {
    const res = await apiClient.post(`/promotions/${id}/approve`);
    return res?.data?.promotion || res?.promotion || res;
  },

  rejectPromotion: async (id, data) => {
    const res = await apiClient.post(`/promotions/${id}/reject`, data);
    return res?.data?.promotion || res?.promotion || res;
  },

  pausePromotion: async (id) => {
    const res = await apiClient.post(`/promotions/${id}/pause`);
    return res?.data?.promotion || res?.promotion || res;
  },

  resumePromotion: async (id) => {
    const res = await apiClient.post(`/promotions/${id}/resume`);
    return res?.data?.promotion || res?.promotion || res;
  },

  duplicatePromotion: async (id) => {
    const res = await apiClient.post(`/promotions/${id}/duplicate`);
    return res?.data?.promotion || res?.promotion || res;
  },

  listCoupons: async (params = {}) => {
    const res = await apiClient.get('/promotions/coupons', { params });
    return res;
  },

  createCoupon: async (data) => {
    const res = await apiClient.post('/promotions/coupons', data);
    return res?.data?.coupon || res?.coupon || res;
  },

  updateCoupon: async (id, data) => {
    const res = await apiClient.put(`/promotions/coupons/${id}`, data);
    return res?.data?.coupon || res?.coupon || res;
  },

  deleteCoupon: async (id) => {
    const res = await apiClient.delete(`/promotions/coupons/${id}`);
    return res;
  },

  listCampaignBanners: async (params = {}) => {
    const res = await apiClient.get('/promotions/banners', { params });
    return res;
  },

  createCampaignBanner: async (data) => {
    const res = await apiClient.post('/promotions/banners', data);
    return res?.data?.banner || res?.banner || res;
  },

  updateCampaignBanner: async (id, data) => {
    const res = await apiClient.put(`/promotions/banners/${id}`, data);
    return res?.data?.banner || res?.banner || res;
  },

  deleteCampaignBanner: async (id) => {
    const res = await apiClient.delete(`/promotions/banners/${id}`);
    return res;
  },

  getPromotionAnalytics: async (params = {}) => {
    const res = await apiClient.get('/promotions/analytics', { params });
    return res?.data || res;
  },

  exportPromotionAnalyticsCsv: async (params = {}) => {
    const res = await apiClient.get('/promotions/analytics/export', {
      params,
      responseType: 'blob'
    });
    return res.data;
  }
};

export default adminService;
