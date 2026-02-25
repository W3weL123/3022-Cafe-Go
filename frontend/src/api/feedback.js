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

// Feedback API
export const feedbackApi = {
  // Get order feedback
  getOrderFeedback: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback/orders/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching order feedback:', error);
      throw error;
    }
  },

  // Get product reviews
  getProductReviews: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback/products/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching product reviews:', error);
      throw error;
    }
  },

  // Get customer feedback
  getCustomerFeedback: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback/customer/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching customer feedback:', error);
      throw error;
    }
  },

  // Get all feedback (combined)
  getAllFeedback: async () => {
    try {
      const [orderFeedback, productReviews, customerFeedback] = await Promise.allSettled([
        feedbackApi.getOrderFeedback(),
        feedbackApi.getProductReviews(),
        feedbackApi.getCustomerFeedback()
      ]);

      const feedbacks = [];
      
      if (orderFeedback.status === 'fulfilled') {
        feedbacks.push(...orderFeedback.value.map(item => ({ ...item, type: 'order' })));
      }
      
      if (productReviews.status === 'fulfilled') {
        feedbacks.push(...productReviews.value.map(item => ({ ...item, type: 'product' })));
      }
      
      if (customerFeedback.status === 'fulfilled') {
        feedbacks.push(...customerFeedback.value.map(item => ({ ...item, type: 'general' })));
      }

      return feedbacks;
    } catch (error) {
      console.error('Error fetching all feedback:', error);
      throw error;
    }
  },

  // Get feedback replies
  getFeedbackReplies: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback/replies/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching feedback replies:', error);
      throw error;
    }
  },

  // Get product review responses
  getProductReviewResponses: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback/product-responses/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching product review responses:', error);
      throw error;
    }
  },

  // Create feedback reply
  createFeedbackReply: async (replyData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback/replies/create/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(replyData),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error creating feedback reply:', error);
      throw error;
    }
  },

  // Create product review response
  createProductReviewResponse: async (responseData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback/product-responses/create/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(responseData),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error creating product review response:', error);
      throw error;
    }
  },

  // Get feedback by ID
  getFeedbackById: async (feedbackId) => {
    try {
      // This would need to be implemented in the backend
      // For now, we'll search through the existing feedback
      const allFeedback = await feedbackApi.getAllFeedback();
      return allFeedback.find(item => item.feedback_id === feedbackId);
    } catch (error) {
      console.error('Error fetching feedback by ID:', error);
      throw error;
    }
  },

  // Update feedback status
  updateFeedbackStatus: async (feedbackId, status) => {
    try {
      // This would need to be implemented in the backend
      console.log(`Update feedback ${feedbackId} status to ${status}`);
      return { success: true };
    } catch (error) {
      console.error('Error updating feedback status:', error);
      throw error;
    }
  },
};

