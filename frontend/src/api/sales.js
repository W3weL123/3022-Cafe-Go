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

// Sales API
export const salesApi = {
  // Get sales analytics with period filtering
  getSalesAnalytics: async (period = 'today') => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/sales/?period=${period}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching sales analytics:', error);
      throw error;
    }
  },

  // Get sales summary for dashboard
  getSalesSummary: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/sales/?period=today`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching sales summary:', error);
      throw error;
    }
  },

  // Get sales trends for specific period
  getSalesTrends: async (period = 'week') => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/sales/?period=${period}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching sales trends:', error);
      throw error;
    }
  },

  // Get top selling items
  getTopSellingItems: async (limit = 10) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/sales/?period=today`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const data = await handleApiError(response);
      return data.topSellingItems || [];
    } catch (error) {
      console.error('Error fetching top selling items:', error);
      throw error;
    }
  },

  // Get sales by category
  getSalesByCategory: async (period = 'today') => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/sales/?period=${period}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const data = await handleApiError(response);
      return data.salesByCategory || [];
    } catch (error) {
      console.error('Error fetching sales by category:', error);
      throw error;
    }
  },

  // Get daily sales data
  getDailySales: async (days = 30) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/sales/?period=month`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const data = await handleApiError(response);
      return data.dailySales || [];
    } catch (error) {
      console.error('Error fetching daily sales:', error);
      throw error;
    }
  },

  // Get recent orders for sales
  getRecentOrders: async (limit = 5) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/sales/?period=today`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const data = await handleApiError(response);
      return data.recentOrders || [];
    } catch (error) {
      console.error('Error fetching recent orders:', error);
      throw error;
    }
  },
};

// Utility functions for sales management
export const salesUtils = {
  // Format sales data for charts
  formatSalesData: (data) => {
    return {
      todaySales: data.todaySales || 0,
      weeklySales: data.weeklySales || 0,
      monthlySales: data.monthlySales || 0,
      totalOrders: data.totalOrders || 0,
      averageOrderValue: data.averageOrderValue || 0,
      salesChange: data.salesChange || { today: 0, week: 0 },
      ordersChange: data.ordersChange || 0,
      aovChange: data.aovChange || 0
    };
  },

  // Get trend indicator based on change
  getTrendIndicator: (change) => {
    if (change > 0) return { icon: '↑', color: 'green', label: 'up' };
    if (change < 0) return { icon: '↓', color: 'red', label: 'down' };
    return { icon: '→', color: 'gray', label: 'neutral' };
  },

  // Format percentage change for display
  formatPercentageChange: (change) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(1)}%`;
  },

  // Format currency for sales
  formatSalesCurrency: (amount) => {
    return `₱${parseFloat(amount).toFixed(2)}`;
  },

  // Get period label for display
  getPeriodLabel: (period) => {
    const labels = {
      'today': 'Today',
      'week': 'This Week',
      'month': 'This Month',
      'year': 'This Year'
    };
    return labels[period] || period;
  },

  // Calculate sales growth
  calculateGrowth: (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous * 100);
  },

  // Get sales performance level
  getPerformanceLevel: (sales, target) => {
    const percentage = (sales / target) * 100;
    if (percentage >= 100) return 'excellent';
    if (percentage >= 80) return 'good';
    if (percentage >= 60) return 'average';
    return 'below average';
  },

  // Get performance color based on theme
  getPerformanceColor: (level, theme) => {
    switch (level) {
      case 'excellent':
        return theme.colors.status.success;
      case 'good':
        return theme.colors.status.info;
      case 'average':
        return theme.colors.status.warning;
      case 'below average':
        return theme.colors.status.error;
      default:
        return theme.colors.text.secondary;
    }
  },

  // Format chart data for sales trends
  formatChartData: (dailySales) => {
    return dailySales.map(item => ({
      date: new Date(item.date).toLocaleDateString(),
      sales: item.sales,
      orders: item.orders
    }));
  },

  // Get top selling items summary
  getTopItemsSummary: (topSellingItems, limit = 5) => {
    return topSellingItems.slice(0, limit).map(item => ({
      name: item.name,
      quantity: item.quantity_sold,
      revenue: salesUtils.formatSalesCurrency(item.revenue)
    }));
  },

  // Get category sales summary
  getCategorySalesSummary: (salesByCategory) => {
    return salesByCategory.map(category => ({
      category: category.category,
      orders: category.orders,
      revenue: salesUtils.formatSalesCurrency(category.revenue),
      percentage: 0 // Will be calculated based on total
    }));
  },

  // Calculate category percentages
  calculateCategoryPercentages: (salesByCategory) => {
    const totalRevenue = salesByCategory.reduce((sum, cat) => sum + cat.revenue, 0);
    return salesByCategory.map(category => ({
      ...category,
      percentage: totalRevenue > 0 ? (category.revenue / totalRevenue * 100).toFixed(1) : 0
    }));
  },

  // Get sales insights
  getSalesInsights: (salesData) => {
    const insights = [];
    
    if (salesData.salesChange.today > 10) {
      insights.push('Sales are trending up significantly today!');
    } else if (salesData.salesChange.today < -10) {
      insights.push('Sales have decreased today. Consider promotions.');
    }
    
    if (salesData.averageOrderValue < 100) {
      insights.push('Average order value is low. Consider upselling strategies.');
    }
    
    if (salesData.totalOrders > 50) {
      insights.push('High order volume today! Great job!');
    }
    
    return insights;
  },

  // Get sales metrics for dashboard
  getSalesMetrics: (salesData) => {
    return [
      {
        title: 'Today\'s Sales',
        value: salesUtils.formatSalesCurrency(salesData.todaySales),
        change: salesData.salesChange.today,
        icon: '💰'
      },
      {
        title: 'Total Orders',
        value: salesData.totalOrders.toString(),
        change: salesData.ordersChange,
        icon: '📋'
      },
      {
        title: 'Avg Order Value',
        value: salesUtils.formatSalesCurrency(salesData.averageOrderValue),
        change: salesData.aovChange,
        icon: '📊'
      },
      {
        title: 'Weekly Sales',
        value: salesUtils.formatSalesCurrency(salesData.weeklySales),
        change: salesData.salesChange.week,
        icon: '📈'
      }
    ];
  },

  // Format large numbers for display
  formatLargeNumber: (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  },

  // Get sales forecast (simple projection)
  getSalesForecast: (historicalData, days = 7) => {
    if (historicalData.length < 2) return 0;
    
    const recentData = historicalData.slice(-days);
    const total = recentData.reduce((sum, item) => sum + item.sales, 0);
    const average = total / recentData.length;
    
    return Math.round(average);
  },
};
