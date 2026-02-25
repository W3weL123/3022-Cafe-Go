import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { theme, createStyles } from '../../theme';
import { announcementsApi, announcementUtils } from '../../api/announcements';

const Announcement = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    duration: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const data = await announcementsApi.getAnnouncements({
        status: filterStatus,
        search: searchTerm
      });
      setAnnouncements(data);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnnouncement = async () => {
    try {
      await announcementsApi.createAnnouncement(formData);
      
      setShowCreateModal(false);
      setFormData({ title: '', content: '', duration: '' });
      fetchAnnouncements();
    } catch (error) {
      console.error('Error creating announcement:', error);
      alert(`Failed to create announcement: ${error.message || 'Unknown error'}`);
    }
  };

  const handleUpdateAnnouncement = async () => {
    try {
      await announcementsApi.updateAnnouncement(selectedAnnouncement.announcement_id, formData);
      
      setShowEditModal(false);
      setSelectedAnnouncement(null);
      setFormData({ title: '', content: '', duration: '' });
      fetchAnnouncements();
    } catch (error) {
      console.error('Error updating announcement:', error);
      alert(`Failed to update announcement: ${error.message || 'Unknown error'}`);
    }
  };

  const handleDeleteAnnouncement = async (announcementId) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) {
      return;
    }

    try {
      await announcementsApi.deleteAnnouncement(announcementId);
      fetchAnnouncements();
    } catch (error) {
      console.error('Error deleting announcement:', error);
      alert(`Failed to delete announcement: ${error.message || 'Unknown error'}`);
    }
  };

  const handleToggleStatus = async (announcementId, currentStatus) => {
    // Since is_active is calculated based on expiration, we can't directly toggle it
    // Instead, we could update the duration to make it expire immediately or extend it
    // For now, let's show a message explaining this
    alert('Status is automatically calculated based on expiration date. To change status, update the duration field.');
  };

  const openEditModal = (announcement) => {
    setSelectedAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      duration: announcement.duration || ''
    });
    setShowEditModal(true);
  };

  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesSearch = searchTerm === '' || 
      announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      announcement.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    const isActive = announcementUtils.isActive(announcement);
    const matchesFilter = filterStatus === 'all' || 
      (filterStatus === 'active' && isActive) ||
      (filterStatus === 'inactive' && !isActive);
    
    return matchesFilter && matchesSearch;
  });

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
        <Navbar title="Announcement Management" notificationCount={0} />

        {/* Main Content */}
        <main style={createStyles.mainContent}>
          {/* Header Section */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: theme.spacing.xl,
            flexWrap: 'wrap',
            gap: theme.spacing.md
          }}>
            <h1 style={{ ...createStyles.heading, fontSize: '28px', margin: 0 }}>
              Announcements
            </h1>
          </div>

          {/* Floating Create Button */}
          <div style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            zIndex: 1000
          }}>
            <button style={{
              ...createStyles.button,
              backgroundColor: '#d1d5db',
              color: '#1a1a1a',
              padding: '15px 25px',
              fontSize: '16px',
              borderRadius: '50px',
              boxShadow: '0 4px 15px rgba(209, 213, 219, 0.3)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              minWidth: '200px',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(209, 213, 219, 0.4)';
              e.target.style.backgroundColor = '#c1c7cd';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(209, 213, 219, 0.3)';
              e.target.style.backgroundColor = '#d1d5db';
            }}
            onClick={() => setShowCreateModal(true)}
            >
              <span style={{ fontSize: '20px' }}>+</span>
              Create Announcement
            </button>
          </div>

          {/* Search and Filter */}
          <div style={{
            display: 'flex',
            gap: theme.spacing.md,
            marginBottom: theme.spacing.lg,
            alignItems: 'center',
            flexWrap: 'wrap'
          }}>
            {/* Search Bar */}
            <div style={{ flex: 1, minWidth: '200px' }}>
              <input
                type="text"
                placeholder="Search announcements..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: theme.colors.background.active,
                  border: `1px solid ${theme.colors.border.primary}`,
                  borderRadius: theme.borderRadius.sm,
                  color: theme.colors.text.primary,
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Filter Dropdown */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{
                padding: '12px',
                borderRadius: theme.borderRadius.sm,
                border: `1px solid ${theme.colors.border.primary}`,
                backgroundColor: theme.colors.background.active,
                color: theme.colors.text.primary,
                fontSize: '14px',
                minWidth: '150px'
              }}
            >
              <option value="all">All Announcements</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Announcements List */}
          <div style={{
            display: 'grid',
            gap: theme.spacing.md
          }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px' }}>
                  Loading announcements...
                </p>
              </div>
            ) : filteredAnnouncements.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px', opacity: 0.7 }}>
                  {searchTerm || filterStatus !== 'all' 
                    ? 'No announcements found matching your criteria' 
                    : 'No announcements found'}
                </p>
              </div>
            ) : (
              filteredAnnouncements.map((announcement) => (
                <div key={announcement.announcement_id} style={createStyles.card}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: theme.spacing.md
                  }}>
                    {/* Announcement Content */}
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: theme.spacing.sm,
                        marginBottom: theme.spacing.sm
                      }}>
                        <h3 style={{ 
                          ...createStyles.heading, 
                          fontSize: '18px',
                          margin: 0,
                          color: announcement.is_active ? theme.colors.text.primary : theme.colors.text.secondary
                        }}>
                          {announcement.title}
                        </h3>
                        <span style={{
                          backgroundColor: announcement.is_active ? theme.colors.status.success : 
                                          (announcement.expires_at && new Date(announcement.expires_at) < new Date() ? 
                                           theme.colors.status.error : theme.colors.text.secondary),
                          color: 'white',
                          padding: '4px 8px',
                          borderRadius: theme.borderRadius.sm,
                          fontSize: '12px',
                          fontWeight: 'bold',
                          textTransform: 'uppercase'
                        }}>
                          {announcement.is_active ? 'Active' : 
                           (announcement.expires_at && new Date(announcement.expires_at) < new Date() ? 
                            'Expired' : 'Inactive')}
                        </span>
                      </div>
                      
                      <div style={{ 
                        ...createStyles.bodyText, 
                        fontSize: '14px', 
                        marginBottom: theme.spacing.sm,
                        lineHeight: '1.5',
                        color: announcement.is_active ? theme.colors.text.primary : theme.colors.text.secondary
                      }}>
                        {announcement.content.length > 200 
                          ? `${announcement.content.substring(0, 200)}...` 
                          : announcement.content}
                      </div>
                      
                      <div style={{ 
                        ...createStyles.bodyText, 
                        fontSize: '12px', 
                        color: theme.colors.text.secondary,
                        marginBottom: theme.spacing.sm
                      }}>
                        Posted: {formatDate(announcement.created_at)}
                        {announcement.duration && (
                          <span> • Duration: {announcement.duration} days</span>
                        )}
                        {announcement.expires_at && (
                          <span> • Expires: {formatDate(announcement.expires_at)}</span>
                        )}
                        {announcement.updated_at !== announcement.created_at && (
                          <span> • Updated: {formatDate(announcement.updated_at)}</span>
                        )}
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
                        onClick={() => openEditModal(announcement)}
                      >
                        Edit
                      </button>
                      
                      <button
                        style={{
                          ...createStyles.button,
                          backgroundColor: theme.colors.status.error,
                          color: 'white',
                          padding: '8px 16px',
                          fontSize: '12px'
                        }}
                        onClick={() => handleDeleteAnnouncement(announcement.announcement_id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      {/* Create Announcement Modal */}
      {showCreateModal && (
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
                setShowCreateModal(false);
                setFormData({ title: '', content: '', duration: '' });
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
              Create New Announcement
            </h2>

            {/* Form Fields */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                fontWeight: 'bold',
                display: 'block',
                marginBottom: '8px'
              }}>
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: theme.colors.background.active,
                  border: `1px solid ${theme.colors.border.primary}`,
                  borderRadius: theme.borderRadius.sm,
                  color: theme.colors.text.primary,
                  fontSize: '14px'
                }}
                placeholder="Enter announcement title"
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                fontWeight: 'bold',
                display: 'block',
                marginBottom: '8px'
              }}>
                Content
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: theme.colors.background.active,
                  border: `1px solid ${theme.colors.border.primary}`,
                  borderRadius: theme.borderRadius.sm,
                  color: theme.colors.text.primary,
                  fontSize: '14px',
                  minHeight: '120px',
                  resize: 'vertical'
                }}
                placeholder="Enter announcement content"
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                fontWeight: 'bold',
                display: 'block',
                marginBottom: '8px'
              }}>
                Duration (days, optional)
              </label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: theme.colors.background.active,
                  border: `1px solid ${theme.colors.border.primary}`,
                  borderRadius: theme.borderRadius.sm,
                  color: theme.colors.text.primary,
                  fontSize: '14px'
                }}
                placeholder="Leave empty for no expiration"
                min="0"
              />
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setFormData({ title: '', content: '', duration: '' });
                }}
                style={{
                  ...createStyles.button,
                  backgroundColor: theme.colors.background.active,
                  color: theme.colors.text.primary,
                  padding: '12px 24px'
                }}
              >
                Cancel
              </button>
              
              <button
                onClick={handleCreateAnnouncement}
                disabled={!formData.title || !formData.content}
                style={{
                  ...createStyles.button,
                  backgroundColor: formData.title && formData.content ? theme.colors.status.success : theme.colors.text.secondary,
                  color: 'white',
                  padding: '12px 24px',
                  cursor: formData.title && formData.content ? 'pointer' : 'not-allowed'
                }}
              >
                Create Announcement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Announcement Modal */}
      {showEditModal && selectedAnnouncement && (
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
                setShowEditModal(false);
                setSelectedAnnouncement(null);
                setFormData({ title: '', content: '', duration: '' });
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
              Edit Announcement
            </h2>

            {/* Form Fields */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                fontWeight: 'bold',
                display: 'block',
                marginBottom: '8px'
              }}>
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: theme.colors.background.active,
                  border: `1px solid ${theme.colors.border.primary}`,
                  borderRadius: theme.borderRadius.sm,
                  color: theme.colors.text.primary,
                  fontSize: '14px'
                }}
                placeholder="Enter announcement title"
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                fontWeight: 'bold',
                display: 'block',
                marginBottom: '8px'
              }}>
                Content
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: theme.colors.background.active,
                  border: `1px solid ${theme.colors.border.primary}`,
                  borderRadius: theme.borderRadius.sm,
                  color: theme.colors.text.primary,
                  fontSize: '14px',
                  minHeight: '120px',
                  resize: 'vertical'
                }}
                placeholder="Enter announcement content"
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                fontWeight: 'bold',
                display: 'block',
                marginBottom: '8px'
              }}>
                Duration (days, optional)
              </label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: theme.colors.background.active,
                  border: `1px solid ${theme.colors.border.primary}`,
                  borderRadius: theme.borderRadius.sm,
                  color: theme.colors.text.primary,
                  fontSize: '14px'
                }}
                placeholder="Leave empty for no expiration"
                min="0"
              />
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedAnnouncement(null);
                  setFormData({ title: '', content: '', duration: '' });
                }}
                style={{
                  ...createStyles.button,
                  backgroundColor: theme.colors.background.active,
                  color: theme.colors.text.primary,
                  padding: '12px 24px'
                }}
              >
                Cancel
              </button>
              
              <button
                onClick={handleUpdateAnnouncement}
                disabled={!formData.title || !formData.content}
                style={{
                  ...createStyles.button,
                  backgroundColor: formData.title && formData.content ? theme.colors.status.info : theme.colors.text.secondary,
                  color: 'white',
                  padding: '12px 24px',
                  cursor: formData.title && formData.content ? 'pointer' : 'not-allowed'
                }}
              >
                Update Announcement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcement;
