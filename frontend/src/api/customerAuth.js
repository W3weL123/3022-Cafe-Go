// Customer Authentication API service
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Customer authentication endpoints
export const customerAuthEndpoints = {
  login: `${API_BASE_URL}/customer/login/`,
  register: `${API_BASE_URL}/customer/register/`,
  registerStep1: `${API_BASE_URL}/customer/register/step1/`,
  registerStep2: `${API_BASE_URL}/customer/register/step2/`,
  profile: `${API_BASE_URL}/customer/me/`,
  updateProfile: `${API_BASE_URL}/customer/me/update/`,
  logout: `${API_BASE_URL}/customer/logout/`,
  refreshToken: `${API_BASE_URL}/customer/refresh/`,
};

// Secure cookie utilities
const secureCookie = {
  // Set httpOnly cookie (server-side)
  setCookie: (name, value, days = 1) => {
    try {
      // Note: This will be set by server via Set-Cookie header
      // Client-side can only read non-httpOnly cookies
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    } catch (e) {
      // Note: This will be set by server via Set-Cookie header
      // Client-side can only read non-httpOnly cookies
    }
  },

  getCookie: (name) => {
    try {
      const nameEQ = name + "=";
      const ca = document.cookie.split(';');
      for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
      }
      return null;
    } catch (e) {
      // Silently handle cookie errors
    }
  },

  deleteCookie: (name) => {
    try {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    } catch (e) {
      // Silently handle cookie deletion errors
    }
  },

  // Check if cookies are enabled
  cookiesEnabled: () => {
    try {
      document.cookie = "testcookie=1";
      const ret = document.cookie.indexOf("testcookie=") !== -1;
      document.cookie = "testcookie=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      return ret;
    } catch (e) {
      return false;
    }
  }
};

// In-memory storage for session data
let memoryStorage = {
  token: null,
  user: null
};

// Function to check and refresh token if needed
const refreshTokenIfNeeded = async () => {
  try {
    const token = memoryStorage.token;
    if (!token) {
      console.log('No token found for refresh');
      return null;
    }

    // Decode token to check expiration
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      console.error('Invalid token format');
      secureStorage.clearAuth();
      return null;
    }

    let payload;
    try {
      payload = JSON.parse(atob(tokenParts[1]));
    } catch (e) {
      console.error('Error parsing token payload:', e);
      secureStorage.clearAuth();
      return null;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    const tokenExpiry = payload.exp;

    // If token is expired or will expire in the next 5 minutes, refresh it
    if (currentTime >= tokenExpiry - 300) {
      console.log('Refreshing token...');
      try {
        const response = await fetch(customerAuthEndpoints.refreshToken, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          credentials: 'include'
        });

        if (!response.ok) {
          throw new Error(`Token refresh failed with status ${response.status}`);
        }

        const data = await response.json();
        if (data.token) {
          console.log('Token refreshed successfully');
          memoryStorage.token = data.token;
          if (data.user) {
            secureStorage.setUser(data.user);
          }
          return data.token;
        }
        throw new Error('No token in refresh response');
      } catch (error) {
        console.error('Token refresh request failed:', error);
        secureStorage.clearAuth();
        // Redirect to login if we're in a browser environment
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return null;
      }
    }

    return token;
  } catch (error) {
    console.error('Token refresh error:', error);
    secureStorage.clearAuth();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    return null;
  }
};

