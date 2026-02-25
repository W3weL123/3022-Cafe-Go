import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { theme, createStyles } from '../../theme';
import { salesApi, salesUtils } from '../../api/sales';

const Sales = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [salesData, setSalesData] = useState({
    todaySales: 0,
    weeklySales: 0,
    monthlySales: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    topSellingItems: [],
    salesByCategory: [],
    dailySales: [],
    recentOrders: []
  });
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [showDetailedView, setShowDetailedView] = useState(false);
  
  // Chart refs
  const salesTrendChartRef = useRef(null);
  const categoryChartRef = useRef(null);
  const itemsChartRef = useRef(null);

  useEffect(() => {
    fetchSalesData();
  }, [selectedPeriod]);

  useEffect(() => {
    // Load Chart.js
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    script.async = true;
    script.onload = () => {
      // Charts will be created after data is loaded
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (window.Chart && !loading && salesData.dailySales.length > 0) {
      createSalesTrendChart();
      createCategoryChart();
      createItemsChart();
    }
  }, [salesData, loading, selectedPeriod, showDetailedView]);

  const fetchSalesData = async () => {
    setLoading(true);
    try {
      const data = await salesApi.getSalesAnalytics(selectedPeriod);
      setSalesData(data);
    } catch (error) {
      console.error('Error fetching sales data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createSalesTrendChart = () => {
    const ctx = document.getElementById('salesTrendChart');
    if (!ctx) return;

    // Destroy existing chart if it exists
    if (salesTrendChartRef.current) {
      salesTrendChartRef.current.destroy();
    }

    const chartData = showDetailedView ? salesData.dailySales : salesData.dailySales.slice(-7);
    
    salesTrendChartRef.current = new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: chartData.map(day => 
          new Date(day.date).toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
          })
        ),
        datasets: [{
          label: 'Sales Revenue',
          data: chartData.map(day => day.sales),
          borderColor: theme.colors.status.success,
          backgroundColor: 'rgba(40, 167, 69, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4
        }, {
          label: 'Orders',
          data: chartData.map(day => day.orders),
          borderColor: theme.colors.status.info,
          backgroundColor: 'rgba(23, 162, 184, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          yAxisID: 'y1'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: theme.colors.text.primary
            }
          }
        },
        scales: {
          x: {
            ticks: { color: theme.colors.text.secondary },
            grid: { color: theme.colors.border.primary }
          },
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            ticks: { 
              color: theme.colors.text.secondary,
              callback: function(value) {
                return 'P' + value.toLocaleString();
              }
            },
            grid: { color: theme.colors.border.primary }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            ticks: { color: theme.colors.text.secondary },
            grid: { drawOnChartArea: false }
          }
        }
      }
    });
  };

  const createCategoryChart = () => {
    const ctx = document.getElementById('categoryChart');
    if (!ctx || salesData.salesByCategory.length === 0) return;

    // Destroy existing chart if it exists
    if (categoryChartRef.current) {
      categoryChartRef.current.destroy();
    }

    categoryChartRef.current = new window.Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: salesData.salesByCategory.map(cat => cat.category),
        datasets: [{
          data: salesData.salesByCategory.map(cat => cat.revenue),
          backgroundColor: [
            '#FF6384',
            '#36A2EB',
            '#FFCE56',
            '#4BC0C0',
            '#9966FF',
            '#FF9F40'
          ],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: theme.colors.text.primary,
              padding: 15
            }
          }
        }
      }
    });
  };

  const createItemsChart = () => {
    const ctx = document.getElementById('itemsChart');
    if (!ctx || salesData.topSellingItems.length === 0) return;

    // Destroy existing chart if it exists
    if (itemsChartRef.current) {
      itemsChartRef.current.destroy();
    }

    itemsChartRef.current = new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: salesData.topSellingItems.slice(0, 5).map(item => item.name),
        datasets: [{
          label: 'Quantity Sold',
          data: salesData.topSellingItems.slice(0, 5).map(item => item.quantity_sold),
          backgroundColor: theme.colors.status.info,
          borderColor: theme.colors.status.info,
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: theme.colors.text.primary
            }
          }
        },
        scales: {
          x: {
            ticks: { 
              color: theme.colors.text.secondary,
              maxRotation: 45,
              minRotation: 45
            },
            grid: { color: theme.colors.border.primary }
          },
          y: {
            ticks: { color: theme.colors.text.secondary },
            grid: { color: theme.colors.border.primary }
          }
        }
      }
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatCompactCurrency = (amount) => {
    if (amount >= 1000000) {
      return `P${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `P${(amount / 1000).toFixed(1)}K`;
    }
    return `P${amount.toFixed(0)}`;
  };

  const getPercentageChange = (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  const getChangeColor = (change) => {
    return change >= 0 ? theme.colors.status.success : theme.colors.status.error;
  };

  const getCategoryIcon = (category) => {
    const categoryLower = category ? category.toLowerCase() : '';
    if (categoryLower.includes('coffee')) return '☕';
    if (categoryLower.includes('food') || categoryLower.includes('sandwich') || categoryLower.includes('pasta')) return '🍽️';
    if (categoryLower.includes('beverage') || categoryLower.includes('juice') || categoryLower.includes('tea')) return '🥤';
    return '🍴';
  };

  return (
    <div style={createStyles.mainLayout}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div style={{
        ...createStyles.contentArea,
        marginLeft: sidebarOpen ? '0px' : '0px',
        width: sidebarOpen ? 'calc(100% - 250px)' : 'calc(100% - 70px)',
        transition: 'all 0.3s ease'
      }}>
        <Navbar title="Sales Analytics" notificationCount={0} />

        {/* Main Content */}
        <main style={createStyles.mainContent}>
          {/* Period Selector */}
          <div style={{
            display: 'flex',
            gap: theme.spacing.sm,
            marginBottom: theme.spacing.xl,
            justifyContent: 'center'
          }}>
            {['today', 'week', 'month', 'year'].map((period) => (
              <button
                key={period}
                style={{
                  ...createStyles.button,
                  backgroundColor: selectedPeriod === period ? theme.colors.background.active : 'transparent',
                  color: theme.colors.text.primary,
                  padding: '10px 20px',
                  borderRadius: theme.borderRadius.md,
                  border: 'none',
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  fontWeight: selectedPeriod === period ? 'bold' : 'normal'
                }}
                onClick={() => setSelectedPeriod(period)}
              >
                {period === 'today' ? 'Today' : period === 'week' ? 'This Week' : period === 'month' ? 'This Month' : 'This Year'}
              </button>
            ))}
          </div>

          {/* Sales Overview Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: sidebarOpen 
              ? 'repeat(auto-fit, minmax(200px, 1fr))' 
              : 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: theme.spacing.md,
            marginBottom: theme.spacing.xl,
            width: '100%'
          }}>
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.text.primary }}>
                  {formatCompactCurrency(salesData.todaySales)}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Today's Sales
                </div>
                {salesData.salesChange && (
                  <div style={{
                    fontSize: '12px',
                    color: getChangeColor(salesData.salesChange.today),
                    marginTop: '4px'
                  }}>
                    {salesData.salesChange.today >= 0 ? '↑' : '↓'} {Math.abs(salesData.salesChange.today)}%
                  </div>
                )}
              </div>
            </div>
            
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.text.primary }}>
                  {salesData.totalOrders}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Total Orders
                </div>
                {salesData.ordersChange && (
                  <div style={{
                    fontSize: '12px',
                    color: getChangeColor(salesData.ordersChange),
                    marginTop: '4px'
                  }}>
                    {salesData.ordersChange >= 0 ? '↑' : '↓'} {Math.abs(salesData.ordersChange)}%
                  </div>
                )}
              </div>
            </div>
            
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.text.primary }}>
                  {formatCurrency(salesData.averageOrderValue)}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Average Order Value
                </div>
                {salesData.aovChange && (
                  <div style={{
                    fontSize: '12px',
                    color: getChangeColor(salesData.aovChange),
                    marginTop: '4px'
                  }}>
                    {salesData.aovChange >= 0 ? '↑' : '↓'} {Math.abs(salesData.aovChange)}%
                  </div>
                )}
              </div>
            </div>
            
            <div style={createStyles.card}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.colors.text.primary }}>
                  {formatCompactCurrency(salesData.weeklySales)}
                </div>
                <div style={{ ...createStyles.bodyText, fontSize: '14px', marginTop: '4px' }}>
                  Weekly Sales
                </div>
                {salesData.salesChange && (
                  <div style={{
                    fontSize: '12px',
                    color: getChangeColor(salesData.salesChange.week),
                    marginTop: '4px'
                  }}>
                    {salesData.salesChange.week >= 0 ? '↑' : '↓'} {Math.abs(salesData.salesChange.week)}%
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Detailed Analytics Grid */}
          <div style={{
            display: sidebarOpen ? 'grid' : 'grid',
            gridTemplateColumns: sidebarOpen 
              ? 'minmax(0, 1fr) minmax(0, 1fr)' 
              : '1fr 1fr',
            gap: theme.spacing.xl,
            marginBottom: theme.spacing.xl,
            width: '100%'
          }}>
            {/* Top Selling Items */}
            <div style={createStyles.card}>
              <h3 style={{ 
                ...createStyles.heading, 
                fontSize: '18px', 
                marginBottom: theme.spacing.md 
              }}>
                Top Selling Items
              </h3>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <p style={{ ...createStyles.bodyText, fontSize: '14px' }}>
                    Loading top items...
                  </p>
                </div>
              ) : salesData.topSellingItems?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
                  {salesData.topSellingItems.slice(0, 5).map((item, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 0',
                      borderBottom: `1px solid ${theme.colors.border.primary}`
                    }}>
                      <div>
                        <div style={{ ...createStyles.bodyText, fontSize: '14px', fontWeight: 'bold' }}>
                          {item.name}
                        </div>
                        <div style={{ ...createStyles.bodyText, fontSize: '12px', opacity: 0.8 }}>
                          {item.quantity_sold} sold
                        </div>
                      </div>
                      <div style={{ ...createStyles.bodyText, fontSize: '14px', fontWeight: 'bold' }}>
                        {formatCurrency(item.revenue)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <p style={{ ...createStyles.bodyText, fontSize: '14px', opacity: 0.7 }}>
                    No sales data available
                  </p>
                </div>
              )}
            </div>

            {/* Sales by Category */}
            <div style={createStyles.card}>
              <h3 style={{ 
                ...createStyles.heading, 
                fontSize: '18px', 
                marginBottom: theme.spacing.md 
              }}>
                Sales by Category
              </h3>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <p style={{ ...createStyles.bodyText, fontSize: '14px' }}>
                    Loading categories...
                  </p>
                </div>
              ) : salesData.salesByCategory?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
                  {salesData.salesByCategory.map((category, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 0',
                      borderBottom: `1px solid ${theme.colors.border.primary}`
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
                        <span style={{ fontSize: '16px' }}>
                          {getCategoryIcon(category.category)}
                        </span>
                        <div>
                          <div style={{ ...createStyles.bodyText, fontSize: '14px', fontWeight: 'bold' }}>
                            {category.category}
                          </div>
                          <div style={{ ...createStyles.bodyText, fontSize: '12px', opacity: 0.8 }}>
                            {category.orders} orders
                          </div>
                        </div>
                      </div>
                      <div style={{ ...createStyles.bodyText, fontSize: '14px', fontWeight: 'bold' }}>
                        {formatCurrency(category.revenue)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <p style={{ ...createStyles.bodyText, fontSize: '14px', opacity: 0.7 }}>
                    No category data available
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Charts Section */}
          <div style={{
            display: sidebarOpen ? 'grid' : 'grid',
            gridTemplateColumns: sidebarOpen 
              ? 'minmax(0, 1.5fr) minmax(0, 1fr)' 
              : '2fr 1fr',
            gap: theme.spacing.xl,
            marginBottom: theme.spacing.xl,
            width: '100%'
          }}>
            {/* Sales Trend Chart */}
            <div style={createStyles.card}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: theme.spacing.md
              }}>
                <h3 style={{ ...createStyles.heading, fontSize: '18px' }}>
                  Sales & Orders Trend
                </h3>
                <button
                  style={{
                    ...createStyles.button,
                    backgroundColor: theme.colors.background.active,
                    color: theme.colors.text.primary,
                    padding: '6px 12px',
                    fontSize: '12px'
                  }}
                  onClick={() => setShowDetailedView(!showDetailedView)}
                >
                  {showDetailedView ? '7 Days' : '30 Days'}
                </button>
              </div>
              
              <div style={{ height: '300px', position: 'relative' }}>
                {loading ? (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%' 
                  }}>
                    <p style={{ ...createStyles.bodyText, fontSize: '14px' }}>
                      Loading chart...
                    </p>
                  </div>
                ) : salesData.dailySales?.length > 0 ? (
                  <canvas id="salesTrendChart"></canvas>
                ) : (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%' 
                  }}>
                    <p style={{ ...createStyles.bodyText, fontSize: '14px', opacity: 0.7 }}>
                      No trend data available
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Category Distribution Chart */}
            <div style={createStyles.card}>
              <h3 style={{ 
                ...createStyles.heading, 
                fontSize: '18px', 
                marginBottom: theme.spacing.md 
              }}>
                Sales by Category
              </h3>
              
              <div style={{ height: '300px', position: 'relative' }}>
                {loading ? (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%' 
                  }}>
                    <p style={{ ...createStyles.bodyText, fontSize: '14px' }}>
                      Loading chart...
                    </p>
                  </div>
                ) : salesData.salesByCategory?.length > 0 ? (
                  <canvas id="categoryChart"></canvas>
                ) : (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%' 
                  }}>
                    <p style={{ ...createStyles.bodyText, fontSize: '14px', opacity: 0.7 }}>
                      No category data available
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Top Items Chart */}
          <div style={createStyles.card}>
            <h3 style={{ 
              ...createStyles.heading, 
              fontSize: '18px', 
              marginBottom: theme.spacing.md 
            }}>
              Top Selling Items
            </h3>
            
            <div style={{ height: '300px', position: 'relative' }}>
              {loading ? (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  height: '100%' 
                }}>
                  <p style={{ ...createStyles.bodyText, fontSize: '14px' }}>
                    Loading chart...
                  </p>
                </div>
              ) : salesData.topSellingItems?.length > 0 ? (
                <canvas id="itemsChart"></canvas>
              ) : (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  height: '100%' 
                }}>
                  <p style={{ ...createStyles.bodyText, fontSize: '14px', opacity: 0.7 }}>
                    No items data available
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders Summary */}
          <div style={createStyles.card}>
            <h3 style={{ 
              ...createStyles.heading, 
              fontSize: '18px', 
              marginBottom: theme.spacing.md 
            }}>
              Recent Orders
            </h3>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '14px' }}>
                  Loading recent orders...
                </p>
              </div>
            ) : salesData.recentOrders?.length > 0 ? (
              <div style={{ display: 'grid', gap: theme.spacing.sm }}>
                {salesData.recentOrders.slice(0, 5).map((order) => (
                  <div key={order.order_id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px',
                    backgroundColor: theme.colors.background.active,
                    borderRadius: theme.borderRadius.sm
                  }}>
                    <div>
                      <div style={{ ...createStyles.bodyText, fontSize: '14px', fontWeight: 'bold' }}>
                        Order #{order.order_id}
                      </div>
                      <div style={{ ...createStyles.bodyText, fontSize: '12px', opacity: 0.8 }}>
                        {order.customer_name} • {order.items?.length || 0} items
                      </div>
                    </div>
                    <div style={{ ...createStyles.bodyText, fontSize: '14px', fontWeight: 'bold' }}>
                      {formatCurrency(order.total_amount)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '14px', opacity: 0.7 }}>
                  No recent orders found
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Sales;
