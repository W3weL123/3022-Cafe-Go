import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAuthUtils } from '../../api/customerAuth';
import { cartApi, cartStorage, cartUtils } from '../../api/cart';
import {
  ShoppingCartIcon,
  ArrowLeftIcon,
  TrashIcon,
  MinusIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [selectedItems, setSelectedItems] = useState(new Set());

  // Check authentication and load cart
  useEffect(() => {
    if (!customerAuthUtils.isAuthenticated()) {
      navigate('/customer/login');
      return;
    }

    const currentUser = customerAuthUtils.getUser();
    setUser(currentUser);
    loadCartItems();
  }, [navigate]);

  // Load cart items
  const loadCartItems = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to get from API first, fallback to localStorage
      try {
        const cartData = await cartApi.getCartItems();
        // Handle both old format (array) and new format (object with items)
        setCartItems(cartData.items || cartData);
        // Select all items by default
        const items = cartData.items || cartData;
        setSelectedItems(new Set(items.map(item => item.cart_item_id || item.item_id)));
      } catch (apiError) {
        console.log('API not available, using localStorage');
        const cartData = cartStorage.getCart();
        setCartItems(cartData.items || []);
        // Select all items by default
        setSelectedItems(new Set(cartData.items.map(item => item.cart_item_id)));
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      setError('Failed to load cart items');
    } finally {
      setLoading(false);
    }
  };

  // Toggle item selection
  const toggleItemSelection = (itemId) => {
    const newSelectedItems = new Set(selectedItems);
    if (newSelectedItems.has(itemId)) {
      newSelectedItems.delete(itemId);
    } else {
      newSelectedItems.add(itemId);
    }
    setSelectedItems(newSelectedItems);
  };

  // Toggle all items selection
  const toggleAllItemsSelection = () => {
    if (selectedItems.size === cartItems.length) {
      // Deselect all
      setSelectedItems(new Set());
    } else {
      // Select all
      setSelectedItems(new Set(cartItems.map(item => item.cart_item_id)));
    }
  };

  // Get selected cart items
  const getSelectedCartItems = () => {
    return cartItems.filter(item => selectedItems.has(item.cart_item_id));
  };

  // Track which items are being updated
  const [updatingItems, setUpdatingItems] = useState(new Set());

  // Update item quantity
  const handleUpdateQuantity = async (cartItemId, newQuantity) => {
    // Validate quantity
    const validatedQuantity = cartUtils.validateQuantity(newQuantity);
    
    // Prevent duplicate requests
    if (updatingItems.has(cartItemId)) return;
    
    try {
      // Add to updating items
      setUpdatingItems(prev => new Set(prev).add(cartItemId));
      
      // Try API first
      try {
        await cartApi.updateCartItem(cartItemId, validatedQuantity);
        await loadCartItems(); // Reload cart
      } catch (apiError) {
        console.log('API not available, using localStorage');
        cartStorage.updateItem(cartItemId, validatedQuantity);
        const updatedCart = cartStorage.getCart();
        setCartItems(updatedCart.items || []);
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      setError('Failed to update quantity. Please try again.');
    } finally {
      // Remove from updating items
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(cartItemId);
        return newSet;
      });
    }
  };

  // Remove item from cart
  const handleRemoveItem = async (cartItemId) => {
    try {
      // Try API first
      try {
        await cartApi.removeFromCart(cartItemId);
        await loadCartItems(); // Reload cart
      } catch (apiError) {
        console.log('API not available, using localStorage');
        const updatedCart = cartStorage.removeItem(cartItemId);
        setCartItems(updatedCart.items || []);
      }
    } catch (error) {
      console.error('Error removing item:', error);
      setError('Failed to remove item');
    }
  };

  // Clear entire cart
  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your entire cart?')) {
      try {
        // Try API first
        try {
          await cartApi.clearCart();
          await loadCartItems(); // Reload cart
        } catch (apiError) {
          console.log('API not available, using localStorage');
          const clearedCart = cartStorage.clearCart();
          setCartItems(clearedCart.items || []);
        }
      } catch (error) {
        console.error('Error clearing cart:', error);
        setError('Failed to clear cart');
      }
    }
  };

  // Navigate to checkout
  const handleCheckout = () => {
    const selectedCartItems = getSelectedCartItems();
    if (selectedCartItems.length === 0) {
      alert('Please select at least one item to checkout');
      return;
    }
    
    // Store selected items for checkout
    localStorage.setItem('checkoutItems', JSON.stringify(selectedCartItems));
    navigate('/customer/checkout');
  };

  // Navigate back to menu
  const handleBackToMenu = () => {
    navigate('/customer/dashboard');
  };

  const handleLogout = () => {
    customerAuthUtils.clearAuth();
    navigate('/customer/login');
  };

  // Calculate totals
  const selectedCartItems = getSelectedCartItems();
  const cartTotal = cartUtils.calculateCartTotal(selectedCartItems);
  const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const selectedItemCount = selectedCartItems.reduce((count, item) => count + item.quantity, 0);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '16px', color: '#666' }}>Loading cart...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      
      {/* Cart Content */}
      <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, color: '#333', fontSize: '24px' }}>
            Shopping Cart
          </h1>
          <button
            onClick={handleBackToMenu}
            style={{
              padding: '8px 16px',
              backgroundColor: '#333333',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Menu
          </button>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#f8d7da',
            color: '#721c24',
            padding: '12px',
            borderRadius: '6px',
            marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            padding: '40px',
            borderRadius: '12px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
              <ShoppingCartIcon className="h-12 w-12" style={{ color: '#666' }} />
            </div>
            <h2 style={{ color: '#333', marginBottom: '16px' }}>Your cart is empty</h2>
            <p style={{ color: '#666', marginBottom: '24px' }}>
              Looks like you haven't added any items to your cart yet.
            </p>
            <button
              onClick={handleBackToMenu}
              style={{
                padding: '12px 24px',
                backgroundColor: '#333333',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }}>
            {/* Cart Items */}
            <div>
              <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <div style={{ padding: '16px', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <input
                      type="checkbox"
                      checked={selectedItems.size === cartItems.length && cartItems.length > 0}
                      onChange={toggleAllItemsSelection}
                      style={{
                        width: '16px',
                        height: '16px',
                        cursor: 'pointer'
                      }}
                    />
                    <h3 style={{ margin: 0, color: '#333' }}>
                      Cart Items ({cartItemCount}) - {selectedItemCount} selected
                    </h3>
                  </div>
                  <button
                    onClick={handleClearCart}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <TrashIcon className="h-4 w-4" />
                    Clear Cart
                  </button>
                </div>
                
                <div style={{ padding: '16px' }}>
                  {cartItems.map((item) => {
                    const cartItemId = item.cart_item_id;
                    const isSelected = selectedItems.has(cartItemId);
                    const itemSubtotal = cartUtils.calculateSubtotal(item);
                    const addOnsTotal = cartUtils.getAddOnsTotal(item);
                    
                    return (
                      <div key={cartItemId} style={{
                        display: 'flex',
                        gap: '16px',
                        padding: '16px 0',
                        borderBottom: '1px solid #f0f0f0',
                        opacity: isSelected ? 1 : 0.6
                      }}>
                        {/* Checkbox */}
                        <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleItemSelection(cartItemId)}
                            style={{
                              width: '16px',
                              height: '16px',
                              cursor: 'pointer'
                            }}
                          />
                        </div>

                        {/* Item Image */}
                        <div style={{
                          width: '80px',
                          height: '80px',
                          backgroundColor: '#f0f0f0',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          flexShrink: 0
                        }}>
                          <img
                            src={item.image || '/placeholder.jpg'}
                            alt={item.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                            onError={(e) => {
                              e.target.src = '/placeholder.jpg';
                            }}
                          />
                        </div>

                        {/* Item Details */}
                        <div style={{ flex: 1 }}>
                          <h4 style={{ margin: '0 0 4px 0', color: '#333', fontSize: '16px' }}>
                            {cartUtils.getItemDisplayName(item)}
                          </h4>
                          <div style={{
                            display: 'inline-block',
                            backgroundColor: '#e9ecef',
                            color: '#6c757d',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontSize: '10px',
                            marginBottom: '8px'
                          }}>
                            {item.category}
                          </div>
                          <div style={{ color: '#333', fontWeight: 'bold', marginBottom: '8px' }}>
                            {cartUtils.formatPrice(item.price)} x {item.quantity}
                          </div>

                          {/* Add-ons Display */}
                          {item.add_ons && item.add_ons.length > 0 && (
                            <div style={{ marginBottom: '8px', fontSize: '12px', color: '#666' }}>
                              <div style={{ fontWeight: '500', marginBottom: '4px' }}>Add-ons:</div>
                              {item.add_ons.map((addOn, index) => (
                                <div key={index} style={{ marginLeft: '8px' }}>
                                  • {cartUtils.formatAddOn(addOn)} x {addOn.quantity}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Quantity Controls */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button
                              onClick={() => handleUpdateQuantity(cartItemId, (item.quantity || 1) - 1)}
                              disabled={updatingItems.has(cartItemId) || (item.quantity || 1) <= 1}
                              style={{
                                width: '24px',
                                height: '24px',
                                border: '1px solid #ddd',
                                backgroundColor: 'white',
                                borderRadius: '4px',
                                cursor: updatingItems.has(cartItemId) ? 'wait' : 'pointer',
                                opacity: (item.quantity || 1) <= 1 ? 0.5 : 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'opacity 0.2s'
                              }}
                            >
                              {updatingItems.has(cartItemId) ? '...' : <MinusIcon className="h-3 w-3" />}
                            </button>
                            <span style={{ 
                              minWidth: '40px', 
                              textAlign: 'center', 
                              fontSize: '14px',
                              opacity: updatingItems.has(cartItemId) ? 0.7 : 1
                            }}>
                              {updatingItems.has(cartItemId) ? '...' : (item.quantity || 1)}
                            </span>
                            <button
                              onClick={() => handleUpdateQuantity(cartItemId, (item.quantity || 1) + 1)}
                              disabled={updatingItems.has(cartItemId) || (item.quantity || 1) >= 99}
                              style={{
                                width: '24px',
                                height: '24px',
                                border: '1px solid #ddd',
                                backgroundColor: 'white',
                                borderRadius: '4px',
                                cursor: updatingItems.has(cartItemId) ? 'wait' : 'pointer',
                                opacity: (item.quantity || 1) >= 99 ? 0.5 : 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'opacity 0.2s'
                              }}
                            >
                              {updatingItems.has(cartItemId) ? '...' : <PlusIcon className="h-3 w-3" />}  
                            </button>
                            
                            <button
                              onClick={() => handleRemoveItem(cartItemId)}
                              style={{
                                marginLeft: 'auto',
                                padding: '4px 8px',
                                backgroundColor: '#dc3545',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '12px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <TrashIcon className="h-3 w-3" />
                              Remove
                            </button>
                          </div>
                        </div>

                        {/* Item Subtotal */}
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
                            Subtotal
                          </div>
                          <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#333' }}>
                            {cartUtils.formatPrice(itemSubtotal)}
                          </div>
                          {addOnsTotal > 0 && (
                            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                              Add-ons: {cartUtils.formatPrice(addOnsTotal)}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', padding: '20px' }}>
                <h3 style={{ margin: '0 0 16px 0', color: '#333' }}>Order Summary</h3>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: '#666' }}>Subtotal ({selectedItemCount} items selected)</span>
                    <span style={{ color: '#333' }}>{cartUtils.formatPrice(cartTotal)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: '#666' }}>Delivery Fee</span>
                    <span style={{ color: '#333' }}>₱0.00</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: '#666' }}>Tax</span>
                    <span style={{ color: '#333' }}>₱0.00</span>
                  </div>
                  <div style={{ 
                    height: '1px', 
                    backgroundColor: '#e0e0e0', 
                    margin: '16px 0' 
                  }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold' }}>
                    <span style={{ color: '#333' }}>Total</span>
                    <span style={{ color: '#333' }}>{cartUtils.formatPrice(cartTotal)}</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={selectedItemCount === 0}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: selectedItemCount > 0 ? '#28a745' : '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: selectedItemCount > 0 ? 'pointer' : 'not-allowed',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => {
                    if (selectedItemCount > 0) {
                      e.target.style.backgroundColor = '#218838';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (selectedItemCount > 0) {
                      e.target.style.backgroundColor = '#28a745';
                    }
                  }}
                >
                  {selectedItemCount > 0 ? `Proceed to Checkout (${selectedItemCount} items)` : 'Select items to checkout'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
