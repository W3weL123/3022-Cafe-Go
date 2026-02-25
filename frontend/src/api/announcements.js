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

// Announcements API
export const announcementsApi = {
  // Get all announcements
  getAnnouncements: async (filters = {}) => {
    try {
      const { status = 'all', search = '' } = filters;
      const params = new URLSearchParams();
      if (status !== 'all') params.append('status', status);
      if (search) params.append('search', search);
      
      const response = await fetch(`${API_BASE_URL}/dashboard/announcements/?${params}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching announcements:', error);
      throw error;
    }
  },

  // Get announcement by ID
  getAnnouncementById: async (announcementId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/announcements/${announcementId}/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching announcement details:', error);
      throw error;
    }
  },

  // Create new announcement
  createAnnouncement: async (announcementData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/announcements/create/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(announcementData),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error creating announcement:', error);
      throw error;
    }
  },

  // Update announcement
  updateAnnouncement: async (announcementId, announcementData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/announcements/${announcementId}/update/`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(announcementData),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error updating announcement:', error);
      throw error;
    }
  },

  // Delete announcement
  deleteAnnouncement: async (announcementId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/announcements/${announcementId}/delete/`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error deleting announcement:', error);
      throw error;
    }
  },

  // Get active announcements only
  getActiveAnnouncements: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/announcements/?status=active`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching active announcements:', error);
      throw error;
    }
  },

  // Get expired announcements only
  getExpiredAnnouncements: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/announcements/?status=inactive`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching expired announcements:', error);
      throw error;
    }
  },
};

// Utility functions for announcement management
export const announcementUtils = {
  // Check if announcement is active based on expiration
  isActive: (announcement) => {
    if (!announcement.expires_at) return true; // No expiration means always active
    const now = new Date();
    const expiresAt = new Date(announcement.expires_at);
    return now <= expiresAt;
  },

  // Get status color based on theme
  getStatusColor: (isActive, theme) => {
    return isActive ? theme.colors.status.success : theme.colors.status.error;
  },

  // Get status text
  getStatusText: (isActive) => {
    return isActive ? 'Active' : 'Expired';
  },

  // Get status icon
  getStatusIcon: (isActive) => {
    return isActive ? '🟢' : '🔴';
  },

  // Validate announcement data
  validateAnnouncement: (announcementData) => {
    const errors = [];
    
    if (!announcementData.title || announcementData.title.trim() === '') {
      errors.push('Title is required');
    }
    
    if (!announcementData.content || announcementData.content.trim() === '') {
      errors.push('Content is required');
    }
    
    if (announcementData.duration && (announcementData.duration < 0 || announcementData.duration > 365)) {
      errors.push('Duration must be between 0 and 365 days');
    }
    
    return errors;
  },

  // Format announcement data for API
  formatAnnouncementData: (formData) => {
    return {
      title: formData.title,
      content: formData.content,
      duration: formData.duration ? parseInt(formData.duration) : null
    };
  },

  // Format announcement for display
  formatAnnouncement: (announcement) => {
    return {
      ...announcement,
      isActive: announcementUtils.isActive(announcement),
      statusColor: announcementUtils.getStatusColor(announcementUtils.isActive(announcement)),
      statusText: announcementUtils.getStatusText(announcementUtils.isActive(announcement)),
      statusIcon: announcementUtils.getStatusIcon(announcementUtils.isActive(announcement)),
      formattedDate: announcement.date_posted ? new Date(announcement.date_posted).toLocaleDateString() : 'Unknown',
      formattedTime: announcement.date_posted ? new Date(announcement.date_posted).toLocaleTimeString() : 'Unknown',
      formattedExpiresAt: announcement.expires_at ? new Date(announcement.expires_at).toLocaleDateString() : 'Never',
      daysUntilExpiry: announcementUtils.getDaysUntilExpiry(announcement.expires_at),
      isExpiringSoon: announcementUtils.isExpiringSoon(announcement.expires_at)
    };
  },

  // Calculate days until expiration
  getDaysUntilExpiry: (expiresAt) => {
    if (!expiresAt) return null;
    
    const now = new Date();
    const expires = new Date(expiresAt);
    const diffTime = expires - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  },

  // Check if announcement is expiring soon (within 3 days)
  isExpiringSoon: (expiresAt) => {
    const daysLeft = announcementUtils.getDaysUntilExpiry(expiresAt);
    return daysLeft !== null && daysLeft <= 3 && daysLeft > 0;
  },

  // Get urgency level based on expiration
  getUrgencyLevel: (expiresAt) => {
    const daysLeft = announcementUtils.getDaysUntilExpiry(expiresAt);
    
    if (daysLeft === null) return 'normal';
    if (daysLeft <= 1) return 'urgent';
    if (daysLeft <= 3) return 'warning';
    return 'normal';
  },

  // Get urgency color based on theme
  getUrgencyColor: (urgency, theme) => {
    switch (urgency) {
      case 'urgent':
        return theme.colors.status.error;
      case 'warning':
        return theme.colors.status.warning;
      case 'normal':
        return theme.colors.status.info;
      default:
        return theme.colors.text.secondary;
    }
  },

  // Get urgency icon
  getUrgencyIcon: (urgency) => {
    switch (urgency) {
      case 'urgent':
        return '⚠️';
      case 'warning':
        return '⏰';
      case 'normal':
        return '📅';
      default:
        return '📝';
    }
  },

  // Sort announcements by different criteria
  sortAnnouncements: (announcements, sortBy = 'date', order = 'desc') => {
    return [...announcements].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date_posted) - new Date(b.date_posted);
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'expiry':
          const aExpiry = a.expires_at ? new Date(a.expires_at) : new Date('9999-12-31');
          const bExpiry = b.expires_at ? new Date(b.expires_at) : new Date('9999-12-31');
          comparison = aExpiry - bExpiry;
          break;
        case 'status':
          const aActive = announcementUtils.isActive(a);
          const bActive = announcementUtils.isActive(b);
          comparison = aActive === bActive ? 0 : aActive ? -1 : 1;
          break;
        default:
          comparison = 0;
      }
      
      return order === 'desc' ? -comparison : comparison;
    });
  },

  // Filter announcements
  filterAnnouncements: (announcements, filters) => {
    const { status = 'all', search = '', dateRange = null } = filters;
    
    return announcements.filter(announcement => {
      const isActive = announcementUtils.isActive(announcement);
      
      // Status filter
      if (status === 'active' && !isActive) return false;
      if (status === 'inactive' && isActive) return false;
      
      // Search filter
      if (search) {
        const searchLower = search.toLowerCase();
        const matchesSearch = announcement.title.toLowerCase().includes(searchLower) ||
          announcement.content.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }
      
      // Date range filter
      if (dateRange && announcement.date_posted) {
        const announcementDate = new Date(announcement.date_posted);
        const startDate = new Date(dateRange.start);
        const endDate = new Date(dateRange.end);
        
        if (announcementDate < startDate || announcementDate > endDate) return false;
      }
      
      return true;
    });
  },

  // Search announcements
  searchAnnouncements: (announcements, searchTerm) => {
    if (!searchTerm) return announcements;
    
    const lowerSearchTerm = searchTerm.toLowerCase();
    return announcements.filter(announcement => 
      announcement.title.toLowerCase().includes(lowerSearchTerm) ||
      announcement.content.toLowerCase().includes(lowerSearchTerm)
    );
  },

  // Get announcement statistics
  getAnnouncementStats: (announcements) => {
    const total = announcements.length;
    const active = announcements.filter(a => announcementUtils.isActive(a)).length;
    const expired = total - active;
    
    const expiringSoon = announcements.filter(a => announcementUtils.isExpiringSoon(a.expires_at)).length;
    
    return {
      total,
      active,
      expired,
      expiringSoon,
      activePercentage: total > 0 ? (active / total * 100).toFixed(1) : 0,
      expiredPercentage: total > 0 ? (expired / total * 100).toFixed(1) : 0
    };
  },

  // Get recent announcements
  getRecentAnnouncements: (announcements, limit = 5) => {
    return announcementUtils.sortAnnouncements(announcements, 'date', 'desc').slice(0, limit);
  },

  // Format date for display
  formatDate: (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else if (diffDays < 30) {
      return `${Math.floor(diffDays / 7)} weeks ago`;
    } else if (diffDays < 365) {
      return `${Math.floor(diffDays / 30)} months ago`;
    } else {
      return `${Math.floor(diffDays / 365)} years ago`;
    }
  },

  // Get announcement priority
  getPriority: (announcement) => {
    const urgency = announcementUtils.getUrgencyLevel(announcement.expires_at);
    
    switch (urgency) {
      case 'urgent':
        return 'high';
      case 'warning':
        return 'medium';
      case 'normal':
        return 'low';
      default:
        return 'low';
    }
  },

  // Get priority color
  getPriorityColor: (priority, theme) => {
    switch (priority) {
      case 'high':
        return theme.colors.status.error;
      case 'medium':
        return theme.colors.status.warning;
      case 'low':
        return theme.colors.status.success;
      default:
        return theme.colors.text.secondary;
    }
  },

  // Create announcement summary for notifications
  createSummary: (announcement) => {
    const summary = announcement.content.length > 100 
      ? announcement.content.substring(0, 100) + '...' 
      : announcement.content;
    
    return `${announcement.title}: ${summary}`;
  },

  // Get announcement display settings
  getDisplaySettings: () => {
    return {
      maxPreviewLength: 100,
      showExpiryWarning: true,
      showPostedBy: true,
      showDatePosted: true,
      showExpiryDate: true,
      maxTitleLength: 50
    };
  },
};
