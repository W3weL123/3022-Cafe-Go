import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { theme, createStyles } from '../../theme';
import { inventoryApi, inventoryUtils } from '../../api/inventory';

const Inventory = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [restockingItem, setRestockingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    stock: '',
    unit: '',
    reorder_level: ''
  });
  const [editFormData, setEditFormData] = useState({
    name: '',
    stock: '',
    unit: '',
    reorder_level: ''
  });
  const [restockAmount, setRestockAmount] = useState('');

  useEffect(() => {
    fetchInventoryItems();
  }, []);

  const fetchInventoryItems = async () => {
    try {
      const data = await inventoryApi.getInventoryItems();
      setInventoryItems(data);
    } catch (error) {
      console.error('Error fetching inventory items:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return inventoryUtils.getStatusColor(status, theme);
  };

  const getStatusIcon = (status) => {
    return inventoryUtils.getStatusIcon(status);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await inventoryApi.createInventoryItem(formData);
      
      setShowModal(false);
      setFormData({
        name: '',
        stock: '',
        unit: '',
        reorder_level: ''
      });
      fetchInventoryItems(); // Refresh the inventory items
    } catch (error) {
      console.error('Error adding inventory item:', error);
      alert(`Failed to add inventory item: ${error.message || 'Unknown error'}`);
    }
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setEditFormData({
      name: item.name,
      stock: item.stock.toString(),
      unit: item.unit,
      reorder_level: item.reorder_level.toString()
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await inventoryApi.updateInventoryItem(editingItem.ingredient_id, {
        ...editFormData,
        stock: parseFloat(editFormData.stock),
        reorder_level: parseInt(editFormData.reorder_level)
      });
      
      setShowEditModal(false);
      setEditingItem(null);
      setEditFormData({
        name: '',
        stock: '',
        unit: '',
        reorder_level: ''
      });
      fetchInventoryItems(); // Refresh the inventory items
    } catch (error) {
      console.error('Error updating inventory item:', error);
      alert(`Failed to update inventory item: ${error.message || 'Unknown error'}`);
    }
  };

  const handleRestock = (item) => {
    setRestockingItem(item);
    setRestockAmount('');
    setShowRestockModal(true);
  };

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    try {
      await inventoryApi.restockInventoryItem(restockingItem.ingredient_id, parseFloat(restockAmount));
      
      setShowRestockModal(false);
      setRestockingItem(null);
      setRestockAmount('');
      fetchInventoryItems(); // Refresh the inventory items
    } catch (error) {
      console.error('Error restocking inventory item:', error);
      alert(`Failed to restock inventory item: ${error.message || 'Unknown error'}`);
    }
  };

  const handleDelete = async (item) => {
    if (window.confirm(`Are you sure you want to delete "${item.name}"? This action cannot be undone.`)) {
      try {
        await inventoryApi.deleteInventoryItem(item.ingredient_id);
        fetchInventoryItems(); // Refresh the inventory items
      } catch (error) {
        console.error('Error deleting inventory item:', error);
        alert(`Failed to delete inventory item: ${error.message || 'Unknown error'}`);
      }
    }
  };

  return (
    <div style={createStyles.mainLayout}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div style={createStyles.contentArea}>
        <Navbar title="Inventory Management" notificationCount={3} />

        {/* Main Content */}
        <main style={createStyles.mainContent}>
          <h2 style={{ 
            ...createStyles.heading, 
            fontSize: '28px', 
            marginBottom: '30px' 
          }}>
            Inventory Items
          </h2>

          {/* Inventory Table */}
          <div style={{ marginBottom: '30px' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px' }}>
                  Loading inventory items...
                </p>
              </div>
            ) : inventoryItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px', opacity: 0.7 }}>
                  No inventory items found in database
                </p>
              </div>
            ) : (
              <div style={{
                backgroundColor: theme.colors.background.card,
                borderRadius: theme.borderRadius.lg,
                overflow: 'hidden',
                border: `1px solid ${theme.colors.border.primary}`
              }}>
                {/* Table Header */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr',
                  padding: '20px',
                  backgroundColor: theme.colors.background.active,
                  borderBottom: `1px solid ${theme.colors.border.primary}`,
                  fontWeight: 'bold',
                  ...createStyles.bodyText,
                  fontSize: '14px'
                }}>
                  <div>Ingredient Name</div>
                  <div>Stock</div>
                  <div>Unit</div>
                  <div>Reorder Level</div>
                  <div>Status</div>
                  <div>Actions</div>
                </div>

                {/* Table Body */}
                {inventoryItems.map((item) => (
                  <div key={item.ingredient_id} style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr',
                    padding: '20px',
                    borderBottom: `1px solid ${theme.colors.border.primary}`,
                    ...createStyles.bodyText,
                    fontSize: '14px',
                    '&:lastChild': {
                      borderBottom: 'none'
                    }
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ marginRight: '10px', fontSize: '18px' }}>📦</span>
                      <span style={{ fontWeight: '500' }}>{item.name}</span>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{
                        color: item.stock <= item.reorder_level ? theme.colors.status.error : theme.colors.text.primary,
                        fontWeight: item.stock <= item.reorder_level ? 'bold' : 'normal'
                      }}>
                        {item.stock}
                      </span>
                    </div>
                    
                    <div>{item.unit}</div>
                    
                    <div>{item.reorder_level}</div>
                    
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{
                        backgroundColor: getStatusColor(item.status),
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: theme.borderRadius.sm,
                        fontSize: '12px',
                        fontWeight: 'bold',
                        marginRight: '6px'
                      }}>
                        {getStatusIcon(item.status)}
                      </span>
                      <span style={{
                        color: getStatusColor(item.status),
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        {item.status}
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        style={{
                          ...createStyles.button,
                          backgroundColor: theme.colors.background.active,
                          color: theme.colors.text.primary,
                          padding: '6px 12px',
                          fontSize: '12px',
                          borderRadius: theme.borderRadius.sm
                        }}
                        onClick={() => handleEdit(item)}
                      >
                        Edit
                      </button>
                      <button 
                        style={{
                          ...createStyles.button,
                          backgroundColor: theme.colors.status.error,
                          color: 'white',
                          padding: '6px 12px',
                          fontSize: '12px',
                          borderRadius: theme.borderRadius.sm
                        }}
                        onClick={() => handleDelete(item)}
                      >
                        Delete
                      </button>
                      <button 
                        style={{
                          ...createStyles.button,
                          backgroundColor: theme.colors.status.success,
                          color: 'white',
                          padding: '6px 12px',
                          fontSize: '12px',
                          borderRadius: theme.borderRadius.sm
                        }}
                        onClick={() => handleRestock(item)}
                      >
                        Restock
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Floating Add New Item Button */}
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
            onClick={() => setShowModal(true)}
            >
              <span style={{ fontSize: '20px' }}>+</span>
              Add New Inventory Item
            </button>
          </div>
        </main>
      </div>

      {/* Add New Inventory Item Modal */}
      {showModal && (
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
            maxWidth: '500px',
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
              onClick={() => setShowModal(false)}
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
              Add New Inventory Item
            </h2>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              {/* Item Name */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Ingredient Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                  placeholder="Enter ingredient name"
                />
              </div>

              {/* Stock */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Stock Quantity
                </label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  required
                  step="0.01"
                  min="0"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                  placeholder="0.00"
                />
              </div>

              {/* Unit */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Unit
                </label>
                <input
                  type="text"
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                  placeholder="e.g., kg, liters, pieces"
                />
              </div>

              {/* Reorder Level */}
              <div style={{ marginBottom: '30px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Reorder Level
                </label>
                <input
                  type="number"
                  name="reorder_level"
                  value={formData.reorder_level}
                  onChange={handleInputChange}
                  required
                  min="0"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                  placeholder="Minimum stock level"
                />
              </div>

              {/* Form Buttons */}
              <div style={{
                display: 'flex',
                gap: '15px',
                justifyContent: 'flex-end'
              }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    ...createStyles.button,
                    backgroundColor: theme.colors.background.active,
                    color: theme.colors.text.primary,
                    padding: '12px 24px',
                    borderRadius: theme.borderRadius.sm,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    ...createStyles.button,
                    backgroundColor: theme.colors.status.success,
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: theme.borderRadius.sm,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Add Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Inventory Item Modal */}
      {showEditModal && (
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
            maxWidth: '500px',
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
              onClick={() => setShowEditModal(false)}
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
              Edit Inventory Item
            </h2>

            {/* Form */}
            <form onSubmit={handleEditSubmit}>
              {/* Item Name */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Ingredient Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={editFormData.name}
                  onChange={handleEditInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                  placeholder="Enter ingredient name"
                />
              </div>

              {/* Stock */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Stock Quantity
                </label>
                <input
                  type="number"
                  name="stock"
                  value={editFormData.stock}
                  onChange={handleEditInputChange}
                  required
                  step="0.01"
                  min="0"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                  placeholder="0.00"
                />
              </div>

              {/* Unit */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Unit
                </label>
                <input
                  type="text"
                  name="unit"
                  value={editFormData.unit}
                  onChange={handleEditInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                  placeholder="e.g., kg, liters, pieces"
                />
              </div>

              {/* Reorder Level */}
              <div style={{ marginBottom: '30px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Reorder Level
                </label>
                <input
                  type="number"
                  name="reorder_level"
                  value={editFormData.reorder_level}
                  onChange={handleEditInputChange}
                  required
                  min="0"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                  placeholder="Minimum stock level"
                />
              </div>

              {/* Form Buttons */}
              <div style={{
                display: 'flex',
                gap: '15px',
                justifyContent: 'flex-end'
              }}>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  style={{
                    ...createStyles.button,
                    backgroundColor: theme.colors.background.active,
                    color: theme.colors.text.primary,
                    padding: '12px 24px',
                    borderRadius: theme.borderRadius.sm,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    ...createStyles.button,
                    backgroundColor: theme.colors.status.success,
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: theme.borderRadius.sm,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Update Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restock Modal */}
      {showRestockModal && (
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
            maxWidth: '400px',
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
              onClick={() => setShowRestockModal(false)}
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
              Restock Item
            </h2>

            <p style={{
              ...createStyles.bodyText,
              fontSize: '16px',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              <strong>{restockingItem?.name}</strong>
              <br />
              Current Stock: {restockingItem?.stock} {restockingItem?.unit}
            </p>

            {/* Form */}
            <form onSubmit={handleRestockSubmit}>
              {/* Restock Amount */}
              <div style={{ marginBottom: '30px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Amount to Add
                </label>
                <input
                  type="number"
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(e.target.value)}
                  required
                  step="0.01"
                  min="0"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                  placeholder="Enter amount to add"
                />
              </div>

              {/* Form Buttons */}
              <div style={{
                display: 'flex',
                gap: '15px',
                justifyContent: 'flex-end'
              }}>
                <button
                  type="button"
                  onClick={() => setShowRestockModal(false)}
                  style={{
                    ...createStyles.button,
                    backgroundColor: theme.colors.background.active,
                    color: theme.colors.text.primary,
                    padding: '12px 24px',
                    borderRadius: theme.borderRadius.sm,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    ...createStyles.button,
                    backgroundColor: theme.colors.status.success,
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: theme.borderRadius.sm,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Restock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