// Secure storage utilities with session persistence
const secureStorage = {
  setToken: (token) => {
    try {
      memoryStorage.token = token;
      // Persist token in sessionStorage for page refreshes
      if (token) {
        sessionStorage.setItem('customerToken', token);
      } else {
        sessionStorage.removeItem('customerToken');
      }
    } catch (e) {
      console.error('Error setting token:', e);
    }
  },
  
  getToken: async () => {
    try {
      // First check memory storage
      if (memoryStorage.token) {
        return memoryStorage.token;
      }
      
      // If not in memory, try to restore from sessionStorage
      const token = sessionStorage.getItem('customerToken');
      if (token) {
        // Verify it's a valid token before using it
        const tokenParts = token.split('.');
        if (tokenParts.length === 3) {
          memoryStorage.token = token;
          return token;
        }
        // If invalid, clean up
        sessionStorage.removeItem('customerToken');
      }
      return null;
    } catch (e) {
      console.error('Error getting token:', e);
      return null;
    }
  },
  
  setUser: (user) => {
    try {
      // Remove sensitive fields before storing
      const safeUser = user ? {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone ? user.phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3') : null,
        role_id: user.role_id
      } : null;
      
      memoryStorage.user = safeUser;
      
      // Persist user in sessionStorage
      if (safeUser) {
        sessionStorage.setItem('customerUser', JSON.stringify(safeUser));
      } else {
        sessionStorage.removeItem('customerUser');
      }
    } catch (e) {
      console.error('Error setting user:', e);
    }
  },
  
  getUser: () => {
    try {
      if (memoryStorage.user) {
        return memoryStorage.user;
      }
      
      // Try to restore user from sessionStorage
      const userJson = sessionStorage.getItem('customerUser');
      if (userJson) {
        try {
          const user = JSON.parse(userJson);
          memoryStorage.user = user;
          return user;
        } catch (e) {
          console.error('Error parsing user from storage:', e);
          sessionStorage.removeItem('customerUser');
        }
      }
      return null;
    } catch (e) {
      console.error('Error getting user:', e);
      return null;
    }
  },
  
  clearAuth: () => {
    try {
      // Clear memory storage
      memoryStorage.token = null;
      memoryStorage.user = null;
      
      // Clear all storage
      sessionStorage.removeItem('customerToken');
      sessionStorage.removeItem('customerUser');
      secureCookie.deleteCookie('customerToken');
      secureCookie.deleteCookie('customerUser');
    } catch (e) {
      console.error('Error clearing auth:', e);
    }
  },
  
  // Initialize auth state from storage
  initAuth: async () => {
    try {
      // First try to get token from session storage
      const token = await secureStorage.getToken();
      if (!token) return null;
      
      // Get user from storage
      const user = secureStorage.getUser();
      
      // Verify token is still valid
      const validToken = await refreshTokenIfNeeded();
      if (!validToken) {
        secureStorage.clearAuth();
        return null;
      }
      
      return {
        token: validToken,
        user: user
      };
    } catch (e) {
      console.error('Error initializing auth:', e);
      secureStorage.clearAuth();
      return null;
    }
  }
};;

