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

// Dashboard API
export const dashboardApi = {
  // Get dashboard statistics
  getDashboardStats: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/stats/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  },
};

// Utility functions for dashboard management
export const dashboardUtils = {
  // Format dashboard stats for display
  formatStatsData: (data) => {
    return [
      { 
        title: 'Total Orders', 
        value: data.total_orders?.toString() || '0', 
        icon: '⊞',
        color: 'blue'
      },
      { 
        title: 'Sales Today', 
        value: `P${(data.sales_today || 0).toFixed(2)}`, 
        icon: '◈',
        color: 'green'
      },
      { 
        title: 'Pending Orders', 
        value: data.pending_orders?.toString() || '0', 
        icon: '⧗',
        color: 'orange'
      },
      { 
        title: 'Completed Orders', 
        value: data.completed_orders?.toString() || '0', 
        icon: '✓',
        color: 'green'
      },
      { 
        title: 'Canceled Orders', 
        value: data.canceled_orders?.toString() || '0', 
        icon: '✕',
        color: 'red'
      },
    ];
  },

  // Get trend indicator based on change
  getTrendIndicator: (change) => {
    if (change > 0) return { icon: '↑', color: 'green' };
    if (change < 0) return { icon: '↓', color: 'red' };
    return { icon: '→', color: 'gray' };
  },

  // Format percentage change
  formatPercentageChange: (change) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(1)}%`;
  },

  // Get status color for dashboard items
  getStatusColor: (status, theme) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'completed':
      case 'success':
        return theme.colors.status.success;
      case 'pending':
      case 'processing':
        return theme.colors.status.warning;
      case 'inactive':
      case 'cancelled':
      case 'error':
        return theme.colors.status.error;
      default:
        return theme.colors.text.secondary;
    }
  },

  // Calculate percentage change
  calculatePercentageChange: (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous * 100);
  },

  // Format currency
  formatCurrency: (amount) => {
    return `P${parseFloat(amount).toFixed(2)}`;
  },

  // Get card style based on status
  getCardStyle: (status, theme) => {
    const baseStyle = {
      padding: '20px',
      borderRadius: theme.borderRadius.md,
      boxShadow: theme.shadows.sm,
      transition: 'all 0.3s ease',
      cursor: 'pointer',
    };

    const statusColors = {
      success: { borderLeft: `4px solid ${theme.colors.status.success}` },
      warning: { borderLeft: `4px solid ${theme.colors.status.warning}` },
      error: { borderLeft: `4px solid ${theme.colors.status.error}` },
      info: { borderLeft: `4px solid ${theme.colors.status.info}` },
    };

    return {
      ...baseStyle,
      ...statusColors[status] || statusColors.info,
    };
  },

  // Get icon for metric type
  getMetricIcon: (metricType) => {
    const icons = {
      orders: '⊞',
      sales: '◈',
      revenue: '💰',
      customers: '👥',
      products: '📦',
      inventory: '📊',
      pending: '⧗',
      completed: '✓',
      cancelled: '✕',
      active: '🟢',
      inactive: '🔴',
    };
    return icons[metricType] || '📊';
  },

  // Format large numbers
  formatLargeNumber: (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  },

  // Get time-based greeting
  getTimeGreeting: () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  },
};
