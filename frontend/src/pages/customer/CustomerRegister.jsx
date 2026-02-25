import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { customerAuthApi, customerAuthUtils } from '../../api/customerAuth';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

const CustomerRegister = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Password validation
  const passwordRequirements = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };

  const isPasswordValid = Object.values(passwordRequirements).every(Boolean);
  const doPasswordsMatch = password === confirmPassword && password !== '';

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Validate input
    if (!customerAuthUtils.validateEmail(email)) {
      alert('Please enter a valid email address');
      return;
    }
    
    if (!isPasswordValid) {
      alert('Please ensure all password requirements are met');
      return;
    }
    
    if (!doPasswordsMatch) {
      alert('Passwords do not match');
      return;
    }
    
    if (!customerAuthUtils.validatePhone(phoneNumber)) {
      alert('Please enter a valid Philippine mobile number (e.g., 09XXXXXXXXX)');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Navigate to step 2 with user data
      navigate('/customer/register/step2', { 
        state: { email, password, phoneNumber } 
      });
    } catch (error) {
      console.error('Registration error:', error);
      alert(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="flex items-center justify-center"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: "url('/coffee.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        margin: 0,
        padding: 0,
        boxSizing: 'border-box'
      }}
    >
      {/* Logo in top-left corner */}
      <div 
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}
      >
        <img 
          src="/logo.jpeg" 
          alt="3022 Cafe Logo" 
          style={{
            height: '40px',
            width: 'auto'
          }}
        />
        <span style={{
          color: 'white',
          fontSize: '16px',
          fontWeight: 'bold',
          textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
        }}>
          3022 CAFE<br />
          TASTE THAT MATTERS
        </span>
      </div>

      {/* Registration Card */}
      <div 
        style={{
          backgroundColor: 'white',
          padding: '40px',
          borderRadius: '16px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          width: '100%',
          maxWidth: '450px',
          margin: '0 16px',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ 
            fontSize: '28px', 
            fontWeight: 'bold', 
            color: '#1f2937', 
            marginBottom: '8px',
            letterSpacing: '2px'
          }}>
            REGISTER
          </h1>
          <p style={{ color: '#6b7280', fontSize: '14px' }}>
            Step 1 of 2
          </p>
        </div>
        
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label htmlFor="email" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.2s',
                boxSizing: 'border-box'
              }}
              placeholder="Enter your email"
              required
            />
          </div>
          
          <div>
            <label htmlFor="password" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.2s',
                boxSizing: 'border-box'
              }}
              placeholder="Enter your password"
              required
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.2s',
                boxSizing: 'border-box',
                borderColor: confirmPassword && !doPasswordsMatch ? '#ef4444' : '#d1d5db'
              }}
              placeholder="Confirm your password"
              required
            />
            {confirmPassword && !doPasswordsMatch && (
              <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                Passwords do not match
              </p>
            )}
          </div>

          {/* Password Requirements */}
          <div style={{ 
            backgroundColor: '#f9fafb', 
            padding: '16px', 
            borderRadius: '8px', 
            border: '1px solid #e5e7eb' 
          }}>
            <p style={{ 
              fontSize: '14px', 
              fontWeight: '500', 
              color: '#374151', 
              marginBottom: '12px' 
            }}>
              Password must contain:
            </p>
            <ul style={{ 
              margin: 0, 
              paddingLeft: '20px', 
              fontSize: '12px', 
              color: '#6b7280',
              listStyle: 'none',
              padding: 0
            }}>
              <li style={{ 
                marginBottom: '4px',
                color: passwordRequirements.minLength ? '#10b981' : '#6b7280',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                {passwordRequirements.minLength ? 
                  <CheckIcon className="h-4 w-4" style={{ color: '#10b981' }} /> : 
                  <XMarkIcon className="h-4 w-4" style={{ color: '#6b7280' }} />
                }
                At least 8 characters
              </li>
              <li style={{ 
                marginBottom: '4px',
                color: passwordRequirements.hasUppercase ? '#10b981' : '#6b7280',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                {passwordRequirements.hasUppercase ? 
                  <CheckIcon className="h-4 w-4" style={{ color: '#10b981' }} /> : 
                  <XMarkIcon className="h-4 w-4" style={{ color: '#6b7280' }} />
                }
                One uppercase letter
              </li>
              <li style={{ 
                marginBottom: '4px',
                color: passwordRequirements.hasLowercase ? '#10b981' : '#6b7280',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                {passwordRequirements.hasLowercase ? 
                  <CheckIcon className="h-4 w-4" style={{ color: '#10b981' }} /> : 
                  <XMarkIcon className="h-4 w-4" style={{ color: '#6b7280' }} />
                }
                One lowercase letter
              </li>
              <li style={{ 
                marginBottom: '4px',
                color: passwordRequirements.hasNumber ? '#10b981' : '#6b7280',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                {passwordRequirements.hasNumber ? 
                  <CheckIcon className="h-4 w-4" style={{ color: '#10b981' }} /> : 
                  <XMarkIcon className="h-4 w-4" style={{ color: '#6b7280' }} />
                }
                One number
              </li>
              <li style={{ 
                color: passwordRequirements.hasSpecialChar ? '#10b981' : '#6b7280',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                {passwordRequirements.hasSpecialChar ? 
                  <CheckIcon className="h-4 w-4" style={{ color: '#10b981' }} /> : 
                  <XMarkIcon className="h-4 w-4" style={{ color: '#6b7280' }} />
                }
                One special character
              </li>
            </ul>
          </div>
          
          <div>
            <label htmlFor="phoneNumber" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
              Phone Number
            </label>
            <input
              type="tel"
              id="phoneNumber"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.2s',
                boxSizing: 'border-box'
              }}
              placeholder="Enter your phone number"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={isLoading || !isPasswordValid || !doPasswordsMatch}
            style={{
              width: '100%',
              backgroundColor: (isLoading || !isPasswordValid || !doPasswordsMatch) ? '#9ca3af' : 'black',
              color: 'white',
              padding: '12px 16px',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: (isLoading || !isPasswordValid || !doPasswordsMatch) ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              border: 'none',
              opacity: (isLoading || !isPasswordValid || !doPasswordsMatch) ? 0.7 : 1
            }}
            onMouseOver={(e) => !isLoading && isPasswordValid && doPasswordsMatch && (e.target.style.backgroundColor = '#333333')}
            onMouseOut={(e) => !isLoading && isPasswordValid && doPasswordsMatch && (e.target.style.backgroundColor = 'black')}
          >
            {isLoading ? 'Creating Account...' : 'Next'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <span style={{ color: '#6b7280', fontSize: '14px' }}>
            Already have an account?{' '}
            <Link 
              to="/customer/login" 
              style={{ 
                color: '#3b82f6', 
                textDecoration: 'none',
                fontWeight: '500'
              }}
              onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
              onMouseOut={(e) => e.target.style.textDecoration = 'none'}
            >
              Login here.
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default CustomerRegister;
