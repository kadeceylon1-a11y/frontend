import apiClient from './apiClient.js';

export const authService = {
  /**
   * Login with email and password
   */
  async login({ email, password, portal }) {
    const payload = portal ? { email, password, portal } : { email, password };
    const data = await apiClient.post('/auth/login', payload);
    if (data?.token && !data?.requiresOtp) {
      apiClient.setToken(data.token);
    }
    return data;
  },

  /**
   * Verify 6-digit SMS Login OTP for Seller & Admin accounts
   */
  async verifyLoginOtp({ challengeToken, otp }) {
    const data = await apiClient.post('/auth/verify-login-otp', { challengeToken, otp });
    if (data?.token) {
      apiClient.setToken(data.token);
    }
    return data;
  },

  /**
   * Resend 6-digit SMS Login OTP for Seller & Admin accounts
   */
  async resendLoginOtp({ challengeToken }) {
    const data = await apiClient.post('/auth/resend-login-otp', { challengeToken });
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
   * Request a password reset token via email
   */
  async forgotPassword(email) {
    const data = await apiClient.post('/auth/forgot-password', { email });
    return data;
  },

  /**
   * Reset password using token
   */
  async resetPassword({ token, newPassword }) {
    const data = await apiClient.post('/auth/reset-password', { token, newPassword });
    return data;
  },

  /**
   * Verify customer email using verification token
   */
  async verifyEmail(token) {
    const data = await apiClient.post('/auth/verify-email', { token });
    return data;
  },

  /**
   * Change password while logged in
   */
  async changePassword({ currentPassword, newPassword }) {
    const data = await apiClient.post('/auth/change-password', {
      currentPassword,
      newPassword
    });
    return data;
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