// Utility functions for feedback management
export const feedbackUtils = {
  // Get sentiment based on rating
  getSentiment: (rating) => {
    if (rating >= 4) return 'positive';
    if (rating === 3) return 'neutral';
    return 'negative';
  },

  // Get sentiment color based on theme
  getSentimentColor: (sentiment, theme) => {
    switch (sentiment) {
      case 'positive':
        return theme.colors.status.success;
      case 'negative':
        return theme.colors.status.error;
      case 'neutral':
        return theme.colors.status.warning;
      default:
        return theme.colors.text.secondary;
    }
  },

  // Get sentiment icon
  getSentimentIcon: (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return '😊';
      case 'negative':
        return '😞';
      case 'neutral':
        return '😐';
      default:
        return '📝';
    }
  },

  // Get rating stars display
  getRatingStars: (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push('⭐');
      } else {
        stars.push('☆');
      }
    }
    return stars.join('');
  },

  // Filter feedback by sentiment
  filterBySentiment: (feedbacks, filter) => {
    if (filter === 'all') return feedbacks;
    
    return feedbacks.filter(feedback => {
      const sentiment = feedbackUtils.getSentiment(feedback.rating);
      return sentiment === filter;
    });
  },

  // Search feedback
  searchFeedback: (feedbacks, searchTerm) => {
    if (!searchTerm) return feedbacks;
    
    const lowerSearchTerm = searchTerm.toLowerCase();
    return feedbacks.filter(feedback => 
      feedback.customer_name?.toLowerCase().includes(lowerSearchTerm) ||
      feedback.comment?.toLowerCase().includes(lowerSearchTerm) ||
      feedback.feedback_id?.toString().includes(lowerSearchTerm)
    );
  },

  // Group feedback by type
  groupByType: (feedbacks) => {
    const grouped = {
      order: [],
      product: [],
      general: []
    };
    
    feedbacks.forEach(feedback => {
      const type = feedback.type || 'general';
      if (grouped[type]) {
        grouped[type].push(feedback);
      }
    });
    
    return grouped;
  },

  // Get feedback statistics
  getFeedbackStats: (feedbacks) => {
    const total = feedbacks.length;
    const positive = feedbacks.filter(f => feedbackUtils.getSentiment(f.rating) === 'positive').length;
    const negative = feedbacks.filter(f => feedbackUtils.getSentiment(f.rating) === 'negative').length;
    const neutral = feedbacks.filter(f => feedbackUtils.getSentiment(f.rating) === 'neutral').length;
    
    const averageRating = feedbacks.length > 0 
      ? feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.length 
      : 0;

    return {
      total,
      positive,
      negative,
      neutral,
      averageRating: averageRating.toFixed(1),
      positivePercentage: total > 0 ? (positive / total * 100).toFixed(1) : 0,
      negativePercentage: total > 0 ? (negative / total * 100).toFixed(1) : 0
    };
  },

  // Format feedback data for display
  formatFeedbackData: (feedback) => {
    return {
      ...feedback,
      sentiment: feedbackUtils.getSentiment(feedback.rating),
      sentimentColor: feedbackUtils.getSentimentColor(feedbackUtils.getSentiment(feedback.rating)),
      sentimentIcon: feedbackUtils.getSentimentIcon(feedbackUtils.getSentiment(feedback.rating)),
      ratingStars: feedbackUtils.getRatingStars(feedback.rating),
      formattedDate: feedback.created_at ? new Date(feedback.created_at).toLocaleDateString() : 'Unknown',
      formattedTime: feedback.created_at ? new Date(feedback.created_at).toLocaleTimeString() : 'Unknown'
    };
  },

  // Validate feedback reply
  validateReply: (replyText) => {
    const errors = [];
    
    if (!replyText || replyText.trim() === '') {
      errors.push('Reply text is required');
    }
    
    if (replyText.length > 1000) {
      errors.push('Reply must be less than 1000 characters');
    }
    
    return errors;
  },

  // Format reply data for API
  formatReplyData: (replyText, feedbackId) => {
    return {
      feedback_id: feedbackId,
      reply: replyText.trim()
    };
  },

  // Get feedback type label
  getTypeLabel: (type) => {
    const labels = {
      'order': 'Order Feedback',
      'product': 'Product Review',
      'general': 'Customer Feedback'
    };
    return labels[type] || 'Feedback';
  },

  // Get feedback type icon
  getTypeIcon: (type) => {
    const icons = {
      'order': '📋',
      'product': '🛍️',
      'general': '💬'
    };
    return icons[type] || '📝';
  },

  // Sort feedback by different criteria
  sortFeedback: (feedbacks, sortBy = 'date', order = 'desc') => {
    return [...feedbacks].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.created_at) - new Date(b.created_at);
          break;
        case 'rating':
          comparison = (a.rating || 0) - (b.rating || 0);
          break;
        case 'customer':
          comparison = (a.customer_name || '').localeCompare(b.customer_name || '');
          break;
        case 'sentiment':
          comparison = feedbackUtils.getSentiment(a.rating).localeCompare(feedbackUtils.getSentiment(b.rating));
          break;
        default:
          comparison = 0;
      }
      
      return order === 'desc' ? -comparison : comparison;
    });
  },

  // Get recent feedback
  getRecentFeedback: (feedbacks, limit = 10) => {
    return feedbackUtils.sortFeedback(feedbacks, 'date', 'desc').slice(0, limit);
  },

  // Check if feedback has replies
  hasReplies: (feedback, replies) => {
    return replies.some(reply => reply.feedback_id === feedback.feedback_id);
  },

  // Get replies for feedback
  getFeedbackReplies: (feedbackId, replies) => {
    return replies.filter(reply => reply.feedback_id === feedbackId);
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
};
