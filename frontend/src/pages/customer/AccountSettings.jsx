import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAuthUtils } from '../../api/customerAuth';
import { HomeIcon, ShoppingCartIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';

const AccountSettings = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isEditingName, setIsEditingName] = useState(false);

  useEffect(() => {
    if (!customerAuthUtils.isAuthenticated()) {
      navigate('/customer/login');
      return;
    }

    const currentUser = customerAuthUtils.getUser();
    setUser(currentUser);
    const fullName = `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim();
    setFormData({
      fullName: fullName,
      email: currentUser.email || '',
      phone: currentUser.phone || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setLoading(false);
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditName = () => {
    setIsEditingName(true);
  };

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    setMessage('Profile updated successfully!');
    setMessageType('success');
    
    // Split full name into first and last name for storage
    const nameParts = formData.fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    // Update user data
    const updatedUser = {
      ...user,
      firstName: firstName,
      lastName: lastName,
      phone: formData.phone
    };
    customerAuthUtils.setUser(updatedUser);
    setUser(updatedUser);
    setIsEditingName(false);
    
    setTimeout(() => setMessage(''), 3000);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      setMessage('New passwords do not match!');
      setMessageType('error');
      return;
    }
    
    if (formData.newPassword.length < 6) {
      setMessage('Password must be at least 6 characters long!');
      setMessageType('error');
      return;
    }
    
    setMessage('Password changed successfully!');
    setMessageType('success');
    
    // Clear password fields
    setFormData(prev => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }));
    
    setTimeout(() => setMessage(''), 3000);
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      customerAuthUtils.logout();
      navigate('/customer/login');
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #6c757d',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <p style={{ color: '#666' }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Icon Buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        marginBottom: '20px',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 20px 0 20px'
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
            onClick={() => navigate('/customer/profile')}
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
        </div>
      </div>

      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        {/* Message */}
        {message && (
          <div style={{
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '20px',
            backgroundColor: messageType === 'success' ? '#d4edda' : '#f8d7da',
            color: messageType === 'success' ? '#155724' : '#721c24',
            textAlign: 'center',
            borderBottom: `1px solid ${messageType === 'success' ? '#c3e6cb' : '#f5c6cb'}`
          }}>
            {message}
          </div>
        )}

        {/* Settings Content */}
        <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          {/* Header */}
          <div style={{
            padding: '20px',
            borderBottom: '1px solid #e9ecef',
            backgroundColor: '#6c757d'
          }}>
            <h2 style={{ margin: '0', color: 'white', fontSize: '24px' }}>Account Settings</h2>
          </div>

          <div style={{ padding: '20px' }}>
            {/* Profile Information */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ margin: '0 0 20px', color: '#333', fontSize: '18px' }}>Profile Information</h3>
              <form onSubmit={handleProfileUpdate}>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', color: '#666', fontSize: '14px' }}>Full Name</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      readOnly={!isEditingName}
                      style={{
                        flex: 1,
                        padding: '10px',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        fontSize: '14px',
                        outline: 'none',
                        backgroundColor: isEditingName ? 'white' : '#f8f9fa',
                        cursor: isEditingName ? 'text' : 'not-allowed'
                      }}
                      required
                    />
                    {!isEditingName ? (
                      <button
                        type="button"
                        onClick={handleEditName}
                        style={{
                          padding: '10px 20px',
                          backgroundColor: '#6c757d',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: '500',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        Edit
                      </button>
                    ) : (
                      <button
                        type="submit"
                        style={{
                          padding: '10px 20px',
                          backgroundColor: '#28a745',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: '500',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        Save
                      </button>
                    )}
                  </div>
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', color: '#666', fontSize: '14px' }}>Email Address</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      readOnly
                      style={{
                        flex: 1,
                        padding: '10px',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        fontSize: '14px',
                        outline: 'none',
                        backgroundColor: '#f8f9fa',
                        cursor: 'not-allowed'
                      }}
                    />
                    <button
                      type="button"
                      disabled
                      style={{
                        padding: '10px 20px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'not-allowed',
                        fontSize: '14px',
                        fontWeight: '500',
                        whiteSpace: 'nowrap',
                        opacity: '0.6'
                      }}
                    >
                      Edit
                    </button>
                  </div>
                  <small style={{ color: '#666', fontSize: '12px' }}>Email cannot be changed</small>
                </div>
                
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', color: '#666', fontSize: '14px' }}>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                </div>
                
                </form>
            </div>

            {/* Change Password */}
            <div style={{ marginBottom: '30px', paddingTop: '30px', borderTop: '1px solid #e9ecef' }}>
              <h3 style={{ margin: '0 0 20px', color: '#333', fontSize: '18px' }}>Change Password</h3>
              <form onSubmit={handlePasswordChange}>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', color: '#666', fontSize: '14px' }}>Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    required
                  />
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', color: '#666', fontSize: '14px' }}>New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    required
                  />
                </div>
                
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', color: '#666', fontSize: '14px' }}>Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  Change Password
                </button>
              </form>
            </div>

            {/* Delete Account */}
            <div style={{ paddingTop: '30px', borderTop: '1px solid #e9ecef' }}>
              <h3 style={{ margin: '0 0 20px', color: '#333', fontSize: '18px' }}>Danger Zone</h3>
              <p style={{ color: '#666', fontSize: '14px', marginBottom: '15px' }}>
                Once you delete your account, there is no going back. Please be certain.
              </p>
              <button
                onClick={handleDeleteAccount}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;
