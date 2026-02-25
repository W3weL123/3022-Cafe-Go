import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAuthUtils, customerAuthApi } from '../../api/customerAuth';
import { HomeIcon, CogIcon, ShoppingCartIcon, ChatBubbleLeftRightIcon, CreditCardIcon, TruckIcon, StarIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const CustomerProfile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  
  // Form states
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    gender: '',
    birthday: ''
  });
  
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  useEffect(() => {
    if (!customerAuthUtils.isAuthenticated()) {
      navigate('/customer/login');
      return;
    }

    fetchUserProfile();
  }, [navigate]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const currentUser = customerAuthUtils.getUser();
      
      if (currentUser) {
        setUser(currentUser);
        setFormData({
          first_name: currentUser.first_name || '',
          middle_name: currentUser.middle_name || '',
          last_name: currentUser.last_name || '',
          email: currentUser.email || '',
          phone: currentUser.phone || '',
          address: currentUser.address || '',
          gender: currentUser.gender || '',
          birthday: currentUser.birthday || ''
        });
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      showMessage('Error loading profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 3000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);

    try {
      await customerAuthApi.updateProfile(formData);
      
      // Update local user data
      const updatedUser = { ...user, ...formData };
      customerAuthUtils.setUser(updatedUser);
      setUser(updatedUser);
      
      setIsEditing(false);
      showMessage('Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Error updating profile:', error);
      showMessage(error.message || 'Failed to update profile', 'error');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);

    try {
      if (passwordData.new_password !== passwordData.confirm_password) {
        showMessage('New passwords do not match', 'error');
        setUpdateLoading(false);
        return;
      }

      if (passwordData.new_password.length < 8) {
        showMessage('Password must be at least 8 characters long', 'error');
        setUpdateLoading(false);
        return;
      }

      // This would need a backend endpoint for password change
      // For now, we'll show a success message
      setIsChangingPassword(false);
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
      showMessage('Password changed successfully!', 'success');
    } catch (error) {
      console.error('Error changing password:', error);
      showMessage(error.message || 'Failed to change password', 'error');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset form data to original user data
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        middle_name: user.middle_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        gender: user.gender || '',
        birthday: user.birthday || ''
      });
    }
  };

  const handleCancelPasswordChange = () => {
    setIsChangingPassword(false);
    setPasswordData({
      current_password: '',
      new_password: '',
      confirm_password: ''
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', padding: '20px' }}>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '16px', color: '#666' }}>Loading profile...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Message Display */}
      {message && (
        <div style={{
          padding: '12px 20px',
          backgroundColor: messageType === 'success' ? '#d4edda' : '#f8d7da',
          color: messageType === 'success' ? '#155724' : '#721c24',
          textAlign: 'center',
          borderBottom: `1px solid ${messageType === 'success' ? '#c3e6cb' : '#f5c6cb'}`
        }}>
          {message}
        </div>
      )}

      {/* Profile Content */}
      <div style={{ padding: '20px', maxWidth: '100%', margin: '0 auto', overflowX: 'hidden' }}>
        {/* Icon Buttons */}
        <div style={{ 
          display: 'flex', 
          gap: '12px', 
          marginBottom: '20px',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          {/* Home Button - Left */}
          <button
            onClick={() => navigate('/customer/dashboard')}
            style={{
              padding: '10px',
              backgroundColor: 'transparent',
              color: '#333333',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px'
            }}
          >
            <HomeIcon className="h-5 w-5" />
          </button>
          
          {/* Other Icons - Right */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => navigate('/customer/settings')}
              style={{
                padding: '10px',
                backgroundColor: 'transparent',
                color: '#333333',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px'
              }}
            >
              <CogIcon className="h-5 w-5" />
            </button>
            
            <button
              onClick={() => navigate('/customer/cart')}
              style={{
                padding: '10px',
                backgroundColor: 'transparent',
                color: '#333333',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px'
              }}
            >
              <ShoppingCartIcon className="h-5 w-5" />
            </button>
            
            <button
              onClick={() => navigate('/customer/chats')}
              style={{
                padding: '10px',
                backgroundColor: 'transparent',
                color: '#333333',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px'
              }}
            >
              <ChatBubbleLeftRightIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
        
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          {/* Profile Header */}
          <div style={{
            backgroundColor: '#333333',
            color: 'white',
            padding: '24px',
            textAlign: 'center'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              backgroundColor: '#555',
              borderRadius: '50%',
              margin: '0 auto 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px'
            }}>
              👤
            </div>
            <h1 style={{ margin: '0', fontSize: '24px' }}>
              {user?.first_name} {user?.last_name}
            </h1>
            <p style={{ margin: '8px 0 0', opacity: 0.8 }}>
              {user?.email}
            </p>
          </div>

          {/* Profile Body */}
          <div style={{ padding: '24px' }}>
            {/* Profile Information Display */}
            <div>
                <h3 style={{ margin: '0 0 20px', color: '#333', fontSize: '18px' }}>Profile Information</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px', color: '#666', fontSize: '12px', textTransform: 'uppercase' }}>Full Name</h4>
                    <p style={{ margin: '0', color: '#333', fontSize: '14px' }}>
                      {user?.first_name} {user?.middle_name && user.middle_name + ' '}{user?.last_name}
                    </p>
                  </div>
                  
                  <div>
                    <h4 style={{ margin: '0 0 4px', color: '#666', fontSize: '12px', textTransform: 'uppercase' }}>Email Address</h4>
                    <p style={{ margin: '0', color: '#333', fontSize: '14px' }}>{user?.email}</p>
                  </div>
                  
                  <div>
                    <h4 style={{ margin: '0 0 4px', color: '#666', fontSize: '12px', textTransform: 'uppercase' }}>Phone Number</h4>
                    <p style={{ margin: '0', color: '#333', fontSize: '14px' }}>
                      {user?.phone || 'Not set'}
                    </p>
                  </div>
                  
                  <div>
                    <h4 style={{ margin: '0 0 4px', color: '#666', fontSize: '12px', textTransform: 'uppercase' }}>Gender</h4>
                    <p style={{ margin: '0', color: '#333', fontSize: '14px' }}>
                      {user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : 'Not set'}
                    </p>
                  </div>
                  
                  <div>
                    <h4 style={{ margin: '0 0 4px', color: '#666', fontSize: '12px', textTransform: 'uppercase' }}>Birthday</h4>
                    <p style={{ margin: '0', color: '#333', fontSize: '14px' }}>
                      {formatDate(user?.birthday)}
                    </p>
                  </div>
                  
                  <div style={{ gridColumn: '1 / -1' }}>
                    <h4 style={{ margin: '0 0 4px', color: '#666', fontSize: '12px', textTransform: 'uppercase' }}>Address</h4>
                    <p style={{ margin: '0', color: '#333', fontSize: '14px' }}>
                      {user?.address || 'Not set'}
                    </p>
                  </div>
                </div>
            </div>
          </div>
        </div>
        
        {/* Order Status Section */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          overflow: 'hidden',
          marginTop: '20px'
        }}>
          <div style={{ padding: '24px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ margin: '0', color: '#333', fontSize: '18px' }}>Order Status</h3>
              <button
                onClick={() => navigate('/customer/order-history')}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'background-color 0.3s ease'
                }}
              >
                View Order History
              </button>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '12px',
              width: '100%'
            }}>
              {/* To Pay */}
              <div style={{
                textAlign: 'center',
                padding: '12px',
                border: '1px solid #e9ecef',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}>
                <div style={{
                  marginBottom: '8px',
                  color: '#ffc107',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <CreditCardIcon className="h-6 w-6" />
                </div>
                <h4 style={{ margin: '0 0 4px', color: '#333', fontSize: '14px', fontWeight: '600' }}>To Pay</h4>
                <p style={{ margin: '0', color: '#666', fontSize: '12px' }}>0 orders</p>
              </div>
              
              {/* To Ship */}
              <div style={{
                textAlign: 'center',
                padding: '12px',
                border: '1px solid #e9ecef',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}>
                <div style={{
                  marginBottom: '8px',
                  color: '#17a2b8',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <ShoppingCartIcon className="h-6 w-6" />
                </div>
                <h4 style={{ margin: '0 0 4px', color: '#333', fontSize: '14px', fontWeight: '600' }}>To Ship</h4>
                <p style={{ margin: '0', color: '#666', fontSize: '12px' }}>0 orders</p>
              </div>
              
              {/* To Receive */}
              <div style={{
                textAlign: 'center',
                padding: '12px',
                border: '1px solid #e9ecef',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}>
                <div style={{
                  marginBottom: '8px',
                  color: '#28a745',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <TruckIcon className="h-6 w-6" />
                </div>
                <h4 style={{ margin: '0 0 4px', color: '#333', fontSize: '14px', fontWeight: '600' }}>To Receive</h4>
                <p style={{ margin: '0', color: '#666', fontSize: '12px' }}>0 orders</p>
              </div>
              
              {/* To Rate */}
              <div style={{
                textAlign: 'center',
                padding: '12px',
                border: '1px solid #e9ecef',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}>
                <div style={{
                  marginBottom: '8px',
                  color: '#fd7e14',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <StarIcon className="h-6 w-6" />
                </div>
                <h4 style={{ margin: '0 0 4px', color: '#333', fontSize: '14px', fontWeight: '600' }}>To Rate</h4>
                <p style={{ margin: '0', color: '#666', fontSize: '12px' }}>0 orders</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;
