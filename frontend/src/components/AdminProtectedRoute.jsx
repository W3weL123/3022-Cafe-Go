import React from 'react';
import { Navigate } from 'react-router-dom';
import { authUtils } from '../api';

const AdminProtectedRoute = ({ children }) => {
  // Check if user is authenticated
  if (!authUtils.isAuthenticated()) {
    // Redirect to admin login if not authenticated
    return <Navigate to="/admin/login" replace />;
  }

  // Optional: Additional token validation
  const token = authUtils.getToken();
  if (!authUtils.validateToken(token)) {
    authUtils.removeToken();
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default AdminProtectedRoute;
