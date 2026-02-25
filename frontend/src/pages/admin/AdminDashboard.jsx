import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { theme, createStyles } from '../../theme';
import { dashboardApi, dashboardUtils } from '../../api/dashboard';
import {
  ShoppingCartIcon,
  CurrencyDollarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState([
    { title: 'Total Orders', value: '0', icon: <ShoppingCartIcon className="h-6 w-6" /> },
    { title: 'Sales Today', value: 'P0.00', icon: <CurrencyDollarIcon className="h-6 w-6" /> },
    { title: 'Pending Orders', value: '0', icon: <ClockIcon className="h-6 w-6" /> },
    { title: 'Completed Orders', value: '0', icon: <CheckCircleIcon className="h-6 w-6" /> },
    { title: 'Canceled Orders', value: '0', icon: <XCircleIcon className="h-6 w-6" /> },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const data = await dashboardApi.getDashboardStats();
      const formattedStats = dashboardUtils.formatStatsData(data);
      setStats(formattedStats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={createStyles.mainLayout}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div style={createStyles.contentArea}>
        <Navbar title="Owner/Admin Dashboard" notificationCount={3} />

        {/* Main Content */}
        <main style={createStyles.mainContent}>
          <h2 style={{ 
            ...createStyles.heading, 
            fontSize: '28px', 
            marginBottom: '30px' 
          }}>
            Welcome to 3022 Café
          </h2>

          {/* Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
          }}>
            {stats.map((stat, index) => (
              <div key={index} style={{
                ...createStyles.card,
                textAlign: 'center',
                cursor: 'pointer',
                opacity: loading ? 0.6 : 1,
                transition: 'opacity 0.3s ease'
              }}>
                <div style={{ 
                  fontSize: '24px', 
                  marginBottom: '10px',
                  opacity: 0.7,
                  color: theme.colors.text.secondary
                }}>
                  {stat.icon}
                </div>
                <h3 style={{ 
                  ...createStyles.bodyText, 
                  fontSize: '16px', 
                  margin: '0 0 10px 0' 
                }}>
                  {stat.title}
                </h3>
                <p style={{ 
                  ...createStyles.bodyText, 
                  fontSize: '24px', 
                  fontWeight: 'bold', 
                  margin: 0 
                }}>
                  {loading ? '...' : stat.value}
                </p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
