const API_BASE_URL = 'http://localhost:8000/api';

// Get auth token from localStorage
const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Token ${token}`,
  };
};

// Get customer auth headers (for customer-facing endpoints)
const getCustomerAuthHeaders = () => {
  const token = localStorage.getItem('customerToken');
  const headers = {
    'Content-Type': 'application/json',
  };
  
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

// Menu API
export const menuApi = {
  // Get all menu items (customer-facing - no auth required)
  getMenuItems: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/items/`, {
        method: 'GET',
        headers: getCustomerAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      throw error;
    }
  },

  // Get all menu items (admin version - requires admin auth)
  getAdminMenuItems: async () => {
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

  // Get menu item by ID
  getMenuItemById: async (itemId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/items/${itemId}/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching menu item details:', error);
      throw error;
    }
  },

  // Update menu item
  updateMenuItem: async (itemId, itemData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/items/${itemId}/`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(itemData),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error updating menu item:', error);
      throw error;
    }
  },

  // Create new menu item
  createMenuItem: async (itemData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/items/create/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(itemData),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error creating menu item:', error);
      throw error;
    }
  },

  // Toggle menu item status (activate/deactivate)
  toggleMenuItemStatus: async (itemId, isActive) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/items/${itemId}/`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ is_active: isActive }),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error toggling menu item status:', error);
      throw error;
    }
  },
};

// Inventory API (needed for menu ingredients)
export const inventoryApi = {
  // Get all inventory items
  getInventoryItems: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/inventory/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching inventory items:', error);
      throw error;
    }
  },
};

// Utility functions for menu management
export const menuUtils = {
  // Group menu items by category
  groupByCategory: (items) => {
    const grouped = {};
    items.forEach(item => {
      const category = item.category || 'Uncategorized';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(item);
    });
    return grouped;
  },

  // Get icon for category
  getCategoryIcon: (category) => {
    const icons = {
      'Appetizers': '🥗',
      'Main Course': '🍽️',
      'Desserts': '🍰',
      'Beverages': '🥤',
      'Snacks': '🍿',
      'Uncategorized': '📋'
    };
    return icons[category] || '📋';
  },

  // Format price for display
  formatPrice: (price) => {
    return `₱${parseFloat(price).toFixed(2)}`;
  },

  // Validate menu item data
  validateMenuItem: (itemData) => {
    const errors = [];
    
    if (!itemData.name || itemData.name.trim() === '') {
      errors.push('Menu item name is required');
    }
    
    if (!itemData.price || parseFloat(itemData.price) <= 0) {
      errors.push('Price must be greater than 0');
    }
    
    if (!itemData.category || itemData.category.trim() === '') {
      errors.push('Category is required');
    }
    
    return errors;
  },

  // Format menu item data for API
  formatMenuItemData: (formData) => {
    return {
      name: formData.name,
      description: formData.description || '',
      price: parseFloat(formData.price),
      category: formData.category,
      ingredients: formData.ingredients || '',
      image: formData.image || null
    };
  },

  // Parse ingredients string into array
  parseIngredients: (ingredientsString) => {
    if (!ingredientsString || ingredientsString.trim() === '') {
      return [];
    }
    
    return ingredientsString.split(',').map(ing => ing.trim()).filter(ing => ing.length > 0);
  },

  // Get status color based on theme
  getStatusColor: (isActive, theme) => {
    return isActive ? theme.colors.status.success : theme.colors.status.error;
  },

  // Get status text
  getStatusText: (isActive) => {
    return isActive ? 'Active' : 'Inactive';
  },
};
