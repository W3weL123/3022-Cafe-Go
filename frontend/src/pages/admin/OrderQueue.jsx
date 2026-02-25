import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { theme, createStyles } from '../../theme';
import { ordersApi, orderUtils } from '../../api/orders';

const OrderQueue = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orderQueue, setOrderQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchOrderQueue();
  }, []);

  const fetchOrderQueue = async () => {
    setLoading(true);
    try {
      const data = await ordersApi.getOrderQueue();
      setOrderQueue(data);
    } catch (error) {
      console.error('Error fetching order queue:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await ordersApi.updateOrderStatusAlt(orderId, newStatus);
      fetchOrderQueue(); // Refresh the queue
      setShowOrderDetails(false);
      setSelectedOrder(null);
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const getStatusColor = (status) => {
    return orderUtils.getStatusColor(status, theme);
  };

  const getOrderTypeIcon = (orderType) => {
    return orderType.toLowerCase() === 'dine-in' ? '🍽️' : '🥡';
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return theme.colors.status.error;
      case 'medium':
        return theme.colors.status.warning;
      case 'low':
        return theme.colors.status.success;
      default:
        return theme.colors.text.secondary;
    }
  };

  const filteredOrders = filterStatus === 'all' 
    ? orderQueue 
    : orderQueue.filter(order => order.status === filterStatus);

  const formatTime = (timeString) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const calculateWaitTime = (orderTime) => {
    const now = new Date();
    const orderDate = new Date(orderTime);
    const diffInMinutes = Math.floor((now - orderDate) / (1000 * 60));
    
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
        <Navbar title="Order Queue" notificationCount={orderQueue.length} />

        {/* Main Content */}
        <main style={createStyles.mainContent}>
          {/* Queue Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: theme.spacing.md,
            marginBottom: theme.spacing.xl
          }}>
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.status.warning }}>
                  {orderQueue.filter(o => o.status === 'Pending').length}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Pending Orders
                </div>
              </div>
            </div>
            
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.status.info }}>
                  {orderQueue.filter(o => o.status === 'Preparing').length}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Preparing
                </div>
              </div>
            </div>
            
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.status.success }}>
                  {orderQueue.filter(o => o.status === 'Ready for Pickup/Delivery' || o.status === 'Ready for claim').length}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Ready for Pickup
                </div>
              </div>
            </div>
            
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.text.primary }}>
                  {orderQueue.length}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Total in Queue
                </div>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div style={{
            display: 'flex',
            gap: theme.spacing.sm,
            marginBottom: theme.spacing.lg,
            borderBottom: `1px solid ${theme.colors.border.primary}`,
            paddingBottom: theme.spacing.sm
          }}>
            {['all', 'Pending', 'Confirmed', 'Preparing', 'Ready for Pickup/Delivery'].map((status) => (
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
                  fontSize: status === 'Ready for Pickup/Delivery' ? '12px' : '14px'
                }}
                onClick={() => setFilterStatus(status)}
              >
                {status === 'Ready for Pickup/Delivery' ? 'Ready' : status}
              </button>
            ))}
          </div>

          {/* Order Queue List */}
          <div style={{
            display: 'grid',
            gap: theme.spacing.md
          }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px' }}>
                  Loading order queue...
                </p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px', opacity: 0.7 }}>
                  No orders in queue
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
                        {order.priority && (
                          <span style={{
                            backgroundColor: getPriorityColor(order.priority),
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: theme.borderRadius.sm,
                            fontSize: '12px',
                            fontWeight: 'bold',
                            textTransform: 'uppercase'
                          }}>
                            {order.priority} Priority
                          </span>
                        )}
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
                        color: theme.colors.text.secondary
                      }}>
                        <span>
                          <strong>Order Time:</strong> {formatTime(order.created_at)}
                        </span>
                        <span>
                          <strong>Wait Time:</strong> {calculateWaitTime(order.created_at)}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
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
                <strong>Order Time:</strong> {formatTime(selectedOrder.created_at)}
              </div>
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

            {/* Action Buttons */}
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

export default OrderQueue;
