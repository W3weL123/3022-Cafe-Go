import React, { useState, useEffect } from 'react';
import { notificationsApi, notificationUtils } from '../api/notifications';
import { BellIcon } from '@heroicons/react/24/outline';

const NotificationBell = ({ notificationCount = 0, size = '20px' }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Convert size to Heroicon class
  const getIconClass = () => {
    const numSize = parseInt(size);
    if (numSize <= 16) return 'h-4 w-4';
    if (numSize <= 18) return 'h-4.5 w-4.5';
    if (numSize <= 20) return 'h-5 w-5';
    if (numSize <= 22) return 'h-5.5 w-5.5';
    return 'h-6 w-6';
  };

  // Fetch notifications and unread count
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const [notificationsData, countData] = await Promise.all([
        notificationsApi.getNotifications(),
        notificationsApi.getUnreadCount()
      ]);
      
      setNotifications(notificationsData);
      setUnreadCount(countData.count);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await notificationsApi.markAsRead(notificationId);
      
      // Update local state
      setNotifications(prev => 
        prev.map(n => 
          n.notification_id === notificationId 
            ? { ...n, is_read: true } 
            : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      
      setNotifications(prev => 
        prev.map(n => ({ ...n, is_read: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Fetch notifications on component mount and when dropdown opens
  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (showNotifications) {
      fetchNotifications();
    }
  }, [showNotifications]);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {/* Bell Icon */}
      <div
        style={{
          color: 'white',
          cursor: 'pointer',
          position: 'relative',
          padding: '5px'
        }}
        onClick={() => setShowNotifications(!showNotifications)}
      >
        <BellIcon className={getIconClass()} />
        
        {/* Notification Badge */}
        {unreadCount > 0 && (
          <div style={{
            position: 'absolute',
            top: '-2px',
            right: '-2px',
            backgroundColor: '#e74c3c',
            color: 'white',
            borderRadius: '50%',
            width: `calc(${size} * 0.9)`,
            height: `calc(${size} * 0.9)`,
            fontSize: `calc(${size} * 0.55)`,
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `2px solid #34495e`
          }}>
            {unreadCount}
          </div>
        )}
      </div>

      {/* Notifications Dropdown */}
      {showNotifications && (
        <div style={{
          position: 'absolute',
          top: '40px',
          right: '0',
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          width: '300px',
          maxHeight: '400px',
          overflowY: 'auto',
          zIndex: 1000,
          border: '1px solid #e1e8ed'
        }}>
          {/* Header */}
          <div style={{
            padding: '15px',
            borderBottom: '1px solid #e1e8ed',
            fontWeight: 'bold',
            color: '#2c3e50'
          }}>
            Notifications
          </div>

          {/* Notifications List */}
          {loading ? (
            <div style={{
              padding: '20px',
              textAlign: 'center',
              color: '#6c757d',
              fontSize: '14px'
            }}>
              Loading...
            </div>
          ) : notifications.length > 0 ? (
            notifications.map(notification => (
              <div
                key={notification.notification_id}
                style={{
                  padding: '12px 15px',
                  borderBottom: '1px solid #f0f3f4',
                  backgroundColor: notification.is_read ? 'white' : '#f8f9fa',
                  cursor: 'pointer'
                }}
                onClick={() => {
                  if (!notification.is_read) {
                    markAsRead(notification.notification_id);
                  }
                }}
              >
                <div style={{
                  fontSize: '14px',
                  color: '#2c3e50',
                  marginBottom: '4px',
                  fontWeight: notification.is_read ? 'normal' : 'bold'
                }}>
                  {notification.message}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#6c757d'
                }}>
                  {notification.time_ago}
                </div>
              </div>
            ))
          ) : (
            <div style={{
              padding: '20px',
              textAlign: 'center',
              color: '#6c757d',
              fontSize: '14px'
            }}>
              No notifications
            </div>
          )}

          {/* Footer */}
          {notifications.length > 0 && (
            <div style={{
              padding: '10px 15px',
              borderTop: '1px solid #e1e8ed',
              textAlign: 'center'
            }}>
              <div 
                style={{
                  color: '#3498db',
                  fontSize: '13px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
                onClick={markAllAsRead}
              >
                Mark all as read
              </div>
            </div>
          )}
        </div>
      )}

      {/* Overlay to close dropdown when clicking outside */}
      {showNotifications && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
          }}
          onClick={() => setShowNotifications(false)}
        />
      )}
    </div>
  );
};

export default NotificationBell;
