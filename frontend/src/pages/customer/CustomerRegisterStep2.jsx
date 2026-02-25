import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { customerAuthApi, customerAuthUtils } from '../../api/customerAuth';

const CustomerRegisterStep2 = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get user data from step 1
  const { email, password, phoneNumber } = location.state || {};
  
  // Form state
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [noMiddleName, setNoMiddleName] = useState(false);
  const [street, setStreet] = useState('');
  const [region, setRegion] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [barangay, setBarangay] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [completeAddress, setCompleteAddress] = useState('');
  const [gender, setGender] = useState('');
  const [birthday, setBirthday] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // PSGC API state
  const [regions, setRegions] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [barangays, setBarangays] = useState([]);
  const [loadingAddress, setLoadingAddress] = useState(false);

  const genders = ['Male', 'Female', 'Other', 'Prefer not to say'];

  // PSGC API base URL
  const PSGC_API_BASE = 'https://psgc.gitlab.io/api';

  // Fetch regions on component mount
  useEffect(() => {
    fetchRegions();
  }, []);

  // Fetch provinces when region changes
  useEffect(() => {
    if (region) {
      fetchProvinces(region);
      setProvince('');
      setCity('');
      setBarangay('');
    } else {
      setProvinces([]);
      setCities([]);
      setBarangays([]);
    }
  }, [region]);

  // Fetch cities when province changes
  useEffect(() => {
    if (province) {
      fetchCities(province);
      setCity('');
      setBarangay('');
    } else {
      setCities([]);
      setBarangays([]);
    }
  }, [province]);

  // Fetch barangays when city changes
  useEffect(() => {
    if (city) {
      fetchBarangays(city);
      setBarangay('');
    } else {
      setBarangays([]);
    }
  }, [city]);

  // Update complete address when address fields change
  useEffect(() => {
    const regionName = regions.find(r => r.code === region)?.name || region;
    const provinceName = provinces.find(p => p.code === province)?.name || province;
    const cityName = cities.find(c => c.code === city)?.name || city;
    const barangayName = barangays.find(b => b.code === barangay)?.name || barangay;
    
    const addressParts = [street, barangayName, cityName, provinceName, regionName].filter(Boolean);
    
    // Add postal code if provided
    if (postalCode.trim()) {
      addressParts.push(postalCode.trim());
    }
    
    const address = addressParts.join(', ');
    setCompleteAddress(address);
  }, [street, barangay, city, province, region, postalCode, regions, provinces, cities, barangays]);

  // Handle middle name checkbox
  useEffect(() => {
    if (noMiddleName) {
      setMiddleName('');
    }
  }, [noMiddleName]);

  // PSGC API functions
  const fetchRegions = async () => {
    try {
      setLoadingAddress(true);
      const response = await fetch(`${PSGC_API_BASE}/regions/`);
      const data = await response.json();
      setRegions(data);
    } catch (error) {
      console.error('Error fetching regions:', error);
      // Fallback to sample data if API fails
      setRegions([
        { code: '130000000', name: 'National Capital Region (NCR)' },
        { code: '140000000', name: 'Cordillera Administrative Region (CAR)' },
        { code: '010000000', name: 'Ilocos Region (Region I)' },
        { code: '020000000', name: 'Cagayan Valley (Region II)' },
        { code: '030000000', name: 'Central Luzon (Region III)' },
        { code: '040000000', name: 'CALABARZON (Region IV-A)' },
        { code: '170000000', name: 'MIMAROPA (Region IV-B)' },
        { code: '050000000', name: 'Bicol Region (Region V)' },
        { code: '060000000', name: 'Western Visayas (Region VI)' },
        { code: '070000000', name: 'Central Visayas (Region VII)' },
        { code: '080000000', name: 'Eastern Visayas (Region VIII)' },
        { code: '090000000', name: 'Zamboanga Peninsula (Region IX)' },
        { code: '100000000', name: 'Northern Mindanao (Region X)' },
        { code: '110000000', name: 'Davao Region (Region XI)' },
        { code: '120000000', name: 'SOCCSKSARGEN (Region XII)' },
        { code: '160000000', name: 'Caraga Region (Region XIII)' },
        { code: '190000000', name: 'Bangsamoro Autonomous Region in Muslim Mindanao (BARMM)' }
      ]);
    } finally {
      setLoadingAddress(false);
    }
  };

  const fetchProvinces = async (regionCode) => {
    try {
      setLoadingAddress(true);
      const response = await fetch(`${PSGC_API_BASE}/regions/${regionCode}/provinces/`);
      const data = await response.json();
      setProvinces(data);
    } catch (error) {
      console.error('Error fetching provinces:', error);
      setProvinces([]);
    } finally {
      setLoadingAddress(false);
    }
  };

  const fetchCities = async (provinceCode) => {
    try {
      setLoadingAddress(true);
      const response = await fetch(`${PSGC_API_BASE}/provinces/${provinceCode}/cities-municipalities/`);
      const data = await response.json();
      setCities(data);
    } catch (error) {
      console.error('Error fetching cities:', error);
      setCities([]);
    } finally {
      setLoadingAddress(false);
    }
  };

  const fetchBarangays = async (cityCode) => {
    try {
      setLoadingAddress(true);
      const response = await fetch(`${PSGC_API_BASE}/cities-municipalities/${cityCode}/barangays/`);
      const data = await response.json();
      setBarangays(data);
    } catch (error) {
      console.error('Error fetching barangays:', error);
      setBarangays([]);
    } finally {
      setLoadingAddress(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Validate required fields
      if (!firstName.trim() || !lastName.trim()) {
        throw new Error('First name and last name are required');
      }
      
      if (!street.trim()) {
        throw new Error('Street address is required');
      }
      
      if (!region || !province || !city || !barangay) {
        throw new Error('Please complete your address information');
      }
      
      if (!gender) {
        throw new Error('Please select your gender');
      }
      
      if (!birthday) {
        throw new Error('Please select your birthday');
      }
      
      // Combine all registration data
      const userData = {
        email,
        password,
        phone: phoneNumber,
        firstName,
        middleName: noMiddleName ? 'N/A' : middleName,
        lastName,
        street,
        region: regions.find(r => r.code === region)?.name || region,
        province: provinces.find(p => p.code === province)?.name || province,
        city: cities.find(c => c.code === city)?.name || city,
        barangay: barangays.find(b => b.code === barangay)?.name || barangay,
        postalCode,
        completeAddress,
        gender,
        birthday
      };
      
      const data = await customerAuthApi.register(userData);
      
      // Store auth data and redirect to dashboard
      if (data.token) {
        customerAuthUtils.setToken(data.token);
        customerAuthUtils.setUser(data.user);
      }
      
      navigate('/customer/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      alert(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/customer/register');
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
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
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
            Step 2 of 2
          </p>
        </div>
        
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Name Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                First Name
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
                required
              />
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                Middle Name
              </label>
              <input
                type="text"
                value={middleName}
                onChange={(e) => setMiddleName(e.target.value)}
                disabled={noMiddleName}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  backgroundColor: noMiddleName ? '#f3f4f6' : 'white',
                  boxSizing: 'border-box'
                }}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px', fontSize: '12px', color: '#6b7280' }}>
                <input
                  type="checkbox"
                  checked={noMiddleName}
                  onChange={(e) => setNoMiddleName(e.target.checked)}
                  style={{ margin: 0 }}
                />
                I don't have a middle name
              </label>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                Last Name
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
                required
              />
            </div>
          </div>

          {/* Address Fields */}
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
              Address
            </label>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  Street/Building/House No.
                </label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  required
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  Region
                </label>
                <select
                  value={region}
                  onChange={(e) => {
                    setRegion(e.target.value);
                  }}
                  disabled={loadingAddress}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: loadingAddress ? '#f3f4f6' : 'white',
                    boxSizing: 'border-box'
                  }}
                  required
                >
                  <option value="">{loadingAddress ? 'Loading...' : 'Select Region'}</option>
                  {regions.map(r => (
                    <option key={r.code} value={r.code}>{r.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  Province
                </label>
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value);
                  }}
                  disabled={!region || loadingAddress}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: (!region || loadingAddress) ? '#f3f4f6' : 'white',
                    boxSizing: 'border-box'
                  }}
                  required
                >
                  <option value="">{loadingAddress ? 'Loading...' : 'Select Province'}</option>
                  {provinces.map(p => (
                    <option key={p.code} value={p.code}>{p.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  City/Municipality
                </label>
                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                  }}
                  disabled={!province || loadingAddress}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: (!province || loadingAddress) ? '#f3f4f6' : 'white',
                    boxSizing: 'border-box'
                  }}
                  required
                >
                  <option value="">{loadingAddress ? 'Loading...' : 'Select City/Municipality'}</option>
                  {cities.map(c => (
                    <option key={c.code} value={c.code}>{c.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  Barangay
                </label>
                <select
                  value={barangay}
                  onChange={(e) => setBarangay(e.target.value)}
                  disabled={!city || loadingAddress}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: (!city || loadingAddress) ? '#f3f4f6' : 'white',
                    boxSizing: 'border-box'
                  }}
                  required
                >
                  <option value="">{loadingAddress ? 'Loading...' : 'Select Barangay'}</option>
                  {barangays.map(b => (
                    <option key={b.code} value={b.code}>{b.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  Postal Code (Optional)
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="e.g. 1000"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                Complete Address
              </label>
              <textarea
                value={completeAddress}
                readOnly
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  backgroundColor: '#f9fafb',
                  minHeight: '80px',
                  resize: 'vertical',
                  boxSizing: 'border-box'
                }}
              />
              <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px', fontStyle: 'italic' }}>
                This field will automatically populate based on your selections above
              </p>
            </div>
          </div>

          {/* Personal Information */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  backgroundColor: 'white',
                  boxSizing: 'border-box'
                }}
                required
              >
                <option value="">Select Gender</option>
                {genders.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                Birthday
              </label>
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
                required
              />
            </div>
          </div>
          
          {/* Buttons */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            <button
              type="button"
              onClick={handleBack}
              style={{
                flex: 1,
                backgroundColor: 'white',
                color: '#374151',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s',
                border: '1px solid #d1d5db'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#f9fafb'}
              onMouseOut={(e) => e.target.style.backgroundColor = 'white'}
            >
              Back
            </button>
            
            <button
              type="submit"
              disabled={isLoading}
              style={{
                flex: 1,
                backgroundColor: isLoading ? '#9ca3af' : 'black',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                border: 'none',
                opacity: isLoading ? 0.7 : 1
              }}
              onMouseOver={(e) => !isLoading && (e.target.style.backgroundColor = '#333333')}
              onMouseOut={(e) => !isLoading && (e.target.style.backgroundColor = 'black')}
            >
              {isLoading ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerRegisterStep2;
