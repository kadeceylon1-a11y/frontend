/**
 * Centralized API Client for Kade Ceylon Marketplace
 * Communicates with the Express backend REST API at /api/v1
 */

const TOKEN_STORAGE_KEY = 'kc_auth_token';

class ApiClient {
  constructor() {
    this.baseURL = (import.meta.env?.VITE_API_URL || '/api/v1').replace(/\/+$/, '');
    this.unauthorizedHandlers = new Set();
  }

  getToken() {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  setToken(token) {
    try {
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // storage unavailable
    }
  }

  clearToken() {
    this.setToken(null);
  }

  onUnauthorized(handler) {
    this.unauthorizedHandlers.add(handler);
    return () => this.unauthorizedHandlers.delete(handler);
  }

  notifyUnauthorized() {
    for (const handler of this.unauthorizedHandlers) {
      try {
        handler();
      } catch (err) {
        console.error('Error in unauthorized handler:', err);
      }
    }
  }

  async request(endpoint, options = {}) {
    const {
      method = 'GET',
      body,
      headers = {},
      params,
      ...customConfig
    } = options;

    let url = endpoint.startsWith('http')
      ? endpoint
      : `${this.baseURL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          searchParams.append(key, String(value));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += `${url.includes('?') ? '&' : '?'}${queryString}`;
      }
    }

    const requestHeaders = { ...headers };
    const token = this.getToken();

    if (token && !requestHeaders.Authorization && !requestHeaders.authorization) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }

    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    if (!isFormData && body && typeof body === 'object' && !requestHeaders['Content-Type']) {
      requestHeaders['Content-Type'] = 'application/json';
    }

    const config = {
      method,
      headers: requestHeaders,
      credentials: 'include',
      ...customConfig
    };

    if (body) {
      config.body = isFormData ? body : JSON.stringify(body);
    }

    let response;
    try {
      response = await fetch(url, config);
    } catch (networkError) {
      const error = new Error(
        networkError.message === 'Failed to fetch'
          ? 'Network connection failed. Please verify that the backend server is running.'
          : networkError.message
      );
      error.isNetworkError = true;
      throw error;
    }

    let responseData;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      try {
        responseData = await response.json();
      } catch {
        responseData = null;
      }
    } else {
      try {
        const text = await response.text();
        responseData = text ? { message: text } : null;
      } catch {
        responseData = null;
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        this.notifyUnauthorized();
      }

      const validationDetails = Array.isArray(responseData?.errors)
        ? responseData.errors
        : Array.isArray(responseData?.error?.details)
        ? responseData.error.details
        : Array.isArray(responseData?.details)
        ? responseData.details
        : null;

      let errorMessage =
        responseData?.error?.message ||
        responseData?.message ||
        `Request failed with status ${response.status}`;

      if (validationDetails && validationDetails.length > 0 && errorMessage === 'Validation failed') {
        const formattedIssues = validationDetails
          .map((item) => (item?.path ? `${item.path}: ${item.message}` : item?.message))
          .filter(Boolean)
          .join('; ');
        if (formattedIssues) {
          errorMessage = `Validation failed: ${formattedIssues}`;
        }
      }

      const error = new Error(errorMessage);
      error.status = response.status;
      error.code = responseData?.error?.code || responseData?.code || 'API_ERROR';
      error.data = responseData?.data || null;
      error.details = validationDetails;
      error.errors = validationDetails;
      throw error;
    }

    if (responseData && typeof responseData === 'object' && !Array.isArray(responseData)) {
      if (responseData.data !== undefined && responseData.meta !== undefined) {
        return {
          ...responseData,
          ...responseData.data,
          data: responseData.data,
          meta: responseData.meta
        };
      }
      if (responseData.data !== undefined) {
        if (typeof responseData.data === 'object' && responseData.data !== null && !Array.isArray(responseData.data)) {
          return {
            ...responseData.data,
            data: responseData.data,
            ...responseData
          };
        }
        return responseData.data;
      }
    }

    return responseData;
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, data, options = {}) {
    return this.request(endpoint, { ...options, method: 'POST', body: data });
  }

  put(endpoint, data, options = {}) {
    return this.request(endpoint, { ...options, method: 'PUT', body: data });
  }

  patch(endpoint, data, options = {}) {
    return this.request(endpoint, { ...options, method: 'PATCH', body: data });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }

  upload(endpoint, formData, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: formData
    });
  }

  async getBlob(endpoint) {
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${this.baseURL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const headers = {};
    const token = this.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers,
      credentials: 'include'
    });

    if (!response.ok) {
      let message = `Failed to retrieve document (status ${response.status})`;
      try {
        const errJson = await response.json();
        message = errJson?.message || errJson?.error?.message || message;
      } catch {
        // non-JSON response
      }
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }

    return response.blob();
  }
}

export const apiClient = new ApiClient();
export default apiClient;
