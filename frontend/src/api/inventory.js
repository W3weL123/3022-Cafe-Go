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

// Inventory API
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

  // Get inventory item by ID
  getInventoryItemById: async (itemId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/inventory/${itemId}/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error fetching inventory item details:', error);
      throw error;
    }
  },

  // Create new inventory item
  createInventoryItem: async (itemData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/inventory/create/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...itemData,
          stock: parseFloat(itemData.stock),
          reorder_level: parseInt(itemData.reorder_level)
        }),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error creating inventory item:', error);
      throw error;
    }
  },

  // Update inventory item
  updateInventoryItem: async (itemId, itemData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/inventory/${itemId}/`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(itemData),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error updating inventory item:', error);
      throw error;
    }
  },

  // Restock inventory item
  restockInventoryItem: async (itemId, addAmount) => {
    try {
      // First get current stock
      const currentItem = await inventoryApi.getInventoryItemById(itemId);
      const currentStock = currentItem.stock;
      const newStock = currentStock + parseFloat(addAmount);
      
      const response = await fetch(`${API_BASE_URL}/dashboard/inventory/${itemId}/`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          stock: newStock
        }),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error restocking inventory item:', error);
      throw error;
    }
  },

  // Delete inventory item
  deleteInventoryItem: async (itemId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/inventory/${itemId}/`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      
      return await handleApiError(response);
    } catch (error) {
      console.error('Error deleting inventory item:', error);
      throw error;
    }
  },
};

// Utility functions for inventory management
export const inventoryUtils = {
  // Get stock status
  getStockStatus: (stock, reorderLevel) => {
    if (stock <= reorderLevel) {
      return 'Low Stock';
    }
    return 'In Stock';
  },

  // Get status color based on theme
  getStatusColor: (status, theme) => {
    switch (status) {
      case 'Low Stock':
        return theme.colors.status.error;
      case 'In Stock':
        return theme.colors.status.success;
      case 'Out of Stock':
        return theme.colors.status.warning;
      default:
        return theme.colors.text.secondary;
    }
  },

  // Get status icon
  getStatusIcon: (status) => {
    switch (status) {
      case 'Low Stock':
        return '⚠️';
      case 'In Stock':
        return '✅';
      case 'Out of Stock':
        return '❌';
      default:
        return '📦';
    }
  },

  // Validate inventory item data
  validateInventoryItem: (itemData) => {
    const errors = [];
    
    if (!itemData.name || itemData.name.trim() === '') {
      errors.push('Item name is required');
    }
    
    if (!itemData.stock || parseFloat(itemData.stock) < 0) {
      errors.push('Stock must be 0 or greater');
    }
    
    if (!itemData.unit || itemData.unit.trim() === '') {
      errors.push('Unit is required');
    }
    
    if (!itemData.reorder_level || parseInt(itemData.reorder_level) < 0) {
      errors.push('Reorder level must be 0 or greater');
    }
    
    return errors;
  },

  // Format inventory item data for API
  formatInventoryItemData: (formData) => {
    return {
      name: formData.name,
      stock: parseFloat(formData.stock),
      unit: formData.unit,
      reorder_level: parseInt(formData.reorder_level)
    };
  },

  // Calculate stock percentage
  calculateStockPercentage: (stock, maxStock = 100) => {
    return Math.min((stock / maxStock) * 100, 100);
  },

  // Get stock level indicator
  getStockLevel: (stock, reorderLevel) => {
    if (stock === 0) return 'empty';
    if (stock <= reorderLevel) return 'low';
    if (stock <= reorderLevel * 2) return 'medium';
    return 'high';
  },

  // Get stock level color
  getStockLevelColor: (stock, reorderLevel, theme) => {
    const level = inventoryUtils.getStockLevel(stock, reorderLevel);
    switch (level) {
      case 'empty':
        return theme.colors.status.error;
      case 'low':
        return theme.colors.status.warning;
      case 'medium':
        return theme.colors.status.info;
      case 'high':
        return theme.colors.status.success;
      default:
        return theme.colors.text.secondary;
    }
  },

  // Sort inventory items
  sortInventoryItems: (items, sortBy = 'name', order = 'asc') => {
    return [...items].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'stock':
          comparison = a.stock - b.stock;
          break;
        case 'reorder_level':
          comparison = a.reorder_level - b.reorder_level;
          break;
        case 'status':
          comparison = inventoryUtils.getStockStatus(a.stock, a.reorder_level)
            .localeCompare(inventoryUtils.getStockStatus(b.stock, b.reorder_level));
          break;
        default:
          comparison = 0;
      }
      
      return order === 'desc' ? -comparison : comparison;
    });
  },

  // Filter inventory items
  filterInventoryItems: (items, searchTerm, statusFilter) => {
    return items.filter(item => {
      const matchesSearch = !searchTerm || 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.unit.toLowerCase().includes(searchTerm.toLowerCase());
      
      const itemStatus = inventoryUtils.getStockStatus(item.stock, item.reorder_level);
      const matchesStatus = !statusFilter || statusFilter === 'all' || itemStatus === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  },

  // Get unit options
  getUnitOptions: () => {
    return [
      'kg', 'g', 'l', 'ml', 'pcs', 'boxes', 'bottles', 'packs', 'bags', 'cans', 'jars', 'containers'
    ];
  },

  // Format stock display
  formatStockDisplay: (stock, unit) => {
    return `${stock} ${unit}`;
  },

  // Check if item needs restocking
  needsRestocking: (stock, reorderLevel) => {
    return stock <= reorderLevel;
  },

  // Get restock suggestion
  getRestockSuggestion: (currentStock, reorderLevel) => {
    const suggestedAmount = Math.max(reorderLevel * 2 - currentStock, reorderLevel);
    return suggestedAmount;
  },
};
