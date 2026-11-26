import apiClient from './apiClient.js';

export const customerService = {
  /**
   * Get customer account dashboard metrics & recent orders
   */
  async getDashboard() {
    const data = await apiClient.get('/users/dashboard');
    return data;
  },

  /**
   * Update customer profile details (name, phone)
   */
  async updateProfile(profileData) {
    const data = await apiClient.put('/users/profile', profileData);
    return data?.user || data;
  }
};

export default customerService;
