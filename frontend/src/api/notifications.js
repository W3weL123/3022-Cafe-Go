const API_BASE_URL = 'http://localhost:8000/api';

// Get auth token from localStorage
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
  };
  
  // Add authorization header only if token exists
  if (token) {
    headers['Authorization'] = `Token ${token}`;
  }
  
  return headers;
};

// Handle API errors
const handleApiError = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// Notifications API
export const notificationsApi = {
  // Get all notifications
  getNotifications: async (filters = {}) => {
    try {
      const { read = null, type = null, limit = null } = filters;
      const params = new URLSearchParams();
      if (read !== null) params.append('read', read);
      if (type) params.append('type', type);
      if (limit) params.append('limit', limit);
      
      const response = await fetch(`${API_BASE_URL}/notifications/?${params}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },

  // Get unread notifications count
  getUnreadCount: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/unread-count/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching unread count:', error);
      throw error;
    }
  },

  // Get notification by ID
  getNotificationById: async (notificationId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching notification details:', error);
      throw error;
    }
  },

  // Mark notification as read
  markAsRead: async (notificationId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/mark-read/`, {
        method: 'PUT',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/mark-all-read/`, {
        method: 'PUT',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  },

  // Delete notification
  deleteNotification: async (notificationId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  },

  // Create notification (for admin use)
  createNotification: async (notificationData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/create/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(notificationData),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  },

  // Get notification types
  getNotificationTypes: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/types/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching notification types:', error);
      throw error;
    }
  },

  // Get notification statistics
  getNotificationStats: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/stats/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching notification stats:', error);
      throw error;
    }
  },
};

// Utility functions for notification management
export const notificationUtils = {
  // Get notification type icon
  getNotificationIcon: (type) => {
    const icons = {
      'order': '📋',
      'payment': '💳',
      'inventory': '📦',
      'announcement': '📢',
      'system': '⚙️',
      'user': '👤',
      'feedback': '💬',
      'reminder': '⏰',
      'warning': '⚠️',
      'error': '❌',
      'success': '✅',
      'info': 'ℹ️',
      'promotion': '🎉',
      'delivery': '🚚',
      'review': '⭐',
      'message': '💬',
      'alert': '🔔'
    };
    return icons[type] || '📢';
  },

  // Get notification type color based on theme
  getNotificationColor: (type, theme) => {
    const colors = {
      'order': theme.colors.info,
      'payment': theme.colors.success,
      'inventory': theme.colors.warning,
      'announcement': theme.colors.primary,
      'system': theme.colors.secondary,
      'user': theme.colors.info,
      'feedback': theme.colors.info,
      'reminder': theme.colors.warning,
      'warning': theme.colors.error,
      'error': theme.colors.error,
      'success': theme.colors.success,
      'info': theme.colors.info,
      'promotion': theme.colors.success,
      'delivery': theme.colors.info,
      'review': theme.colors.warning,
      'message': theme.colors.info,
      'alert': theme.colors.warning
    };
    return colors[type] || theme.colors.info;
  },

  // Get priority level
  getPriority: (priority) => {
    const levels = {
      'high': 3,
      'medium': 2,
      'low': 1,
      'urgent': 4,
      'normal': 2
    };
    return levels[priority] || 2;
  },

  // Get priority color
  getPriorityColor: (priority, theme) => {
    switch (priority) {
      case 'urgent':
        return theme.colors.error;
      case 'high':
        return theme.colors.warning;
      case 'medium':
        return theme.colors.info;
      case 'low':
        return theme.colors.success;
      case 'normal':
        return theme.colors.info;
      default:
        return theme.colors.secondary;
    }
  },

  // Get priority icon
  getPriorityIcon: (priority) => {
    const icons = {
      'urgent': '🔴',
      'high': '🟠',
      'medium': '🟡',
      'low': '🟢',
      'normal': '🔵'
    };
    return icons[priority] || '🔵';
  },

  // Format notification for display
  formatNotification: (notification) => {
    return {
      ...notification,
      icon: notificationUtils.getNotificationIcon(notification.type),
      color: notificationUtils.getNotificationColor(notification.type),
      priorityColor: notificationUtils.getPriorityColor(notification.priority),
      priorityIcon: notificationUtils.getPriorityIcon(notification.priority),
      formattedTime: notificationUtils.formatTime(notification.created_at),
      formattedDate: notificationUtils.formatDate(notification.created_at),
      isRecent: notificationUtils.isRecent(notification.created_at),
      timeAgo: notificationUtils.getTimeAgo(notification.created_at)
    };
  },

  // Format time for display
  formatTime: (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  },

  // Format date for display
  formatDate: (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  },

  // Get time ago string
  getTimeAgo: (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffDays / 365)} year${Math.floor(diffDays / 365) > 1 ? 's' : ''} ago`;
  },

  // Check if notification is recent (within last 24 hours)
  isRecent: (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    return diffTime < (1000 * 60 * 60 * 24); // Less than 24 hours
  },

  // Sort notifications by priority and date
  sortNotifications: (notifications) => {
    return [...notifications].sort((a, b) => {
      // First sort by priority (higher priority first)
      const priorityA = notificationUtils.getPriority(a.priority || 'normal');
      const priorityB = notificationUtils.getPriority(b.priority || 'normal');
      
      if (priorityA !== priorityB) {
        return priorityB - priorityA;
      }
      
      // Then sort by date (newer first)
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return dateB - dateA;
    });
  },

  // Filter notifications
  filterNotifications: (notifications, filters) => {
    const { read = null, type = null, search = '', dateRange = null } = filters;
    
    return notifications.filter(notification => {
      // Read filter
      if (read !== null) {
        if (read && notification.is_read) return false;
        if (!read && !notification.is_read) return false;
      }
      
      // Type filter
      if (type && notification.type !== type) return false;
      
      // Search filter
      if (search) {
        const searchLower = search.toLowerCase();
        const matchesSearch = notification.title?.toLowerCase().includes(searchLower) ||
          notification.message?.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }
      
      // Date range filter
      if (dateRange && notification.created_at) {
        const notificationDate = new Date(notification.created_at);
        const startDate = new Date(dateRange.start);
        const endDate = new Date(dateRange.end);
        
        if (notificationDate < startDate || notificationDate > endDate) return false;
      }
      
      return true;
    });
  },

  // Group notifications by type
  groupByType: (notifications) => {
    const grouped = {};
    
    notifications.forEach(notification => {
      const type = notification.type || 'general';
      if (!grouped[type]) {
        grouped[type] = [];
      }
      grouped[type].push(notification);
    });
    
    return grouped;
  },

  // Get notification statistics
  getNotificationStats: (notifications) => {
    const total = notifications.length;
    const unread = notifications.filter(n => !n.is_read).length;
    const read = total - unread;
    
    // Group by type
    const typeStats = {};
    notifications.forEach(notification => {
      const type = notification.type || 'general';
      typeStats[type] = (typeStats[type] || 0) + 1;
    });
    
    // Group by priority
    const priorityStats = {
      urgent: notifications.filter(n => n.priority === 'urgent').length,
      high: notifications.filter(n => n.priority === 'high').length,
      medium: notifications.filter(n => n.priority === 'medium' || n.priority === 'normal').length,
      low: notifications.filter(n => n.priority === 'low').length
    };
    
    return {
      total,
      unread,
      read,
      unreadPercentage: total > 0 ? (unread / total * 100).toFixed(1) : 0,
      typeStats,
      priorityStats
    };
  },

  // Get notification settings
  getNotificationSettings: () => {
    return {
      autoRefresh: true,
      refreshInterval: 30000, // 30 seconds
      maxNotifications: 50,
      soundEnabled: true,
      desktopNotifications: false,
      groupByType: false,
      showTimestamps: true,
      showPriority: true,
      expireAfter: 30 // days
    };
  },

  // Validate notification data
  validateNotification: (notificationData) => {
    const errors = [];
    
    if (!notificationData.title || notificationData.title.trim() === '') {
      errors.push('Title is required');
    }
    
    if (!notificationData.message || notificationData.message.trim() === '') {
      errors.push('Message is required');
    }
    
    if (notificationData.title && notificationData.title.length > 200) {
      errors.push('Title must be less than 200 characters');
    }
    
    if (notificationData.message && notificationData.message.length > 1000) {
      errors.push('Message must be less than 1000 characters');
    }
    
    return errors;
  },

  // Format notification data for API
  formatNotificationData: (formData) => {
    return {
      title: formData.title,
      message: formData.message,
      type: formData.type || 'general',
      priority: formData.priority || 'normal',
      user_id: formData.user_id || null,
      expires_at: formData.expires_at || null
    };
  },

  // Get notification summary
  getNotificationSummary: (notifications) => {
    const unread = notifications.filter(n => !n.is_read);
    const urgent = notifications.filter(n => n.priority === 'urgent' && !n.is_read);
    
    if (urgent.length > 0) {
      return `${urgent.length} urgent notification${urgent.length > 1 ? 's' : ''}`;
    } else if (unread.length > 0) {
      return `${unread.length} unread notification${unread.length > 1 ? 's' : ''}`;
    } else {
      return 'No new notifications';
    }
  },

  // Check if notification should be highlighted
  shouldHighlight: (notification) => {
    return !notification.is_read || 
           notification.priority === 'urgent' || 
           notification.priority === 'high' ||
           notificationUtils.isRecent(notification.created_at);
  },

  // Get notification badge color
  getBadgeColor: (unreadCount, theme) => {
    if (unreadCount === 0) return theme.colors.text.muted;
    if (unreadCount > 10) return theme.colors.error;
    if (unreadCount > 5) return theme.colors.warning;
    return theme.colors.info;
  },

  // Truncate text for display
  truncateText: (text, maxLength = 50) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  },
};
