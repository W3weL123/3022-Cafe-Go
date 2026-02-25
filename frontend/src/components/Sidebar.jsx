import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { theme, createStyles } from '../theme';
import {
  HomeIcon,
  ShoppingCartIcon,
  ClockIcon,
  ClipboardDocumentListIcon,
  Bars3Icon,
  CurrencyDollarIcon,
  CubeIcon,
  MegaphoneIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  ChartBarIcon,
  ChevronDownIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const Sidebar = ({ isOpen, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [screenHeight, setScreenHeight] = useState(window.innerHeight);
  const [expandedItems, setExpandedItems] = useState({});
  
  useEffect(() => {
    const handleResize = () => {
      setScreenHeight(window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Function to determine if a menu item is active based on current path
  const isMenuItemActive = (itemLabel) => {
    const currentPath = location.pathname;
    switch (itemLabel) {
      case 'Home':
        return currentPath === '/admin/dashboard';
      case 'Orders':
        return currentPath === '/admin/orders';
      case 'Order Queue':
        return currentPath === '/admin/order-queue';
      case 'Order History':
        return currentPath === '/admin/order-history';
      case 'Menu':
        return currentPath === '/admin/menu';
      case 'Sales':
        return currentPath === '/admin/sales';
      case 'Inventory':
        return currentPath === '/admin/inventory';
      case 'Announcement':
        return currentPath === '/admin/announcements';
      case 'Feedback':
        return currentPath === '/admin/feedback';
      default:
        return false;
    }
  };

  const menuItems = [
    { icon: <HomeIcon className="h-5 w-5" />, label: 'Home', active: isMenuItemActive('Home') },
    { icon: <ShoppingCartIcon className="h-5 w-5" />, label: 'Orders', active: isMenuItemActive('Orders') },
    { icon: <ClockIcon className="h-5 w-5" />, label: 'Order Queue', active: isMenuItemActive('Order Queue') },
    { icon: <ClipboardDocumentListIcon className="h-5 w-5" />, label: 'Order History', active: isMenuItemActive('Order History') },
    { icon: <DocumentTextIcon className="h-5 w-5" />, label: 'Menu', active: isMenuItemActive('Menu') },
    { icon: <CurrencyDollarIcon className="h-5 w-5" />, label: 'Sales', active: isMenuItemActive('Sales') },
    { icon: <CubeIcon className="h-5 w-5" />, label: 'Inventory', active: isMenuItemActive('Inventory') },
    { icon: <MegaphoneIcon className="h-5 w-5" />, label: 'Announcement', active: isMenuItemActive('Announcement') },
    { 
      icon: <UserGroupIcon className="h-5 w-5" />, 
      label: 'Accounts', 
      active: false, // Accounts doesn't have a direct route
      hasDropdown: true,
      submenu: [
        { label: 'Profile' },
        { label: 'Accounts' },
        { label: 'Create Account' },
      ]
    },
    { icon: <ChatBubbleLeftRightIcon className="h-5 w-5" />, label: 'Feedback', active: isMenuItemActive('Feedback') },
    { icon: <ChartBarIcon className="h-5 w-5" />, label: 'Reports', active: false }, // Reports doesn't have a route yet
  ];

  const toggleDropdown = (label) => {
    setExpandedItems(prev => ({
      ...prev,
      [label]: !prev[label]
    }));
  };

  const handleMenuClick = (item) => {
    if (item.label === 'Home') {
      navigate('/admin/dashboard');
    } else if (item.label === 'Orders') {
      navigate('/admin/orders');
    } else if (item.label === 'Order Queue') {
      navigate('/admin/order-queue');
    } else if (item.label === 'Order History') {
      navigate('/admin/order-history');
    } else if (item.label === 'Menu') {
      navigate('/admin/menu');
    } else if (item.label === 'Sales') {
      navigate('/admin/sales');
    } else if (item.label === 'Inventory') {
      navigate('/admin/inventory');
    } else if (item.label === 'Announcement') {
      navigate('/admin/announcements');
    } else if (item.label === 'Feedback') {
      navigate('/admin/feedback');
    }
    // Add more navigation logic for other items as needed
  };

  // Calculate dynamic padding based on screen height
  const getDynamicPadding = () => {
    const headerHeight = 60; // Height of hamburger menu section
    const availableHeight = screenHeight - headerHeight;
    const itemCount = menuItems.length;
    
    // Calculate padding to fit all items
    if (screenHeight < 600) {
      return '8px 0'; // Small screens - minimal padding
    } else if (screenHeight < 800) {
      return '10px 0'; // Medium screens
    } else {
      return '15px 0'; // Large screens - original padding
    }
  };

  const getItemPadding = () => {
    if (screenHeight < 600) {
      return isOpen ? '10px 20px' : '10px'; // Small screens
    } else if (screenHeight < 800) {
      return isOpen ? '12px 20px' : '12px'; // Medium screens
    } else {
      return isOpen ? '15px 20px' : '15px'; // Large screens
    }
  };

  const getIconSize = () => {
    if (screenHeight < 600) return '20px'; // Consistent size for all screens
    if (screenHeight < 800) return '20px'; // Consistent size for all screens  
    return '20px'; // Consistent size for all screens
  };

  const getLabelSize = () => {
    if (screenHeight < 600) return '12px'; // Small screens
    if (screenHeight < 800) return '13px'; // Medium screens
    return '14px'; // Large screens
  };

  return (
    <div style={{
      ...createStyles.sidebar,
      width: isOpen ? '250px' : '70px',
      transition: 'width 0.2s ease',
    }}>
      {/* Hamburger Menu */}
      <div style={{
        padding: '20px',
        borderBottom: `1px solid ${theme.colors.border.primary}`,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isOpen ? 'flex-start' : 'center',
        flexShrink: 0,
        height: '60px'
      }} onClick={onToggle}>
        <div style={{ 
          color: theme.colors.text.primary,
          transition: theme.transitions.normal,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: '20px',
          height: '20px'
        }}>
          <Bars3Icon className="h-5 w-5" />
        </div>
        {isOpen && (
          <span style={{ 
            color: theme.colors.text.primary, 
            marginLeft: '15px', 
            fontSize: getLabelSize(),
            transition: theme.transitions.normal,
            opacity: 1,
            whiteSpace: 'nowrap'
          }}>
            Menu
          </span>
        )}
      </div>

      {/* Menu Items */}
      <nav style={{ 
        flex: 1, 
        padding: getDynamicPadding(),
        overflowY: 'auto',
        scrollbarWidth: 'thin',
        scrollbarColor: `${theme.colors.border.primary} ${theme.colors.background.sidebar}`
      }}>
        {menuItems.map((item, index) => (
          <div key={index}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: getItemPadding(),
                cursor: 'pointer',
                backgroundColor: item.active ? theme.colors.background.activeHighlight : 'transparent',
                borderLeft: item.active ? `3px solid ${theme.colors.text.primary}` : '3px solid transparent',
                color: theme.colors.text.primary,
                transition: theme.transitions.normal,
                textDecoration: 'none',
                fontSize: getLabelSize(),
                fontWeight: item.active ? '600' : '400'
              }}
              onMouseEnter={(e) => {
                if (!item.active) {
                  e.currentTarget.style.backgroundColor = theme.colors.background.active;
                  e.currentTarget.style.borderLeft = `3px solid ${theme.colors.text.secondary}`;
                }
              }}
              onMouseLeave={(e) => {
                if (!item.active) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderLeft = '3px solid transparent';
                }
              }}
              onClick={() => {
                if (item.hasDropdown) {
                  toggleDropdown(item.label);
                } else {
                  handleMenuClick(item);
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ 
                  color: theme.colors.text.primary,
                  transition: theme.transitions.normal,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: getIconSize(),
                  height: getIconSize()
                }}>
                  {item.icon}
                </div>
                {isOpen && (
                  <span style={{ 
                    marginLeft: '15px',
                    transition: theme.transitions.normal,
                    opacity: 1,
                    whiteSpace: 'nowrap'
                  }}>
                    {item.label}
                  </span>
                )}
              </div>
              
              {/* Dropdown Arrow for Accounts */}
              {isOpen && item.hasDropdown && (
                <div style={{ 
                  opacity: 0.7,
                  transform: expandedItems[item.label] ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <ChevronDownIcon className="h-4 w-4" />
                </div>
              )}
            </div>

            {/* Submenu Items */}
            {isOpen && item.hasDropdown && expandedItems[item.label] && (
              <div style={{ paddingLeft: '30px' }}>
                {item.submenu.map((subItem, subIndex) => (
                  <div
                    key={subIndex}
                    style={{
                      padding: getItemPadding(),
                      cursor: 'pointer',
                      color: theme.colors.text.primary,
                      fontSize: getLabelSize(),
                      opacity: 0.8,
                      transition: theme.transitions.normal,
                      borderRadius: theme.borderRadius.sm,
                      margin: '2px 0'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = theme.colors.background.active;
                      e.currentTarget.style.opacity = '1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.opacity = '0.8';
                    }}
                  >
                    {subItem.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
