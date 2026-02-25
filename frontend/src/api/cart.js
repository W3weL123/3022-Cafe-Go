import { API_BASE_URL } from './index';
import { customerAuthenticatedFetch } from './customerAuth';

// Cart API endpoints
export const cartApi = {
  // Get cart items
  getCartItems: async () => {
    try {
      const response = await customerAuthenticatedFetch(`${API_BASE_URL}/cart/`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching cart items:', error);
      throw error;
    }
  },

  // Add item to cart
  addToCart: async (itemData) => {
    try {
      const response = await customerAuthenticatedFetch(`${API_BASE_URL}/cart/add/`, {
        method: 'POST',
        body: JSON.stringify(itemData),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error adding item to cart:', error);
      throw error;
    }
  },

  // Update cart item quantity
  updateCartItem: async (cartItemId, quantity) => {
    try {
      const response = await customerAuthenticatedFetch(`${API_BASE_URL}/cart/${cartItemId}/update/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  },

  // Remove item from cart
  removeFromCart: async (cartItemId) => {
    try {
      const response = await customerAuthenticatedFetch(`${API_BASE_URL}/cart/${cartItemId}/remove/`, {
        method: 'DELETE',
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error removing item from cart:', error);
      throw error;
    }
  },

  // Clear entire cart
  clearCart: async () => {
    try {
      const response = await customerAuthenticatedFetch(`${API_BASE_URL}/cart/clear/`, {
        method: 'DELETE',
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  },

  // Get cart summary
  getCartSummary: async () => {
    try {
      const response = await customerAuthenticatedFetch(`${API_BASE_URL}/cart/summary/`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching cart summary:', error);
      throw error;
    }
  },
};

// Local storage cart utilities (fallback when API is not available)
export const cartStorage = {
  CART_KEY: 'cafe_cart',

  getCart: () => {
    try {
      const cartData = localStorage.getItem(cartStorage.CART_KEY);
      return cartData ? JSON.parse(cartData) : { items: [] };
    } catch (error) {
      console.error('Error reading cart from localStorage:', error);
      return { items: [] };
    }
  },

  saveCart: (cartData) => {
    try {
      localStorage.setItem(cartStorage.CART_KEY, JSON.stringify(cartData));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  },

  addItem: (itemData) => {
    const cart = cartStorage.getCart();
    const existingItemIndex = cart.items.findIndex(
      item => item.item_id === itemData.item_id && JSON.stringify(item.add_ons) === JSON.stringify(itemData.add_ons)
    );

    if (existingItemIndex >= 0) {
      // Update existing item quantity
      cart.items[existingItemIndex].quantity += itemData.quantity;
    } else {
      // Add new item
      const newItem = {
        cart_item_id: Date.now(), // Temporary ID for localStorage
        ...itemData,
      };
      cart.items.push(newItem);
    }

    cartStorage.saveCart(cart);
    return cart;
  },

  updateItem: (cartItemId, quantity) => {
    const cart = cartStorage.getCart();
    const itemIndex = cart.items.findIndex(item => item.cart_item_id === cartItemId);
    
    if (itemIndex >= 0) {
      cart.items[itemIndex].quantity = quantity;
      cartStorage.saveCart(cart);
    }
    
    return cart;
  },

  removeItem: (cartItemId) => {
    const cart = cartStorage.getCart();
    cart.items = cart.items.filter(item => item.cart_item_id !== cartItemId);
    cartStorage.saveCart(cart);
    return cart;
  },

  clearCart: () => {
    const emptyCart = { items: [] };
    cartStorage.saveCart(emptyCart);
    return emptyCart;
  },
};

// Cart utility functions
export const cartUtils = {
  // Validate quantity
  validateQuantity: (quantity) => {
    const num = parseInt(quantity, 10);
    if (isNaN(num) || num < 1) {
      return 1;
    }
    if (num > 99) {
      return 99;
    }
    return num;
  },

  // Calculate subtotal for a single item
  calculateSubtotal: (item) => {
    const price = parseFloat(item.price) || 0;
    const quantity = parseInt(item.quantity) || 1;
    const addOnsTotal = cartUtils.getAddOnsTotal(item);
    return (price * quantity) + addOnsTotal;
  },

  // Calculate total add-ons price for an item
  getAddOnsTotal: (item) => {
    if (!item.add_ons || !Array.isArray(item.add_ons)) {
      return 0;
    }
    
    return item.add_ons.reduce((total, addOn) => {
      const addOnPrice = parseFloat(addOn.additional_price) || 0;
      const addOnQuantity = parseInt(addOn.quantity) || 1;
      return total + (addOnPrice * addOnQuantity);
    }, 0);
  },

  // Calculate cart total
  calculateCartTotal: (items) => {
    if (!Array.isArray(items)) {
      return 0;
    }
    
    return items.reduce((total, item) => {
      return total + cartUtils.calculateSubtotal(item);
    }, 0);
  },

  // Format price display
  formatPrice: (price) => {
    const num = parseFloat(price) || 0;
    return `₱${num.toFixed(2)}`;
  },

  // Format add-on display
  formatAddOn: (addOn) => {
    const price = parseFloat(addOn.additional_price) || 0;
    return `${cartUtils.formatPrice(price)}`;
  },

  // Get item display name
  getItemDisplayName: (item) => {
    return item.name || 'Unknown Item';
  },

  // Get total item count in cart
  getTotalItemCount: (items) => {
    if (!Array.isArray(items)) {
      return 0;
    }
    
    return items.reduce((count, item) => {
      return count + (parseInt(item.quantity) || 1);
    }, 0);
  },

  // Sync localStorage cart with API
  syncWithAPI: async () => {
    try {
      const localStorageCart = cartStorage.getCart();
      
      // Try to get API cart
      const apiCart = await cartApi.getCartItems();
      
      // If API cart is empty and localStorage has items, sync them
      if ((!apiCart.items || apiCart.items.length === 0) && localStorageCart.items.length > 0) {
        for (const item of localStorageCart.items) {
          try {
            await cartApi.addToCart({
              item_id: item.item_id,
              quantity: item.quantity,
              add_ons: item.add_ons || []
            });
          } catch (error) {
            console.error('Error syncing item to API:', error);
          }
        }
        
        // Clear localStorage after successful sync
        cartStorage.clearCart();
        return await cartApi.getCartItems();
      }
      
      return apiCart;
    } catch (error) {
      console.error('Error syncing cart with API:', error);
      // Return localStorage cart as fallback
      return cartStorage.getCart();
    }
  },
};

export { cartStorage as cartLocalStorage };
