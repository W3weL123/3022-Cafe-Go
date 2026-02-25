import React from 'react';
import { Navigate } from 'react-router-dom';
import { authUtils } from '../api';

const CustomerProtectedRoute = ({ children }) => {
  // Check if user is authenticated
  if (!authUtils.isAuthenticated()) {
    // Redirect to customer login if not authenticated
    return <Navigate to="/customer/login" replace />;
  }

  // Optional: Additional token validation
  const token = authUtils.getToken();
  if (!authUtils.validateToken(token)) {
    authUtils.removeToken();
    return <Navigate to="/customer/login" replace />;
  }

  return children;
};

export default CustomerProtectedRoute;
