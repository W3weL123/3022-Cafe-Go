import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { theme, createStyles } from '../../theme';
import { ordersApi, orderUtils } from '../../api/orders';
import { menuApi } from '../../api/menu';

const Order = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [createOrderData, setCreateOrderData] = useState({
    customerName: '',
    orderType: 'Takeout',
    deliveryAddress: '',
    items: [],
    totalAmount: 0
  });

  useEffect(() => {
    fetchOrders();
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const data = await menuApi.getMenuItems();
      setMenuItems(data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Exclude completed orders from main display
      const statusFilter = filterStatus === 'all' ? 'exclude-completed' : filterStatus;
      const data = await ordersApi.getOrders({ status: statusFilter, search: searchTerm });
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return orderUtils.getStatusColor(status, theme);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await ordersApi.updateOrderStatus(orderId, newStatus);
      
      // Update the order in the orders list
      if (newStatus === 'Delivered/Completed' || newStatus === 'Cancelled' || newStatus === 'Refunded') {
        setOrders(prevOrders => prevOrders.filter(order => order.order_id !== orderId));
        // Close modal if this order was completed, cancelled, or refunded
        if (selectedOrder && selectedOrder.order_id === orderId) {
          setSelectedOrder(null);
        }
      } else {
        setOrders(prevOrders => prevOrders.map(order => 
          order.order_id === orderId ? { ...order, status: newStatus } : order
        ));
        // Update the selected order in modal if it's currently open
        if (selectedOrder && selectedOrder.order_id === orderId) {
          setSelectedOrder(prevOrder => ({ ...prevOrder, status: newStatus }));
        }
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert(`Failed to update order status: ${error.message || 'Unknown error'}`);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [filterStatus, searchTerm]);

  const addItemToOrder = (menuItem) => {
    const existingItem = createOrderData.items.find(item => item.item_id === menuItem.item_id);
    
    if (existingItem) {
      // Update quantity if item already exists
      setCreateOrderData(prev => ({
        ...prev,
        items: prev.items.map(item =>
          item.item_id === menuItem.item_id
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * menuItem.price }
            : item
        )
      }));
    } else {
      // Add new item
      setCreateOrderData(prev => ({
        ...prev,
        items: [...prev.items, {
          item_id: menuItem.item_id,
          name: menuItem.name,
          price: menuItem.price,
          quantity: 1,
          subtotal: menuItem.price
        }]
      }));
    }
  };

  const removeItemFromOrder = (itemId) => {
    setCreateOrderData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.item_id !== itemId)
    }));
  };

  const updateItemQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItemFromOrder(itemId);
      return;
    }

    setCreateOrderData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.item_id === itemId
          ? { ...item, quantity: newQuantity, subtotal: newQuantity * item.price }
          : item
      )
    }));
  };

  const calculateTotal = () => {
    return orderUtils.calculateTotal(createOrderData.items);
  };

  const createOrder = async () => {
    if (createOrderData.items.length === 0) {
      alert('Please add at least one item to the order');
      return;
    }

    if (!createOrderData.customerName.trim()) {
      alert('Please enter customer name');
      return;
    }

    try {
      const orderData = orderUtils.formatOrderData(createOrderData);
      await ordersApi.createOrder(orderData);

      // Reset form and close modal
      setCreateOrderData({
        customerName: '',
        orderType: 'Takeout',
        deliveryAddress: '',
        items: [],
        totalAmount: 0
      });
      setShowCreateOrderModal(false);
      fetchOrders(); // Refresh orders list
      alert('Order created successfully!');
    } catch (error) {
      console.error('Error creating order:', error);
      alert(`Failed to create order: ${error.message || 'Unknown error'}`);
    }
  };

  const OrderCard = ({ order }) => (
    <div style={{
      ...createStyles.card,
      marginBottom: theme.spacing.md,
      cursor: 'pointer',
      transform: 'translateY(0)',
      transition: 'all 0.2s ease'
    }}
    onClick={() => {
      setSelectedOrder(order);
      setShowOrderDetails(true);
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = theme.shadows.lg;
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = theme.shadows.md;
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: theme.spacing.sm
      }}>
        <div>
          <h3 style={{
            ...createStyles.heading,
            fontSize: '18px',
            marginBottom: '4px'
          }}>
            Order #{order.order_id}
          </h3>
          <p style={{
            color: theme.colors.text.secondary,
            margin: 0,
            fontSize: '14px'
          }}>
            {order.customer_name} • {order.order_type}
          </p>
        </div>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end'
        }}>
          <span style={{
            backgroundColor: getStatusColor(order.status),
            color: '#ffffff',
            padding: '4px 8px',
            borderRadius: theme.borderRadius.sm,
            fontSize: '12px',
            fontWeight: '500',
            marginBottom: '4px'
          }}>
            {order.status}
          </span>
          <span style={{
            color: theme.colors.text.primary,
            fontSize: '16px',
            fontWeight: '600'
          }}>
            ₱{order.total_amount.toFixed(2)}
          </span>
        </div>
      </div>
      
      <div style={{
        color: theme.colors.text.muted,
        fontSize: '12px',
        marginBottom: theme.spacing.sm
      }}>
        {new Date(order.created_at).toLocaleString()}
      </div>
      
      <div style={{
        display: 'flex',
        gap: theme.spacing.sm,
        flexWrap: 'wrap'
      }}>
        {order.items.slice(0, 2).map((item, index) => (
          <span key={index} style={{
            backgroundColor: theme.colors.background.active,
            color: theme.colors.text.secondary,
            padding: '2px 6px',
            borderRadius: theme.borderRadius.sm,
            fontSize: '11px'
          }}>
            {item.quantity}x {item.name}
          </span>
        ))}
        {order.items.length > 2 && (
          <span style={{
            color: theme.colors.text.muted,
            fontSize: '11px'
          }}>
            +{order.items.length - 2} more
          </span>
        )}
      </div>
    </div>
  );

  const OrderDetailsModal = () => {
    if (!selectedOrder) return null;

    const isCompleted = selectedOrder.status === 'Delivered/Completed' || 
                       selectedOrder.status === 'Cancelled' || 
                       selectedOrder.status === 'Refunded';
    const statusColors = {
      'Pending': theme.colors.status.warning,
      'Confirmed': theme.colors.status.info,
      'Preparing': '#FF6B35', // Orange color for better visibility
      'Ready for Pickup/Delivery': theme.colors.status.success,
      'Ready for claim': theme.colors.status.success,
      'Out for Delivery': theme.colors.status.info,
      'Delivered/Completed': theme.colors.status.success,
      'Cancelled': theme.colors.status.error,
      'Refunded': theme.colors.status.error
    };

    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1001
      }}>
        <div style={{
          ...createStyles.card,
          width: '90%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: theme.spacing.lg
          }}>
            <h2 style={{
              ...createStyles.heading,
              fontSize: '24px',
              margin: 0
            }}>
              Order Details
            </h2>
            <button
              style={{
                ...createStyles.button,
                backgroundColor: 'transparent',
                color: theme.colors.text.secondary,
                fontSize: '24px',
                padding: '0',
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onClick={() => setSelectedOrder(null)}
            >
              ×
            </button>
          </div>

          <div style={{ marginBottom: theme.spacing.md }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: theme.spacing.sm
            }}>
              <span style={{ color: theme.colors.text.secondary }}>Order ID:</span>
              <span style={{ color: theme.colors.text.primary, fontWeight: '600' }}>
                #{selectedOrder.order_id}
              </span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: theme.spacing.sm
            }}>
              <span style={{ color: theme.colors.text.secondary }}>Customer:</span>
              <span style={{ color: theme.colors.text.primary }}>
                {selectedOrder.customer_name || 'Walk-in Customer'}
              </span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: theme.spacing.sm
            }}>
              <span style={{ color: theme.colors.text.secondary }}>Order Type:</span>
              <span style={{ color: theme.colors.text.primary }}>
                {selectedOrder.order_type || 'N/A'}
              </span>
            </div>
            {selectedOrder.delivery_address && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: theme.spacing.sm
              }}>
                <span style={{ color: theme.colors.text.secondary }}>Delivery Address:</span>
                <span style={{ color: theme.colors.text.primary, textAlign: 'right', maxWidth: '60%' }}>
                  {selectedOrder.delivery_address}
                </span>
              </div>
            )}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: theme.spacing.sm
            }}>
              <span style={{ color: theme.colors.text.secondary }}>Total Amount:</span>
              <span style={{
                color: theme.colors.status.success,
                fontWeight: '600',
                fontSize: '18px'
              }}>
                ₱{selectedOrder.total_amount ? parseFloat(selectedOrder.total_amount).toFixed(2) : '0.00'}
              </span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: theme.spacing.md
            }}>
              <span style={{ color: theme.colors.text.secondary }}>Order Time:</span>
              <span style={{ color: theme.colors.text.primary }}>
                {selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleString() : 'N/A'}
              </span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: theme.spacing.md
            }}>
              <span style={{ color: theme.colors.text.secondary }}>Status:</span>
              <span style={{
                ...createStyles.statusBadge,
                backgroundColor: statusColors[selectedOrder.status] || theme.colors.text.secondary,
                padding: '6px 12px',
                borderRadius: theme.borderRadius.sm,
                fontSize: '14px',
                fontWeight: '600'
              }}>
                {selectedOrder.status}
              </span>
            </div>
          </div>

          {/* Order Items */}
          <div style={{ marginBottom: theme.spacing.lg }}>
            <h3 style={{
              ...createStyles.heading,
              fontSize: '18px',
              marginBottom: theme.spacing.md
            }}>
              Order Items
            </h3>
            {selectedOrder.items && selectedOrder.items.length > 0 ? (
              selectedOrder.items.map((item, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: `1px solid ${theme.colors.border.primary}`
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: theme.colors.text.primary, fontWeight: '500' }}>
                      {item.name}
                    </div>
                    <div style={{ color: theme.colors.text.secondary, fontSize: '14px' }}>
                      Qty: {item.quantity} × ₱{item.price ? parseFloat(item.price).toFixed(2) : '0.00'}
                    </div>
                  </div>
                  <div style={{
                    color: theme.colors.text.primary,
                    fontWeight: '600'
                  }}>
                    ₱{item.subtotal ? parseFloat(item.subtotal).toFixed(2) : '0.00'}
                  </div>
                </div>
              ))
            ) : (
              <p style={{
                color: theme.colors.text.secondary,
                textAlign: 'center',
                padding: theme.spacing.md
              }}>
                No items found for this order
              </p>
            )}
          </div>

          {/* Status Update Section - Only show for non-completed orders */}
          {!isCompleted && (
            <div style={{ marginBottom: theme.spacing.lg }}>
              <h3 style={{
                ...createStyles.heading,
                fontSize: '18px',
                marginBottom: theme.spacing.md
              }}>
                Update Status
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: theme.spacing.sm
              }}>
                {['Pending', 'Confirmed', 'Preparing', 'Ready for Pickup/Delivery', 'Ready for claim', 'Out for Delivery', 'Delivered/Completed', 'Cancelled', 'Refunded'].map(status => (
                  <button
                    key={status}
                    style={{
                      ...createStyles.button,
                      backgroundColor: statusColors[status],
                      color: '#ffffff',
                      padding: '8px 12px',
                      fontSize: '14px',
                      border: selectedOrder.status === status ? `2px solid ${theme.colors.text.primary}` : 'none',
                      opacity: selectedOrder.status === status ? 0.7 : 1
                    }}
                    onClick={() => updateOrderStatus(selectedOrder.order_id, status)}
                    disabled={selectedOrder.status === status}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.lg
          }}>
            <button
              style={{
                ...createStyles.button,
                backgroundColor: theme.colors.background.active,
                color: theme.colors.text.primary
              }}
              onClick={() => setSelectedOrder(null)}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={createStyles.mainLayout}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div style={createStyles.contentArea}>
        <Navbar title="Order Management" notificationCount={3} />
        
        <div style={createStyles.mainContent}>
          {/* Filters and Search */}
          <div style={{
            ...createStyles.card,
            marginBottom: theme.spacing.lg
          }}>
            <div style={{
              display: 'flex',
              gap: theme.spacing.md,
              alignItems: 'center',
              flexWrap: 'wrap'
            }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: theme.borderRadius.sm,
                    border: `1px solid ${theme.colors.border.primary}`,
                    backgroundColor: theme.colors.background.active,
                    color: theme.colors.text.primary
                  }}
                />
              </div>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: '10px',
                  borderRadius: theme.borderRadius.sm,
                  border: `1px solid ${theme.colors.border.primary}`,
                  backgroundColor: theme.colors.background.active,
                  color: theme.colors.text.primary
                }}
              >
                <option value="all">Active Orders</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Preparing">Preparing</option>
                <option value="Ready for Pickup/Delivery">Ready for Pickup/Delivery</option>
                <option value="Ready for claim">Ready for claim</option>
                <option value="Out for Delivery">Out for Delivery</option>
                <option value="Delivered/Completed">Delivered/Completed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>

          {/* Orders List */}
          {loading ? (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '200px'
            }}>
              <div style={{ color: theme.colors.text.primary }}>
                Loading orders...
              </div>
            </div>
          ) : (
            <div>
              <h2 style={{
                ...createStyles.heading,
                fontSize: '20px',
                marginBottom: theme.spacing.md
              }}>
                Active Orders ({orders.length})
              </h2>
              {orders.map(order => (
                <OrderCard key={order.order_id} order={order} />
              ))}
            </div>
          )}

          <OrderDetailsModal />
          
          {/* Create Order Modal */}
          {showCreateOrderModal && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1001
            }}>
              <div style={{
                ...createStyles.card,
                width: '90%',
                maxWidth: '800px',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: theme.spacing.lg
                }}>
                  <h2 style={{
                    ...createStyles.heading,
                    fontSize: '24px',
                    margin: 0
                  }}>
                    Create New Order
                  </h2>
                  <button
                    style={{
                      ...createStyles.button,
                      backgroundColor: 'transparent',
                      color: theme.colors.text.secondary,
                      fontSize: '24px',
                      padding: '0',
                      width: '30px',
                      height: '30px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onClick={() => setShowCreateOrderModal(false)}
                  >
                    ×
                  </button>
                </div>

                <div style={{ display: 'flex', gap: theme.spacing.lg }}>
                  {/* Left side - Customer Info */}
                  <div style={{ flex: 1 }}>
                    <h3 style={{
                      ...createStyles.heading,
                      fontSize: '18px',
                      marginBottom: theme.spacing.md
                    }}>
                      Customer Information
                    </h3>
                    
                    <div style={{ marginBottom: theme.spacing.md }}>
                      <label style={{
                        display: 'block',
                        color: theme.colors.text.secondary,
                        marginBottom: '4px',
                        fontSize: '14px'
                      }}>
                        Customer Name *
                      </label>
                      <input
                        type="text"
                        value={createOrderData.customerName}
                        onChange={(e) => setCreateOrderData(prev => ({
                          ...prev,
                          customerName: e.target.value
                        }))}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: theme.borderRadius.sm,
                          border: `1px solid ${theme.colors.border.primary}`,
                          backgroundColor: theme.colors.background.active,
                          color: theme.colors.text.primary
                        }}
                        placeholder="Enter customer name"
                      />
                    </div>

                    <div style={{ marginBottom: theme.spacing.md }}>
                      <label style={{
                        display: 'block',
                        color: theme.colors.text.secondary,
                        marginBottom: '4px',
                        fontSize: '14px'
                      }}>
                        Order Type
                      </label>
                      <select
                        value={createOrderData.orderType}
                        onChange={(e) => setCreateOrderData(prev => ({
                          ...prev,
                          orderType: e.target.value
                        }))}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: theme.borderRadius.sm,
                          border: `1px solid ${theme.colors.border.primary}`,
                          backgroundColor: theme.colors.background.active,
                          color: theme.colors.text.primary
                        }}
                      >
                        <option value="Dine-in">Dine-in</option>
                        <option value="Takeout">Takeout</option>
                        <option value="Delivery">Delivery</option>
                      </select>
                    </div>

                    {createOrderData.orderType === 'Delivery' && (
                      <div style={{ marginBottom: theme.spacing.md }}>
                        <label style={{
                          display: 'block',
                          color: theme.colors.text.secondary,
                          marginBottom: '4px',
                          fontSize: '14px'
                        }}>
                          Delivery Address
                        </label>
                        <textarea
                          value={createOrderData.deliveryAddress}
                          onChange={(e) => setCreateOrderData(prev => ({
                            ...prev,
                            deliveryAddress: e.target.value
                          }))}
                          style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: theme.borderRadius.sm,
                            border: `1px solid ${theme.colors.border.primary}`,
                            backgroundColor: theme.colors.background.active,
                            color: theme.colors.text.primary,
                            minHeight: '80px',
                            resize: 'vertical'
                          }}
                          placeholder="Enter delivery address"
                        />
                      </div>
                    )}
                  </div>

                  {/* Right side - Menu Items */}
                  <div style={{ flex: 2 }}>
                    <h3 style={{
                      ...createStyles.heading,
                      fontSize: '18px',
                      marginBottom: theme.spacing.md
                    }}>
                      Menu Items
                    </h3>
                    
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                      gap: theme.spacing.sm,
                      marginBottom: theme.spacing.lg,
                      maxHeight: '300px',
                      overflowY: 'auto'
                    }}>
                      {menuItems.map(item => (
                        <div
                          key={item.item_id}
                          style={{
                            ...createStyles.card,
                            padding: theme.spacing.sm,
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: theme.transitions.normal
                          }}
                          onClick={() => addItemToOrder(item)}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = theme.colors.background.active;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = theme.colors.background.card;
                          }}
                        >
                          <div style={{
                            fontSize: '16px',
                            fontWeight: '500',
                            color: theme.colors.text.primary,
                            marginBottom: '4px'
                          }}>
                            {item.name}
                          </div>
                          <div style={{
                            fontSize: '14px',
                            color: theme.colors.status.success,
                            fontWeight: '600'
                          }}>
                            ₱{item.price.toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Order Summary */}
                    <div style={{
                      ...createStyles.card,
                      padding: theme.spacing.md
                    }}>
                      <h4 style={{
                        ...createStyles.heading,
                        fontSize: '16px',
                        marginBottom: theme.spacing.sm
                      }}>
                        Order Summary
                      </h4>
                      
                      {createOrderData.items.length === 0 ? (
                        <p style={{
                          color: theme.colors.text.secondary,
                          textAlign: 'center',
                          padding: theme.spacing.md,
                          margin: 0
                        }}>
                          No items added yet. Click on menu items to add them to the order.
                        </p>
                      ) : (
                        <>
                          {createOrderData.items.map(item => (
                            <div key={item.item_id} style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '8px 0',
                              borderBottom: `1px solid ${theme.colors.border.primary}`
                            }}>
                              <div style={{ flex: 1 }}>
                                <div style={{ color: theme.colors.text.primary }}>
                                  {item.name}
                                </div>
                                <div style={{ color: theme.colors.text.secondary, fontSize: '12px' }}>
                                  ₱{item.price.toFixed(2)} each
                                </div>
                              </div>
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: theme.spacing.sm
                              }}>
                                <button
                                  style={{
                                    ...createStyles.button,
                                    backgroundColor: theme.colors.background.active,
                                    color: theme.colors.text.primary,
                                    padding: '4px 8px',
                                    fontSize: '12px',
                                    minWidth: '30px'
                                  }}
                                  onClick={() => updateItemQuantity(item.item_id, item.quantity - 1)}
                                >
                                  -
                                </button>
                                <span style={{
                                  color: theme.colors.text.primary,
                                  minWidth: '30px',
                                  textAlign: 'center'
                                }}>
                                  {item.quantity}
                                </span>
                                <button
                                  style={{
                                    ...createStyles.button,
                                    backgroundColor: theme.colors.background.active,
                                    color: theme.colors.text.primary,
                                    padding: '4px 8px',
                                    fontSize: '12px',
                                    minWidth: '30px'
                                  }}
                                  onClick={() => updateItemQuantity(item.item_id, item.quantity + 1)}
                                >
                                  +
                                </button>
                                <button
                                  style={{
                                    ...createStyles.button,
                                    backgroundColor: theme.colors.status.error,
                                    color: '#ffffff',
                                    padding: '4px 8px',
                                    fontSize: '12px',
                                    marginLeft: theme.spacing.sm
                                  }}
                                  onClick={() => removeItemFromOrder(item.item_id)}
                                >
                                  ×
                                </button>
                              </div>
                              <div style={{
                                color: theme.colors.text.primary,
                                fontWeight: '600',
                                minWidth: '60px',
                                textAlign: 'right'
                              }}>
                                ₱{item.subtotal.toFixed(2)}
                              </div>
                            </div>
                          ))}
                          
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 0',
                            borderTop: `2px solid ${theme.colors.border.primary}`,
                            marginTop: theme.spacing.sm
                          }}>
                            <span style={{
                              ...createStyles.heading,
                              fontSize: '18px'
                            }}>
                              Total:
                            </span>
                            <span style={{
                              ...createStyles.heading,
                              fontSize: '20px',
                              color: theme.colors.status.success
                            }}>
                              ₱{calculateTotal().toFixed(2)}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: theme.spacing.sm,
                  marginTop: theme.spacing.lg
                }}>
                  <button
                    style={{
                      ...createStyles.button,
                      backgroundColor: theme.colors.background.active,
                      color: theme.colors.text.primary
                    }}
                    onClick={() => setShowCreateOrderModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    style={{
                      ...createStyles.button,
                      backgroundColor: theme.colors.status.success,
                      color: '#ffffff'
                    }}
                    onClick={createOrder}
                  >
                    Create Order
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Floating Add New Order Button */}
          <div style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            zIndex: 1000
          }}>
            <button style={{
              ...createStyles.button,
              backgroundColor: '#d1d5db',
              color: '#1a1a1a',
              padding: '15px 25px',
              fontSize: '16px',
              borderRadius: '50px',
              boxShadow: '0 4px 15px rgba(209, 213, 219, 0.3)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              minWidth: '200px',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(209, 213, 219, 0.4)';
              e.target.style.backgroundColor = '#c1c7cd';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(209, 213, 219, 0.3)';
              e.target.style.backgroundColor = '#d1d5db';
            }}
            onClick={() => setShowCreateOrderModal(true)}
            >
              <span style={{ fontSize: '20px' }}>+</span>
              Create Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Order;