// Customer Authentication API functions
export const customerAuthApi = {
  // Customer login
  login: async (email, password) => {
    try {
      const response = await fetch(customerAuthEndpoints.login, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Create enhanced error object with status and response data
        const error = new Error(data.message || data.detail || 'Login failed');
        error.status = response.status;
        error.data = data;
        error.type = 'login_error';
        throw error;
      }

      // Store token and user data securely
      if (data.token) {
        secureStorage.setToken(data.token);
        secureStorage.setUser(data.user);
      }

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

  // Customer registration (2-step process)
  registerStep1: async (email, password, phoneNumber) => {
    try {
      const response = await fetch(customerAuthEndpoints.registerStep1, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          phone: phoneNumber
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration step 1 failed');
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  registerStep2: async (step1Data, step2Data) => {
    try {
      // Convert frontend field names to backend field names
      const backendStep2Data = {
        first_name: step2Data.firstName,
        middle_name: step2Data.middleName,
        last_name: step2Data.lastName,
        address: step2Data.completeAddress || step2Data.address,
        gender: step2Data.gender,
        birthday: step2Data.birthday,
        user_type: 'customer',
        role_id: 1 // Customer role (corrected from 2 to 1)
      };

      const response = await fetch(customerAuthEndpoints.registerStep2, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          step1_data: step1Data,
          step2_data: backendStep2Data
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration step 2 failed');
      }

      // Store token and user data securely if registration includes login
      if (data.token) {
        secureStorage.setToken(data.token);
        secureStorage.setUser(data.user);
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  // Complete registration in one call (alternative)
  register: async (userData) => {
    try {
      // Convert frontend field names to backend field names
      const backendUserData = {
        first_name: userData.firstName,
        middle_name: userData.middleName,
        last_name: userData.lastName,
        email: userData.email,
        phone: userData.phone || userData.phoneNumber,
        address: userData.completeAddress || userData.address,
        gender: userData.gender,
        birthday: userData.birthday,
        password: userData.password,
        confirm_password: userData.password, // Use same password for confirmation
        user_type: 'customer',
        role_id: 1 // Customer role (corrected from 2 to 1)
      };

      const response = await fetch(customerAuthEndpoints.register, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendUserData),
      });

      // Check if response is JSON before parsing
      const contentType = response.headers.get('content-type');
      
      let data;
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        // If not JSON, get text and throw error
        const text = await response.text();
        throw new Error(`Server error: ${response.status}`);
      }

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Store token and user data securely if registration includes login
      if (data.token) {
        secureStorage.setToken(data.token);
        secureStorage.setUser(data.user);
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  // Get current customer info
  getCurrentUser: async () => {
    try {
      const token = secureStorage.getToken();
      if (!token) {
        return null;
      }

      const response = await fetch(customerAuthEndpoints.profile, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // Token is invalid, remove it
        secureStorage.clearAuth();
        return null;
      }

      return await response.json();
    } catch (error) {
      return null;
    }
  },

  // Update customer profile
  updateProfile: async (profileData) => {
    try {
      const token = secureStorage.getToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(customerAuthEndpoints.updateProfile, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Profile update failed');
      }

      // Update stored user data securely
      const currentUser = secureStorage.getUser();
      if (currentUser) {
        const updatedUser = { ...currentUser, ...data };
        secureStorage.setUser(updatedUser);
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  // Logout
  logout: async () => {
    try {
      const token = secureStorage.getToken();
      if (token) {
        await fetch(customerAuthEndpoints.logout, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      // Silently handle logout errors
    } finally {
      // Always clear secure storage
      secureStorage.clearAuth();
    }
  },

  // Refresh token
  refreshToken: async () => {
    try {
      const token = secureStorage.getToken();
      if (!token) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(customerAuthEndpoints.refreshToken, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      secureStorage.setToken(data.token);
      return data.token;
    } catch (error) {
      throw error;
    }
  }
};

// API client with automatic token refresh
const createApiClient = () => {
  const client = async (url, options = {}) => {
    const token = await secureStorage.getToken();
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include' // Important for httpOnly cookies
      });

      // If unauthorized, try to refresh token and retry
      if (response.status === 401) {
        const newToken = await refreshTokenIfNeeded();
        if (newToken) {
          headers['Authorization'] = `Bearer ${newToken}`;
          return fetch(url, {
            ...options,
            headers,
            credentials: 'include'
          });
        }
        secureStorage.clearAuth();
        window.location.href = '/login';
        return response;
      }

      return response;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  };

  return client;
};

// Customer authentication utilities
export const customerAuthUtils = {
  // Check if customer is authenticated
  isAuthenticated: async () => {
    const token = await secureStorage.getToken();
    if (!token) return false;
    
    try {
      const tokenParts = token.split('.');
      if (tokenParts.length !== 3) return false;
      
      const payload = JSON.parse(atob(tokenParts[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Check if token is expired
      if (currentTime >= payload.exp) {
        // Try to refresh the token
        const newToken = await refreshTokenIfNeeded();
        return !!newToken;
      }
      
      return true;
    } catch (e) {
      console.error('Auth check error:', e);
      return false;
    }
  },

  // Get authentication token
  getToken: async () => {
    const token = await secureStorage.getToken();
    if (!token) return null;
    
    // Verify token format
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      console.error('Invalid token format');
      secureStorage.clearAuth();
      return null;
    }
    
    return token;
  },

  // Set authentication token
  setToken: (token) => {
    secureStorage.setToken(token);
  },

  // Get stored user data
  getUser: () => {
    return secureStorage.getUser();
  },

  // Set user data
  setUser: (user) => {
    secureStorage.setUser(user);
  },

  // Clear authentication data
  clearAuth: () => {
    secureStorage.clearAuth();
  },

  // Get authorization headers
  getAuthHeaders: async () => {
    const token = await secureStorage.getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  },

  // Handle authentication errors
  handleAuthError: (error) => {
    console.error('Auth error:', error);
    customerAuthUtils.clearAuth();
    
    // Redirect to login if in browser
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },

  // Initialize auth state (call this when app loads)
  initialize: async () => {
    return await secureStorage.initAuth();
  },

  // Validate email format
  validateEmail: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  // Validate password strength
  validatePassword: (password) => {
    const requirements = {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    return {
      isValid: Object.values(requirements).every(Boolean),
      requirements
    };
  },

  // Validate phone number (Philippine format)
  validatePhone: (phone) => {
    if (!phone) return false;
    const cleanPhone = phone.replace(/\D/g, '');
    const phoneRegex = /^09\d{9}$/;
    return phoneRegex.test(cleanPhone);
  }
};

// Create API client instance
export const apiClient = createApiClient();

// Protected fetch wrapper for customer API calls
export const customerAuthenticatedFetch = async (url, options = {}) => {
  // Get the latest auth token for each request
  const token = await customerAuthUtils.getToken();
  
  if (!token) {
    console.error('No authentication token available');
    secureStorage.clearAuth();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    throw new Error('Authentication required');
  }
  
  // Verify token is valid
  const tokenParts = token.split('.');
  if (tokenParts.length !== 3) {
    console.error('Invalid token format');
    secureStorage.clearAuth();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    throw new Error('Invalid authentication token');
  }
  
  // Set up default headers
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...(options.headers || {}) // Allow overriding headers
  };
  
  try {
    let response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include' // Important for httpOnly cookies
    });
    
    // If unauthorized, try to refresh token once
    if (response.status === 401) {
      console.log('Received 401, attempting token refresh...');
      const newToken = await refreshTokenIfNeeded();
      
      if (newToken && newToken !== token) {
        // Retry with new token
        headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(url, {
          ...options,
          headers,
          credentials: 'include'
        });
      } else {
        // If refresh failed, clear auth and redirect
        secureStorage.clearAuth();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        throw new Error('Session expired. Please log in again.');
      }
    }
    
    return response;
  } catch (error) {
    console.error('API request failed:', error);
    if (error.message.includes('Failed to fetch')) {
      throw new Error('Unable to connect to the server. Please check your internet connection.');
    }
    throw error;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include' // Important for including cookies if using session-based auth
    });
    
    // Handle authentication errors
    if (response.status === 401) {
      // Clear auth and redirect to login on 401
      customerAuthUtils.clearAuth();
      if (window.location.pathname !== '/customer/login') {
        window.location.href = '/customer/login';
      }
      throw new Error('Session expired. Please log in again.');
    }
    
    // Handle other error statuses
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.detail || 'An error occurred');
      error.status = response.status;
      error.data = errorData;
      throw error;
    }
    
    return response;
  } catch (error) {
    console.error('API request failed:', error);
    
    // Don't show error if we're already on the login page
    if (window.location.pathname !== '/customer/login') {
      // You might want to show a toast or error message here
      console.error('API Error:', error.message);
    }
    
    throw error;
  }
};

export default {
  customerAuthEndpoints,
  customerAuthApi,
  customerAuthUtils,
  customerAuthenticatedFetch,
  secureStorage,
};

// Initialize auth state when the module loads
(async () => {
  try {
    await secureStorage.initAuth();
  } catch (e) {
    console.error('Failed to initialize auth state:', e);
  }
})();
