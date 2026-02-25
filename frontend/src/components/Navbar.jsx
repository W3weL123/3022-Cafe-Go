import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NotificationBell from './NotificationBell';
import ConfirmDialog from './ConfirmDialog';
import { theme, createStyles } from '../theme';
import { authApi, authUtils } from '../api';
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

const Navbar = ({ title, notificationCount = 0 }) => {
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    setShowLogoutDialog(true);
  };

  const confirmLogout = async () => {
    try {
      await authApi.logout();
      navigate('/admin/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Still navigate to login on error
      navigate('/admin/login');
    }
  };

  const cancelLogout = () => {
    setShowLogoutDialog(false);
  };
  
  useEffect(() => {
    const handleResize = () => {
      setScreenWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Responsive sizing functions
  const getPadding = () => {
    if (screenWidth < 768) return '15px 20px'; // Mobile
    if (screenWidth < 1024) return '18px 25px'; // Tablet
    return '20px 30px'; // Desktop
  };

  const getTitleSize = () => {
    if (screenWidth < 768) return '18px'; // Mobile
    if (screenWidth < 1024) return '20px'; // Tablet
    return '24px'; // Desktop
  };

  const getNotificationSize = () => {
    if (screenWidth < 768) return '18px'; // Mobile
    if (screenWidth < 1024) return '20px'; // Tablet
    return '22px'; // Desktop
  };

  // Truncate title for small screens
  const getDisplayTitle = () => {
    if (screenWidth < 480) {
      // For very small screens, show abbreviated title
      if (title.includes('Dashboard')) return 'Dashboard';
      if (title.includes('Management')) return title.replace(' Management', '');
      if (title.length > 15) return title.substring(0, 12) + '...';
      return title;
    }
    return title;
  };

  return (
    <header style={{
      ...createStyles.navbar,
      padding: getPadding(),
    }}>
      {/* Title Section */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        flex: 1,
        minWidth: 0, // Allows text truncation
        marginRight: '15px'
      }}>
        <h1 style={{ 
          ...createStyles.heading,
          fontSize: getTitleSize(),
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          lineHeight: '1.2'
        }}>
          {getDisplayTitle()}
        </h1>
      </div>

      {/* Notification Section */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        flexShrink: 0
      }}>
        <NotificationBell notificationCount={notificationCount} size={getNotificationSize()} />
        
        {/* Logout Button */}
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: '#cccccc',
            border: '1px solid #cccccc',
            borderRadius: theme.borderRadius.sm,
            color: '#333333',
            padding: '8px 16px',
            fontSize: screenWidth < 768 ? '12px' : '14px',
            cursor: 'pointer',
            transition: theme.transitions.normal,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#999999';
            e.target.style.borderColor = '#999999';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#cccccc';
            e.target.style.borderColor = '#cccccc';
          }}
        >
          <ArrowRightOnRectangleIcon className="h-4 w-4" />
          {screenWidth >= 768 && <span>Logout</span>}
        </button>
      </div>
      
      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showLogoutDialog}
        title="Confirm Logout"
        message="Are you sure you want to logout? You will need to login again to access the admin dashboard."
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
        confirmText="Logout"
        cancelText="Cancel"
        confirmColor="#dc3545"
      />
    </header>
  );
};

export default Navbar;
