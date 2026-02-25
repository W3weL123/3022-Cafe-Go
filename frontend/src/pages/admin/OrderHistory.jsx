import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { theme, createStyles } from '../../theme';
import { ordersApi, orderUtils } from '../../api/orders';

const OrderHistory = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orderHistory, setOrderHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchOrderHistory();
  }, []);

  const fetchOrderHistory = async () => {
    setLoading(true);
    try {
      const data = await ordersApi.getOrderHistory();
      setOrderHistory(data);
    } catch (error) {
      console.error('Error fetching order history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return orderUtils.getStatusColor(status, theme);
  };

  const getOrderTypeIcon = (orderType) => {
    return orderType.toLowerCase() === 'dine-in' ? '🍽️' : '🥡';
  };

  const filteredOrders = orderHistory.filter(order => {
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const matchesSearch = searchTerm === '' || 
      order.order_id.toString().includes(searchTerm) ||
      order.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const formatTime = (timeString) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (timeString) => {
    const date = new Date(timeString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateDuration = (startTime, endTime) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diffInMinutes = Math.floor((end - start) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m`;
    } else {
      const hours = Math.floor(diffInMinutes / 60);
      const minutes = diffInMinutes % 60;
      return `${hours}h ${minutes}m`;
    }
  };

  return (
    <div style={createStyles.mainLayout}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div style={createStyles.contentArea}>
        <Navbar title="Order History" notificationCount={0} />

        {/* Main Content */}
        <main style={createStyles.mainContent}>
          {/* History Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: theme.spacing.md,
            marginBottom: theme.spacing.xl
          }}>
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.status.success }}>
                  {orderHistory.filter(o => o.status === 'Delivered/Completed').length}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Completed Orders
                </div>
              </div>
            </div>
            
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.status.error }}>
                  {orderHistory.filter(o => o.status === 'Cancelled').length}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Cancelled Orders
                </div>
              </div>
            </div>
            
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.status.warning }}>
                  {orderHistory.filter(o => o.status === 'Refunded').length}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Refunded Orders
                </div>
              </div>
            </div>
            
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.text.primary }}>
                  {orderHistory.length}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Total History
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          <div style={{
            display: 'flex',
            gap: theme.spacing.md,
            marginBottom: theme.spacing.lg,
            alignItems: 'center',
            flexWrap: 'wrap'
          }}>
            {/* Search Bar */}
            <div style={{ flex: 1, minWidth: '200px' }}>
              <input
                type="text"
                placeholder="Search by order ID or customer name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: theme.colors.background.active,
                  border: `1px solid ${theme.colors.border.primary}`,
                  borderRadius: theme.borderRadius.sm,
                  color: theme.colors.text.primary,
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Filter Tabs */}
            <div style={{
              display: 'flex',
              gap: theme.spacing.sm,
              borderBottom: `1px solid ${theme.colors.border.primary}`,
              paddingBottom: theme.spacing.sm
            }}>
              {['all', 'Delivered/Completed', 'Cancelled', 'Refunded'].map((status) => (
                <button
                  key={status}
                  style={{
                    ...createStyles.button,
                    backgroundColor: filterStatus === status ? theme.colors.background.active : 'transparent',
                    color: theme.colors.text.primary,
                    padding: '8px 16px',
                    borderRadius: theme.borderRadius.md,
                    border: 'none',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    fontWeight: filterStatus === status ? 'bold' : 'normal',
                    fontSize: status === 'Delivered/Completed' ? '12px' : '14px'
                  }}
                  onClick={() => setFilterStatus(status)}
                >
                  {status === 'Delivered/Completed' ? 'Completed' : status}
                </button>
              ))}
            </div>
          </div>

          {/* Order History List */}
          <div style={{
            display: 'grid',
            gap: theme.spacing.md
          }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px' }}>
                  Loading order history...
                </p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px', opacity: 0.7 }}>
                  {searchTerm || filterStatus !== 'all' 
                    ? 'No orders found matching your criteria' 
                    : 'No order history found'}
                </p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div key={order.order_id} style={createStyles.card}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: theme.spacing.md
                  }}>
                    {/* Order Info */}
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: theme.spacing.sm,
                        marginBottom: theme.spacing.sm
                      }}>
                        <span style={{ fontSize: '20px' }}>
                          {getOrderTypeIcon(order.order_type)}
                        </span>
                        <h3 style={{ 
                          ...createStyles.heading, 
                          fontSize: '18px',
                          margin: 0 
                        }}>
                          Order #{order.order_id}
                        </h3>
                        <span style={{
                          backgroundColor: getStatusColor(order.status),
                          color: 'white',
                          padding: '4px 8px',
                          borderRadius: theme.borderRadius.sm,
                          fontSize: '12px',
                          fontWeight: 'bold',
                          textTransform: 'uppercase'
                        }}>
                          {order.status}
                        </span>
                      </div>
                      
                      <div style={{ ...createStyles.bodyText, fontSize: '14px', marginBottom: theme.spacing.sm }}>
                        <strong>Customer:</strong> {order.customer_name}
                      </div>
                      
                      <div style={{ ...createStyles.bodyText, fontSize: '14px', marginBottom: theme.spacing.sm }}>
                        <strong>Items:</strong> {order.items?.length || 0} items • 
                        <strong> Total:</strong> P{order.total_amount?.toFixed(2) || '0.00'}
                      </div>
                      
                      <div style={{ 
                        display: 'flex', 
                        gap: theme.spacing.lg,
                        fontSize: '12px',
                        color: theme.colors.text.secondary,
                        marginBottom: theme.spacing.sm
                      }}>
                        <span>
                          <strong>Date:</strong> {formatDate(order.created_at)}
                        </span>
                        <span>
                          <strong>Time:</strong> {formatTime(order.created_at)}
                        </span>
                        {order.updated_at && order.updated_at !== order.created_at && (
                          <span>
                            <strong>Duration:</strong> {calculateDuration(order.created_at, order.updated_at)}
                          </span>
                        )}
                      </div>
                      
                      {order.delivery_address && (
                        <div style={{ 
                          ...createStyles.bodyText, 
                          fontSize: '12px', 
                          color: theme.colors.text.secondary,
                          fontStyle: 'italic'
                        }}>
                          <strong>Delivery:</strong> {order.delivery_address}
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: theme.spacing.sm,
                      alignItems: 'flex-end'
                    }}>
                      <button
                        style={{
                          ...createStyles.button,
                          backgroundColor: theme.colors.background.active,
                          color: theme.colors.text.primary,
                          padding: '8px 16px',
                          fontSize: '12px'
                        }}
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowOrderDetails(true);
                        }}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      {/* Order Details Modal */}
      {showOrderDetails && selectedOrder && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000
        }}>
          <div style={{
            backgroundColor: theme.colors.background.sidebar,
            padding: '30px',
            borderRadius: theme.borderRadius.lg,
            width: '90%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflowY: 'auto',
            position: 'relative'
          }}>
            {/* Close Button */}
            <button
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                backgroundColor: 'transparent',
                border: 'none',
                color: theme.colors.text.primary,
                fontSize: '24px',
                cursor: 'pointer',
                padding: '5px'
              }}
              onClick={() => {
                setShowOrderDetails(false);
                setSelectedOrder(null);
              }}
            >
              ×
            </button>

            {/* Modal Header */}
            <h2 style={{
              ...createStyles.heading,
              fontSize: '24px',
              marginBottom: '25px',
              textAlign: 'center'
            }}>
              Order Details - #{selectedOrder.order_id}
            </h2>

            {/* Order Information */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ ...createStyles.bodyText, fontSize: '14px', marginBottom: '10px' }}>
                <strong>Customer:</strong> {selectedOrder.customer_name}
              </div>
              <div style={{ ...createStyles.bodyText, fontSize: '14px', marginBottom: '10px' }}>
                <strong>Order Type:</strong> {selectedOrder.order_type} {getOrderTypeIcon(selectedOrder.order_type)}
              </div>
              <div style={{ ...createStyles.bodyText, fontSize: '14px', marginBottom: '10px' }}>
                <strong>Status:</strong> 
                <span style={{
                  backgroundColor: getStatusColor(selectedOrder.status),
                  color: 'white',
                  padding: '2px 8px',
                  borderRadius: theme.borderRadius.sm,
                  fontSize: '12px',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  marginLeft: '8px'
                }}>
                  {selectedOrder.status}
                </span>
              </div>
              {selectedOrder.delivery_address && (
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginBottom: '10px' }}>
                  <strong>Delivery Address:</strong> {selectedOrder.delivery_address}
                </div>
              )}
              <div style={{ ...createStyles.bodyText, fontSize: '14px', marginBottom: '10px' }}>
                <strong>Order Date:</strong> {formatDate(selectedOrder.created_at)} at {formatTime(selectedOrder.created_at)}
              </div>
              {selectedOrder.updated_at && selectedOrder.updated_at !== selectedOrder.created_at && (
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginBottom: '10px' }}>
                  <strong>Updated:</strong> {formatDate(selectedOrder.updated_at)} at {formatTime(selectedOrder.updated_at)}
                </div>
              )}
              {selectedOrder.updated_at && selectedOrder.updated_at !== selectedOrder.created_at && (
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginBottom: '10px' }}>
                  <strong>Order Duration:</strong> {calculateDuration(selectedOrder.created_at, selectedOrder.updated_at)}
                </div>
              )}
            </div>

            {/* Order Items */}
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ ...createStyles.heading, fontSize: '18px', marginBottom: '15px' }}>
                Order Items
              </h3>
              {selectedOrder.items?.map((item, index) => (
                <div key={index} style={{
                  ...createStyles.card,
                  padding: '12px',
                  marginBottom: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ ...createStyles.bodyText, fontSize: '14px', fontWeight: 'bold' }}>
                      {item.name}
                    </div>
                    <div style={{ ...createStyles.bodyText, fontSize: '12px', opacity: 0.8 }}>
                      Qty: {item.quantity}
                    </div>
                  </div>
                  <div style={{ ...createStyles.bodyText, fontSize: '14px', fontWeight: 'bold' }}>
                    P{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Total Amount */}
            <div style={{
              ...createStyles.card,
              padding: '15px',
              textAlign: 'right',
              marginBottom: '20px'
            }}>
              <div style={{ ...createStyles.bodyText, fontSize: '18px', fontWeight: 'bold' }}>
                Total Amount: P{selectedOrder.total_amount?.toFixed(2) || '0.00'}
              </div>
            </div>

            {/* Action Button */}
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => {
                  setShowOrderDetails(false);
                  setSelectedOrder(null);
                }}
                style={{
                  ...createStyles.button,
                  backgroundColor: theme.colors.background.active,
                  color: theme.colors.text.primary,
                  padding: '12px 24px'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
