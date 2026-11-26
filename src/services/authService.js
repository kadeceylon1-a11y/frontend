import apiClient from './apiClient.js';

export const authService = {
  /**
   * Login with email and password
   */
  async login({ email, password }) {
    const data = await apiClient.post('/auth/login', { email, password });
    if (data?.token) {
      apiClient.setToken(data.token);
    }
    return data;
  },

  /**
   * Register a new user account
   */
  async register({ name, email, password, phone, role = 'CUSTOMER' }) {
    const data = await apiClient.post('/auth/register', {
      name,
      email,
      password,
      phone,
      role
    });
    if (data?.token) {
      apiClient.setToken(data.token);
    }
    return data;
  },

  /**
   * Get current authenticated user profile
   */
  async getMe() {
    const data = await apiClient.get('/auth/me');
    return data?.user || data;
  },

  /**
   * Log out the current user session
   */
  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } catch (err) {
      console.warn('Backend logout call completed with note:', err.message);
    } finally {
      apiClient.clearToken();
    }
  },

  /**
   * Retrieve seller registration and KYC status for current user
   */
  async getSellerRegistrationStatus() {
    try {
      const data = await apiClient.get('/sellers/registration-status');
      return data;
    } catch (err) {
      if (err.status === 404 || err.status === 403) {
        return { hasApplication: false, status: 'NOT_STARTED' };
      }
      throw err;
    }
  }
};

export default authService;
