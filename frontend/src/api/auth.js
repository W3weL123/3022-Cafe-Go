// Authentication API and utilities
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Authentication endpoints
export const authEndpoints = {
  login: `${API_BASE_URL}/admin/login/`,
  logout: `${API_BASE_URL}/admin/logout/`,
  profile: `${API_BASE_URL}/admin/profile/`,
  refreshToken: `${API_BASE_URL}/admin/token/refresh/`,
};

// Authentication API functions
export const authApi = {
  // Login function
  login: async (email, password) => {
    try {
      const response = await fetch(authEndpoints.login, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        // Create enhanced error object with status and response data
        const error = new Error(errorData.detail || errorData.message || 'Login failed');
        error.status = response.status;
        error.data = errorData;
        error.type = 'login_error';
        throw error;
      }

      const data = await response.json();
      return data;
    } catch (error) {
      // Enhance network errors with additional context
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        const networkError = new Error('Network connection failed');
        networkError.status = null;
        networkError.type = 'network_error';
        networkError.originalError = error;
        throw networkError;
      }
      
      // Re-throw enhanced errors
      throw error;
    }
  },

  // Logout function (if backend supports it)
  logout: async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const response = await fetch(authEndpoints.logout, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
      });

      // Remove token regardless of response success
      localStorage.removeItem('adminToken');
    } catch (error) {
      console.error('Logout error:', error);
      // Still remove token on error
      localStorage.removeItem('adminToken');
    }
  },

  // Get user profile
  getProfile: async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token');

      const response = await fetch(authEndpoints.profile, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }

      return await response.json();
    } catch (error) {
      console.error('Profile fetch error:', error);
      throw error;
    }
  },

  // Refresh token (if implemented)
  refreshToken: async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token');

      const response = await fetch(authEndpoints.refreshToken, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      localStorage.setItem('adminToken', data.token);
      return data.token;
    } catch (error) {
      console.error('Token refresh error:', error);
      throw error;
    }
  },
};

// Authentication utilities
export const authUtils = {
  // Check if user is authenticated
  isAuthenticated: () => {
    const token = localStorage.getItem('adminToken');
    return !!token;
  },

  // Get authentication token
  getToken: () => {
    return localStorage.getItem('adminToken');
  },

  // Set authentication token
  setToken: (token) => {
    localStorage.setItem('adminToken', token);
  },

  // Remove authentication token
  removeToken: () => {
    localStorage.removeItem('adminToken');
  },

  // Get authorization headers
  getAuthHeaders: () => {
    const token = authUtils.getToken();
    return token ? { 'Authorization': `Token ${token}` } : {};
  },

  // Validate token format (basic validation)
  validateToken: (token) => {
    if (!token) return false;
    // Basic token validation - should be a non-empty string
    return typeof token === 'string' && token.length > 0;
  },

  // Handle authentication errors
  handleAuthError: (error) => {
    if (error.message?.includes('Authentication') || 
        error.message?.includes('Unauthorized') ||
        error.status === 401) {
      authUtils.removeToken();
      // Redirect to login if in browser
      if (typeof window !== 'undefined') {
        window.location.href = '/admin/login';
      }
    }
  },

  // Check if token is expired (basic check - you might want to decode JWT)
  isTokenExpired: (token) => {
    // This is a placeholder - implement proper token expiration checking
    // For now, we'll just check if token exists
    return !token;
  },
};

// Authentication context helper (for React Context API)
export const createAuthContext = () => {
  return {
    // Current authentication state
    isAuthenticated: authUtils.isAuthenticated(),
    user: null, // You can store user data here
    token: authUtils.getToken(),
    
    // Authentication actions
    login: authApi.login,
    logout: authApi.logout,
    refreshToken: authApi.refreshToken,
    
    // Utility functions
    getAuthHeaders: authUtils.getAuthHeaders,
    handleAuthError: authUtils.handleAuthError,
  };
};

// Higher-order component for protected routes (if using React Router)
export const withAuth = (Component) => {
  return (props) => {
    if (!authUtils.isAuthenticated()) {
      // Redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/admin/login';
        return null;
      }
    }

    // Note: This HOC should be used in React components (.jsx files)
    // The JSX syntax below should be moved to the component file
    return Component(props);
  };
};

// API wrapper that automatically includes auth headers
export const authenticatedFetch = async (url, options = {}) => {
  const authHeaders = authUtils.getAuthHeaders();
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, { ...defaultOptions, ...options });
    
    // Handle authentication errors
    if (response.status === 401) {
      authUtils.handleAuthError(new Error('Authentication failed'));
    }
    
    return response;
  } catch (error) {
    authUtils.handleAuthError(error);
    throw error;
  }
};

export default {
  authEndpoints,
  authApi,
  authUtils,
  createAuthContext,
  withAuth,
  authenticatedFetch,
};
