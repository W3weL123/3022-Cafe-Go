const API_BASE_URL = 'http://localhost:8000/api';

// Get auth token from localStorage
const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Token ${token}`,
  };
};

// Handle API errors
const handleApiError = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// Orders API
export const ordersApi = {
  // Get all orders with optional filtering
  getOrders: async (filters = {}) => {
    const { status = 'exclude-completed', search = '' } = filters;
    const params = new URLSearchParams({ status, search });
    
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/orders/?${params}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  },

  // Get order details by ID
  getOrderById: async (orderId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/orders/${orderId}/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching order details:', error);
      throw error;
    }
  },

  // Update order status
  updateOrderStatus: async (orderId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/orders/${orderId}/status/`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  },

  // Alternative update order status endpoint (used in OrderQueue)
  updateOrderStatusAlt: async (orderId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/orders/${orderId}/update-status/`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  },

  // Create new order
  createOrder: async (orderData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/orders/create/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(orderData),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },

  // Get order queue
  getOrderQueue: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/orders/queue/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching order queue:', error);
      throw error;
    }
  },

  // Get order history
  getOrderHistory: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/orders/history/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching order history:', error);
      throw error;
    }
  },
};

// Menu API (needed for order creation)
export const menuApi = {
  // Get all menu items
  getMenuItems: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/items/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      throw error;
    }
  },
};

// Utility functions for order management
export const orderUtils = {
  // Calculate order total
  calculateTotal: (items) => {
    return items.reduce((total, item) => total + (item.subtotal || 0), 0);
  },

  // Get status color based on theme
  getStatusColor: (status, theme) => {
    switch (status) {
      case 'Pending':
        return theme.colors.status.warning;
      case 'Confirmed':
        return theme.colors.status.info;
      case 'Preparing':
        return theme.colors.status.info;
      case 'Ready for Pickup/Delivery':
        return theme.colors.status.success;
      case 'Ready for claim':
        return theme.colors.status.success;
      case 'Out for Delivery':
        return theme.colors.status.info;
      case 'Delivered/Completed':
        return theme.colors.status.success;
      case 'Cancelled':
        return theme.colors.status.error;
      case 'Refunded':
        return theme.colors.status.error;
      default:
        return theme.colors.text.secondary;
    }
  },

  // Format order data for API
  formatOrderData: (orderData) => {
    return {
      customer_name: orderData.customerName,
      order_type: orderData.orderType,
      delivery_address: orderData.orderType === 'Delivery' ? orderData.deliveryAddress : null,
      items: orderData.items.map(item => ({
        item_id: item.item_id,
        quantity: item.quantity
      })),
      total_amount: orderUtils.calculateTotal(orderData.items)
    };
  },
};
