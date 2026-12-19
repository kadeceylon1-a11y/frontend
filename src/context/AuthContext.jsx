import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import apiClient from '../services/apiClient.js';
import authService from '../services/authService.js';

const AuthContext = createContext(null);

const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'SELLER_VERIFICATION_OFFICER',
  'FINANCE_MANAGER',
  'ORDER_MANAGER',
  'CUSTOMER_SUPPORT_OFFICER',
  'MARKETPLACE_STAFF'
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => apiClient.getToken());
  const [sellerStatus, setSellerStatus] = useState(null);
  const [sellerProfile, setSellerProfile] = useState(null);
  const [sellerApplication, setSellerApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Sync seller status if user is logged in
  const fetchSellerStatus = useCallback(async () => {
    try {
      const statusData = await authService.getSellerRegistrationStatus();
      if (statusData) {
        setSellerStatus(statusData.status || null);
        setSellerProfile(statusData.seller || null);
        setSellerApplication(statusData.application || null);
      }
      return statusData;
    } catch {
      setSellerStatus(null);
      setSellerProfile(null);
      setSellerApplication(null);
      return null;
    }
  }, []);

  // Initialize and verify session on initial mount / page refresh
  const initializeAuth = useCallback(async () => {
    const existingToken = apiClient.getToken();
    if (!existingToken) {
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return;
    }

    try {
      const currentUser = await authService.getMe();
      if (currentUser) {
        setUser(currentUser);
        setToken(existingToken);
        // If user is a seller or customer, load their seller KYC/application status
        if (currentUser.role === 'SELLER' || currentUser.role === 'CUSTOMER') {
          await fetchSellerStatus();
        }
      } else {
        apiClient.clearToken();
        setUser(null);
        setToken(null);
      }
    } catch {
      console.warn('Session verification note: User session not active or expired.');
      apiClient.clearToken();
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  }, [fetchSellerStatus]);

  useEffect(() => {
    initializeAuth();

    // Listen for unauthorized 401 events from apiClient
    const unsubscribe = apiClient.onUnauthorized(() => {
      setUser(null);
      setToken(null);
      setSellerStatus(null);
      setSellerProfile(null);
      setSellerApplication(null);
    });

    return () => unsubscribe();
  }, [initializeAuth]);

  // Login handler (returns { requiresOtp: true, ... } when SMS OTP is required)
  const login = async ({ email, password, portal }) => {
    setIsLoading(true);
    try {
      const result = await authService.login({ email, password, portal });
      if (result?.requiresOtp) {
        return result;
      }

      const loggedUser = result?.user;
      const authToken = result?.token;

      setUser(loggedUser);
      setToken(authToken);

      if (loggedUser) {
        if (loggedUser.role === 'SELLER' || loggedUser.role === 'CUSTOMER') {
          await fetchSellerStatus();
        }
      }

      return result;
    } finally {
      setIsLoading(false);
    }
  };

  // Verify SMS Login OTP handler
  const verifyLoginOtp = async ({ challengeToken, otp }) => {
    setIsLoading(true);
    try {
      const result = await authService.verifyLoginOtp({ challengeToken, otp });
      const loggedUser = result?.user;
      const authToken = result?.token;

      setUser(loggedUser);
      setToken(authToken);

      if (loggedUser) {
        if (loggedUser.role === 'SELLER' || loggedUser.role === 'CUSTOMER') {
          await fetchSellerStatus();
        }
      }

      return result;
    } finally {
      setIsLoading(false);
    }
  };

  // Resend SMS Login OTP handler
  const resendLoginOtp = async ({ challengeToken }) => {
    return authService.resendLoginOtp({ challengeToken });
  };

  // Register handler
  const register = async (userData) => {
    setIsLoading(true);
    try {
      const result = await authService.register(userData);
      const newUser = result?.user;
      const authToken = result?.token;

      setUser(newUser);
      setToken(authToken);

      return result;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setToken(null);
      setSellerStatus(null);
      setSellerProfile(null);
      setSellerApplication(null);
    }
  };

  // Refresh current user and KYC status
  const refreshUser = async () => {
    try {
      const currentUser = await authService.getMe();
      if (currentUser) {
        setUser(currentUser);
        await fetchSellerStatus();
      }
      return currentUser;
    } catch {
      return null;
    }
  };

  // Computed role & status flags
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isAdmin = Boolean(user && ADMIN_ROLES.includes(user.role));
  const isSeller = user?.role === 'SELLER';
  const isCustomer = user?.role === 'CUSTOMER';
  const isApprovedSeller = Boolean(
    sellerStatus === 'APPROVED' ||
    (isSeller && sellerProfile?.status === 'APPROVED')
  );

  const contextValue = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user),
      isSuperAdmin,
      isAdmin,
      isSeller,
      isCustomer,
      isApprovedSeller,
      sellerStatus,
      sellerProfile,
      sellerApplication,
      login,
      verifyLoginOtp,
      resendLoginOtp,
      register,
      logout,
      refreshUser,
      refreshSellerStatus: fetchSellerStatus
    }),
    [
      user,
      token,
      isLoading,
      isSuperAdmin,
      isAdmin,
      isSeller,
      isCustomer,
      isApprovedSeller,
      sellerStatus,
      sellerProfile,
      sellerApplication,
      fetchSellerStatus
    ]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
