import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAuthUtils } from '../../api/customerAuth';
import { menuApi } from '../../api/menu';
import { cartApi, cartStorage, cartUtils } from '../../api/cart';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
  ShoppingCartIcon,
  UserIcon,
  CubeIcon,
  InformationCircleIcon,
  MegaphoneIcon,
  ArrowRightOnRectangleIcon,
  MagnifyingGlassIcon,
  BellIcon
} from '@heroicons/react/24/outline';

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [filteredMenuItems, setFilteredMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  // Check authentication on component mount
  useEffect(() => {
    if (!customerAuthUtils.isAuthenticated()) {
      navigate('/customer/login');
      return;
    }

    // Get current user
    const currentUser = customerAuthUtils.getUser();
    setUser(currentUser);

    // Load cart item count
    updateCartItemCount();

    // Fetch real menu items from API
    fetchMenuItems();
  }, [navigate]);

  // Fetch menu items from API
  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const items = await menuApi.getMenuItems();
      setMenuItems(items);
      setFilteredMenuItems(items); // Initialize filtered items with all items
    } catch (error) {
      console.error('Error fetching menu items:', error);
      // Set empty array on error to prevent infinite loading
      setMenuItems([]);
      setFilteredMenuItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Update cart item count
  const updateCartItemCount = async () => {
    try {
      // Try API first for accurate count
      try {
        const summary = await cartApi.getCartSummary();
        setCartItemCount(summary.total_items || 0);
      } catch (apiError) {
        // Fallback to localStorage
        const cart = cartStorage.getCart();
        const count = cartUtils.getTotalItemCount(cart.items);
        setCartItemCount(count);
      }
    } catch (error) {
      console.error('Error updating cart count:', error);
    }
  };

  // Handle add to cart
  const handleAddToCart = async (item) => {
    try {
      // Try API first
      try {
        await cartApi.addToCart({
          item_id: item.item_id,
          quantity: 1,
          add_ons: []
        });
        // Show success message
        alert(`${item.name} added to cart!`);
      } catch (apiError) {
        console.log('API not available, using localStorage');
        cartStorage.addItem({
          item_id: item.item_id,
          name: item.name,
          price: item.price,
          category: item.category,
          image: item.image,
          quantity: 1,
          add_ons: []
        });
        // Show success message
        alert(`${item.name} added to cart!`);
      }
      
      // Update cart count
      await updateCartItemCount();
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) {
      // If search query is empty, show all items
      setFilteredMenuItems(menuItems);
      return;
    }
    
    const query = searchQuery.toLowerCase().trim();
    const filtered = menuItems.filter(item => 
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      (item.description && item.description.toLowerCase().includes(query))
    );
    
    setFilteredMenuItems(filtered);
  };

  // Handle search input change (for real-time search)
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (!query.trim()) {
      // If search query is empty, show all items
      setFilteredMenuItems(menuItems);
      return;
    }
    
    const searchQueryLower = query.toLowerCase().trim();
    const filtered = menuItems.filter(item => 
      item.name.toLowerCase().includes(searchQueryLower) ||
      item.category.toLowerCase().includes(searchQueryLower) ||
      (item.description && item.description.toLowerCase().includes(searchQueryLower))
    );
    
    setFilteredMenuItems(filtered);
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    setShowLogoutDialog(true);
  };

  const confirmLogout = () => {
    customerAuthUtils.clearAuth();
    navigate('/customer/login');
  };

  const cancelLogout = () => {
    setShowLogoutDialog(false);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Navigation Bar */}
      <nav style={{
        backgroundColor: '#333333',
        padding: '12px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img 
            src="/logo.jpeg" 
            alt="3022 Cafe" 
            style={{ height: '40px', width: 'auto' }}
          />
          <span style={{ 
            color: 'white', 
            fontSize: '18px', 
            fontWeight: 'bold' 
          }}>
            3022 CAFE
          </span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <button 
            onClick={() => handleNavigation('/customer/cart')}
            style={{ 
              backgroundColor: 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px'
            }}
          >
            <ShoppingCartIcon className="h-5 w-5" />
            Cart ({cartItemCount})
          </button>
          
          <button 
            onClick={() => handleNavigation('/customer/profile')}
            style={{ 
              backgroundColor: 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px'
            }}
          >
            <UserIcon className="h-5 w-5" />
            {user?.first_name || 'Profile'}
          </button>
          
          <button 
            onClick={() => handleNavigation('/customer/notifications')}
            style={{ 
              backgroundColor: 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px'
            }}
          >
            <BellIcon className="h-5 w-5" />
            Notifications
          </button>
          
          <button 
            onClick={handleLogout}
            style={{ 
              backgroundColor: 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px'
            }}
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
            Logout
          </button>
        </div>
      </nav>

      {/* Search Bar */}
      <div style={{ 
        padding: '20px', 
        backgroundColor: 'white',
        borderBottom: '1px solid #e0e0e0'
      }}>
        <form onSubmit={handleSearch} style={{ 
          display: 'flex', 
          gap: '12px', 
          maxWidth: '600px', 
          margin: '0 auto',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          <input
            type="text"
            placeholder="Search by name, category, or description..."
            value={searchQuery}
            onChange={handleSearchChange}
            style={{
              flex: 1,
              minWidth: '200px',
              padding: '12px 16px',
              border: '1px solid #ddd',
              borderRadius: '25px',
              fontSize: '14px',
              outline: 'none',
              backgroundColor: '#f8f9fa'
            }}
          />
          <button
            type="submit"
            style={{
              padding: '12px 24px',
              backgroundColor: '#333333',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#555555'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#333333'}
          >
            <MagnifyingGlassIcon className="h-5 w-5" />
            Search
          </button>
        </form>
      </div>

      {/* Product Grid */}
      <div style={{ padding: '20px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '16px', color: '#666' }}>Loading menu items...</div>
          </div>
        ) : filteredMenuItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '16px', color: '#666' }}>
              {searchQuery.trim() ? `No menu items found for "${searchQuery}"` : 'No menu items available'}
            </div>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '20px',
            maxWidth: '1200px',
            margin: '0 auto'
          }}>
            {filteredMenuItems.map((item) => (
              <div key={item.item_id} style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                overflow: 'hidden',
                transition: 'transform 0.2s, box-shadow 0.2s'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
              }}>
                
                {/* Product Image */}
                <div style={{
                  width: '100%',
                  height: '196px', // 70% of 280px card height
                  backgroundColor: '#f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}>
                  <img
                    src={item.image}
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

                {/* Product Details */}
                <div style={{ padding: '12px' }}>
                  {/* Product Name */}
                  <h3 style={{
                    margin: '0 0 4px 0',
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#333'
                  }}>
                    {item.name}
                  </h3>

                  {/* Category Badge */}
                  <div style={{
                    display: 'inline-block',
                    backgroundColor: '#e9ecef',
                    color: '#6c757d',
                    padding: '2px 6px',
                    borderRadius: '8px',
                    fontSize: '10px',
                    fontWeight: '500',
                    marginBottom: '4px'
                  }}>
                    {item.category}
                  </div>

                  {/* Price */}
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#333',
                    marginBottom: '4px'
                  }}>
                    ₱{item.price.toFixed(2)}
                  </div>

                  {/* Description */}
                  <p style={{
                    margin: '0 0 8px 0',
                    fontSize: '11px',
                    color: '#666',
                    lineHeight: '1.3'
                  }}>
                    {item.description}
                  </p>

                  {/* Add to Cart Button */}
                  <button
                    onClick={() => handleAddToCart(item)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      backgroundColor: '#333333',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#555555'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#333333'}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showLogoutDialog}
        title="Confirm Logout"
        message="Are you sure you want to logout? You will need to login again to access your account."
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
        confirmText="Logout"
        cancelText="Cancel"
        confirmColor="#dc3545"
      />
    </div>
  );
};

export default CustomerDashboard;
