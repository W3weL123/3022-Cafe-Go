import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Admin Pages
import AdminLogin from '../pages/admin/AdminLogin';
import AdminDashboard from '../pages/admin/AdminDashboard';
import Menu from '../pages/admin/Menu';
import Order from '../pages/admin/Order';
import OrderQueue from '../pages/admin/OrderQueue';
import OrderHistory from '../pages/admin/OrderHistory';
import Sales from '../pages/admin/Sales';
import Inventory from '../pages/admin/Inventory';
import Announcement from '../pages/admin/Announcement';
import Feedback from '../pages/admin/Feedback';

// Customer Pages
import CustomerLogin from '../pages/customer/CustomerLogin';
import CustomerRegister from '../pages/customer/CustomerRegister';
import CustomerRegisterStep2 from '../pages/customer/CustomerRegisterStep2';
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import CustomerProfile from '../pages/customer/CustomerProfile';
import CustomerChats from '../pages/customer/CustomerChats';
import AccountSettings from '../pages/customer/AccountSettings';
import Cart from '../pages/customer/Cart';

// Protected Route Components
import AdminProtectedRoute from '../components/AdminProtectedRoute';
import CustomerProtectedRoute from '../components/CustomerProtectedRoute';

// Staff Pages (if they exist)
// import StaffLogin from '../pages/staff/StaffLogin';
// import StaffDashboard from '../pages/staff/StaffDashboard';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Default Redirect */}
      <Route path="/" element={<Navigate to="/customer/login" replace />} />
      
      {/* Admin Routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={
        <AdminProtectedRoute>
          <AdminDashboard />
        </AdminProtectedRoute>
      } />
      <Route path="/admin/menu" element={
        <AdminProtectedRoute>
          <Menu />
        </AdminProtectedRoute>
      } />
      <Route path="/admin/orders" element={
        <AdminProtectedRoute>
          <Order />
        </AdminProtectedRoute>
      } />
      <Route path="/admin/order-queue" element={
        <AdminProtectedRoute>
          <OrderQueue />
        </AdminProtectedRoute>
      } />
      <Route path="/admin/order-history" element={
        <AdminProtectedRoute>
          <OrderHistory />
        </AdminProtectedRoute>
      } />
      <Route path="/admin/sales" element={
        <AdminProtectedRoute>
          <Sales />
        </AdminProtectedRoute>
      } />
      <Route path="/admin/inventory" element={
        <AdminProtectedRoute>
          <Inventory />
        </AdminProtectedRoute>
      } />
      <Route path="/admin/announcements" element={
        <AdminProtectedRoute>
          <Announcement />
        </AdminProtectedRoute>
      } />
      <Route path="/admin/feedback" element={
        <AdminProtectedRoute>
          <Feedback />
        </AdminProtectedRoute>
      } />
      
      {/* Customer Routes */}
      <Route path="/customer/login" element={<CustomerLogin />} />
      <Route path="/customer/register" element={<CustomerRegister />} />
      <Route path="/customer/register/step2" element={<CustomerRegisterStep2 />} />
      <Route path="/customer/dashboard" element={<CustomerDashboard />} />
      
      {/* Customer Protected Routes */}
      <Route path="/customer/profile" element={
        <CustomerProtectedRoute>
          <CustomerProfile />
        </CustomerProtectedRoute>
      } />
      <Route path="/customer/chats" element={
        <CustomerProtectedRoute>
          <CustomerChats />
        </CustomerProtectedRoute>
      } />
      <Route path="/customer/settings" element={
        <CustomerProtectedRoute>
          <AccountSettings />
        </CustomerProtectedRoute>
      } />
      <Route path="/customer/cart" element={
        <CustomerProtectedRoute>
          <Cart />
        </CustomerProtectedRoute>
      } />
      <Route path="/customer/track-order" element={
        <CustomerProtectedRoute>
          <CustomerDashboard />
        </CustomerProtectedRoute>
      } />
      <Route path="/customer/about" element={
        <CustomerProtectedRoute>
          <CustomerDashboard />
        </CustomerProtectedRoute>
      } />
      <Route path="/customer/announcements" element={
        <CustomerProtectedRoute>
          <CustomerDashboard />
        </CustomerProtectedRoute>
      } />
      
      {/* Staff Routes (placeholder for future implementation) */}
      {/* <Route path="/staff/login" element={<StaffLogin />} />
      <Route path="/staff/dashboard" element={<StaffDashboard />} /> */}
      
      {/* Catch-all Route */}
      <Route path="*" element={<Navigate to="/customer/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;