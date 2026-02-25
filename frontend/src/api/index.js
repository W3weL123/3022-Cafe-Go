// Central API exports

// Authentication module
export { 
  authEndpoints, 
  authApi, 
  authUtils, 
  createAuthContext, 
  withAuth, 
  authenticatedFetch 
} from './auth';

// Import other API modules (these should be updated to follow the same pattern)
// For now, we'll just re-export what exists
export * from './dashboard';
export * from './menu';
export * from './orders';
export * from './sales';
export * from './inventory';
export * from './announcements';
export * from './feedback';
export * from './notifications';
export * from './cart';

// Base API configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Generic API utility for making authenticated requests
export const apiRequest = async (endpoint, options = {}) => {
  const { authenticatedFetch } = await import('./auth');
  
  const url = `${API_BASE_URL}${endpoint}`;
  return authenticatedFetch(url, options);
};
