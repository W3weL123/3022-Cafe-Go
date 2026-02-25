import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { theme, createStyles } from '../../theme';
import { menuApi, menuUtils } from '../../api/menu';
import { inventoryApi } from '../../api/inventory';

const Menu = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [itemToToggle, setItemToToggle] = useState(null);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    ingredients: '',
    image: null
  });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    ingredients: '',
    image: null
  });

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const data = await menuApi.getMenuItems();
      setMenuItems(data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInventoryItems = async () => {
    try {
      const data = await inventoryApi.getInventoryItems();
      setInventoryItems(data);
    } catch (error) {
      console.error('Error fetching inventory items:', error);
    }
  };

  const groupedItems = menuUtils.groupByCategory(menuItems);

  // Get icon for category
  const getCategoryIcon = (category) => {
    return menuUtils.getCategoryIcon(category);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          image: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleViewInventory = () => {
    fetchInventoryItems();
    setSelectedIngredients([]);
    setShowInventoryModal(true);
  };

  const handleIngredientToggle = (item) => {
    setSelectedIngredients(prev => {
      const exists = prev.find(ing => ing.ingredient_id === item.ingredient_id);
      if (exists) {
        return prev.filter(ing => ing.ingredient_id !== item.ingredient_id);
      } else {
        return [...prev, { ...item, quantity_needed: '', unit: item.unit }];
      }
    });
  };

  const handleQuantityChange = (ingredientId, quantity) => {
    setSelectedIngredients(prev => 
      prev.map(ing => 
        ing.ingredient_id === ingredientId 
          ? { ...ing, quantity_needed: quantity }
          : ing
      )
    );
  };

  const handleUnitChange = (ingredientId, unit) => {
    setSelectedIngredients(prev => 
      prev.map(ing => 
        ing.ingredient_id === ingredientId 
          ? { ...ing, unit: unit }
          : ing
      )
    );
  };

  const handleApplyIngredients = () => {
    const ingredientsWithQuantities = selectedIngredients
      .filter(ing => ing.quantity_needed && parseFloat(ing.quantity_needed) > 0)
      .map(ing => `${ing.name} (${ing.quantity_needed} ${ing.unit})`)
      .join(', ');
    
    setFormData(prev => ({
      ...prev,
      ingredients: ingredientsWithQuantities
    }));
    setShowInventoryModal(false);
    setSelectedIngredients([]);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setEditFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      ingredients: item.ingredients,
      image: item.image
    });
    setShowEditModal(true);
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditFormData(prev => ({
          ...prev,
          image: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await menuApi.updateMenuItem(editingItem.item_id, editFormData);
      
      setShowEditModal(false);
      setShowInventoryModal(false);
      setEditingItem(null);
      setEditFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        ingredients: '',
        image: null
      });
      fetchMenuItems(); // Refresh the menu items
    } catch (error) {
      console.error('Error updating menu item:', error);
      alert(`Failed to update menu item: ${error.message || 'Unknown error'}`);
    }
  };

  const handleEditViewInventory = () => {
    fetchInventoryItems().then(() => {
      // Parse existing ingredients and pre-select them
      const existingIngredients = editFormData.ingredients;
      if (existingIngredients) {
        // Parse format: "Ingredient1 (quantity unit), Ingredient2 (quantity unit)"
        const pattern = /([^,]+?)\s*\(([\d.]+)\s+([^)]+)\)/g;
        const matches = existingIngredients.match(pattern);
        
        const preSelected = [];
        if (matches) {
          matches.forEach(match => {
            const matchResult = match.match(/([^,]+?)\s*\(([\d.]+)\s+([^)]+)\)/);
            if (matchResult) {
              const [, ingredientName, quantity, unit] = matchResult;
              // Find the corresponding inventory item
              const inventoryItem = inventoryItems.find(item => item.name === ingredientName.trim());
              if (inventoryItem) {
                preSelected.push({
                  ...inventoryItem,
                  quantity_needed: quantity,
                  unit: unit
                });
              }
            }
          });
        }
        setSelectedIngredients(preSelected);
      } else {
        setSelectedIngredients([]);
      }
      setShowInventoryModal(true);
    });
  };

  const handleEditApplyIngredients = () => {
    const ingredientsWithQuantities = selectedIngredients
      .filter(ing => ing.quantity_needed && parseFloat(ing.quantity_needed) > 0)
      .map(ing => `${ing.name} (${ing.quantity_needed} ${ing.unit})`)
      .join(', ');
    
    setEditFormData(prev => ({
      ...prev,
      ingredients: ingredientsWithQuantities
    }));
    setShowInventoryModal(false);
    setSelectedIngredients([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await menuApi.createMenuItem(formData);
      
      setShowModal(false);
      setFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        ingredients: '',
        image: null
      });
      fetchMenuItems(); // Refresh the menu items
    } catch (error) {
      console.error('Error adding menu item:', error);
      alert(`Failed to add menu item: ${error.message || 'Unknown error'}`);
    }
  };

  const handleToggleItem = (item) => {
    setItemToToggle(item);
    setShowConfirmDialog(true);
  };

  const confirmToggleItem = async () => {
    if (!itemToToggle) return;

    try {
      await menuApi.toggleMenuItemStatus(itemToToggle.item_id, false);
      fetchMenuItems(); // Refresh the menu items
    } catch (error) {
      console.error('Error updating menu item:', error);
      alert(`Failed to update menu item: ${error.message || 'Unknown error'}`);
    } finally {
      setShowConfirmDialog(false);
      setItemToToggle(null);
    }
  };

  return (
    <div style={createStyles.mainLayout}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div style={createStyles.contentArea}>
        <Navbar title="Menu Management" notificationCount={3} />

        {/* Main Content */}
        <main style={createStyles.mainContent}>
          <h2 style={{ 
            ...createStyles.heading, 
            fontSize: '28px', 
            marginBottom: '30px' 
          }}>
            Menu Items
          </h2>

          {/* Menu Categories and Items */}
          <div style={{ marginBottom: '30px' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px' }}>
                  Loading menu items...
                </p>
              </div>
            ) : Object.keys(groupedItems).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <p style={{ ...createStyles.bodyText, fontSize: '18px', opacity: 0.7 }}>
                  No menu items found in database
                </p>
              </div>
            ) : (
              Object.entries(groupedItems).map(([category, items]) => (
                <div key={category} style={{ marginBottom: '40px' }}>
                  <h3 style={{ 
                    ...createStyles.heading, 
                    fontSize: '20px', 
                    marginBottom: '20px',
                    borderBottom: `2px solid ${theme.colors.border.primary}`,
                    paddingBottom: '10px'
                  }}>
                    {category}
                  </h3>
                  
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                    gap: '20px'
                  }}>
                    {items.map((item) => (
                      <div key={item.item_id} style={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        overflow: 'hidden',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        filter: item.is_active ? 'none' : 'grayscale(80%) brightness(0.7)',
                        opacity: item.is_active ? 1 : 0.6
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                      }}>
                        
                        {!item.is_active && (
                          <div style={{
                            position: 'absolute',
                            top: '10px',
                            right: '10px',
                            backgroundColor: theme.colors.status.error,
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            zIndex: 2
                          }}>
                            Unavailable
                          </div>
                        )}
                        
                        {/* Product Image */}
                        <div style={{
                          width: '100%',
                          height: '196px', // 70% of 280px card height
                          backgroundColor: '#f0f0f0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          position: 'relative'
                        }}>
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                              }}
                              onError={(e) => {
                                e.target.src = '/placeholder.jpg';
                              }}
                            />
                          ) : (
                            <div style={{
                              width: '80px',
                              height: '80px',
                              backgroundColor: theme.colors.background.active,
                              borderRadius: theme.borderRadius.lg,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '32px',
                              opacity: 0.7
                            }}>
                              {getCategoryIcon(category)}
                            </div>
                          )}
                        </div>

                        {/* Product Details */}
                        <div style={{ padding: '12px' }}>
                          {/* Product Name */}
                          <h4 style={{
                            margin: '0 0 4px 0',
                            fontSize: '16px',
                            fontWeight: '600',
                            color: '#333'
                          }}>
                            {item.name}
                          </h4>

                          {/* Category Badge */}
                          <div style={{
                            display: 'inline-block',
                            backgroundColor: '#e9ecef',
                            color: '#6c757d',
                            padding: '2px 6px',
                            borderRadius: '8px',
                            fontSize: '10px',
                            fontWeight: '500',
                            marginBottom: '4px'
                          }}>
                            {item.category}
                          </div>

                          {/* Price */}
                          <div style={{
                            fontSize: '16px',
                            fontWeight: 'bold',
                            color: '#333',
                            marginBottom: '4px'
                          }}>
                            ₱{item.price.toFixed(2)}
                          </div>

                          {/* Description */}
                          {item.description && (
                            <p style={{
                              margin: '0 0 8px 0',
                              fontSize: '11px',
                              color: '#666',
                              lineHeight: '1.3'
                            }}>
                              {item.description}
                            </p>
                          )}

                          {/* Admin Action Buttons */}
                          <div style={{
                            display: 'flex',
                            gap: '6px',
                            justifyContent: 'center'
                          }}>
                            <button 
                              style={{
                                ...createStyles.button,
                                backgroundColor: theme.colors.background.active,
                                color: theme.colors.text.primary,
                                padding: '6px 12px',
                                fontSize: '10px',
                                borderRadius: '4px',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s'
                              }}
                              onClick={() => handleEdit(item)}
                              onMouseOver={(e) => e.target.style.backgroundColor = '#555555'}
                              onMouseOut={(e) => e.target.style.backgroundColor = theme.colors.background.active}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              style={{
                                ...createStyles.button,
                                backgroundColor: item.is_active ? theme.colors.status.error : theme.colors.status.success,
                                color: 'white',
                                padding: '6px 12px',
                                fontSize: '10px',
                                borderRadius: '4px',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s'
                              }}
                              onClick={() => item.is_active && handleToggleItem(item)}
                              onMouseOver={(e) => {
                                if (item.is_active) e.target.style.backgroundColor = '#dc3545';
                              }}
                              onMouseOut={(e) => {
                                if (item.is_active) e.target.style.backgroundColor = theme.colors.status.error;
                              }}
                            >
                              {item.is_active ? 'Delete' : 'Enable'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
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
              Add New Menu Item
            </button>
          </div>
        </main>
      </div>

      {/* Add New Menu Item Modal */}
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
              Add New Menu Item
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
                  Item Name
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
                  placeholder="Enter item name"
                />
              </div>

              {/* Description */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                  placeholder="Enter item description"
                />
              </div>

              {/* Price */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Price
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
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

              {/* Category */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Category
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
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
                  placeholder="Enter category (e.g., Coffee, Food, Beverages)"
                />
              </div>

              {/* Ingredients */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Ingredients
                </label>
                <textarea
                  name="ingredients"
                  value={formData.ingredients}
                  onChange={handleInputChange}
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                  placeholder="Enter ingredients (separated by commas)"
                />
                <button
                  type="button"
                  style={{
                    ...createStyles.button,
                    backgroundColor: theme.colors.background.active,
                    color: theme.colors.text.primary,
                    padding: '8px 16px',
                    borderRadius: theme.borderRadius.sm,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '12px',
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  onClick={handleViewInventory}
                >
                  <span style={{ fontSize: '14px' }}>📦</span>
                  View Inventory
                </button>
              </div>

              {/* Image Upload */}
              <div style={{ marginBottom: '30px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                />
                {formData.image && (
                  <div style={{
                    marginTop: '10px',
                    textAlign: 'center'
                  }}>
                    <img
                      src={formData.image}
                      alt="Preview"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '150px',
                        borderRadius: theme.borderRadius.sm,
                        objectFit: 'cover'
                      }}
                    />
                  </div>
                )}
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

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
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
          zIndex: 3000
        }}>
          <div style={{
            backgroundColor: theme.colors.background.sidebar,
            padding: '30px',
            borderRadius: theme.borderRadius.lg,
            width: '90%',
            maxWidth: '400px',
            textAlign: 'center'
          }}>
            <h3 style={{
              ...createStyles.heading,
              fontSize: '20px',
              marginBottom: '20px',
              color: theme.colors.text.primary
            }}>
              Confirm Delete Item
            </h3>
            
            <p style={{
              ...createStyles.bodyText,
              fontSize: '16px',
              marginBottom: '30px',
              lineHeight: '1.5'
            }}>
              Are you sure you want to delete "{itemToToggle?.name}"? This item will no longer be visible on the menu.
            </p>
            
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center'
            }}>
              <button
                onClick={() => {
                  setShowConfirmDialog(false);
                  setItemToToggle(null);
                }}
                style={{
                  ...createStyles.button,
                  backgroundColor: theme.colors.background.active,
                  color: theme.colors.text.primary,
                  padding: '12px 24px',
                  borderRadius: theme.borderRadius.sm,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirmToggleItem}
                style={{
                  ...createStyles.button,
                  backgroundColor: theme.colors.status.error,
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: theme.borderRadius.sm,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Delete Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Selection Modal */}
      {showInventoryModal && (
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
          zIndex: 2500
        }}>
          <div style={{
            backgroundColor: theme.colors.background.sidebar,
            padding: '30px',
            borderRadius: theme.borderRadius.lg,
            width: '90%',
            maxWidth: '700px',
            maxHeight: '80vh',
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
              onClick={() => setShowInventoryModal(false)}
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
              Select Ingredients from Inventory
            </h2>

            {/* Inventory Items List */}
            <div style={{
              backgroundColor: theme.colors.background.card,
              borderRadius: theme.borderRadius.lg,
              overflow: 'hidden',
              border: `1px solid ${theme.colors.border.primary}`,
              marginBottom: '25px'
            }}>
              {/* Table Header */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '40px 2fr 1fr 1fr 1fr 1fr 1fr',
                padding: '15px',
                backgroundColor: theme.colors.background.active,
                borderBottom: `1px solid ${theme.colors.border.primary}`,
                fontWeight: 'bold',
                ...createStyles.bodyText,
                fontSize: '14px'
              }}>
                <div>Select</div>
                <div>Ingredient Name</div>
                <div>Stock</div>
                <div>Stock Unit</div>
                <div>Quantity Needed</div>
                <div>Unit</div>
                <div>Status</div>
              </div>

              {/* Table Body */}
              {inventoryItems.map((item) => {
                const selectedItem = selectedIngredients.find(ing => ing.ingredient_id === item.ingredient_id);
                return (
                  <div key={item.ingredient_id} style={{
                    display: 'grid',
                    gridTemplateColumns: '40px 2fr 1fr 1fr 1fr 1fr 1fr',
                    padding: '15px',
                    borderBottom: `1px solid ${theme.colors.border.primary}`,
                    ...createStyles.bodyText,
                    fontSize: '14px',
                    alignItems: 'center'
                  }}>
                    <div>
                      <input
                        type="checkbox"
                        checked={selectedItem ? true : false}
                        onChange={() => handleIngredientToggle(item)}
                        style={{
                          width: '16px',
                          height: '16px',
                          cursor: 'pointer'
                        }}
                      />
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ marginRight: '8px', fontSize: '16px' }}>📦</span>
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
                    
                    <div>
                      {selectedItem ? (
                        <input
                          type="number"
                          value={selectedItem.quantity_needed}
                          onChange={(e) => handleQuantityChange(item.ingredient_id, e.target.value)}
                          placeholder="0.00"
                          step="0.01"
                          min="0"
                          style={{
                            width: '80px',
                            padding: '6px',
                            backgroundColor: theme.colors.background.active,
                            border: `1px solid ${theme.colors.border.primary}`,
                            borderRadius: theme.borderRadius.sm,
                            color: theme.colors.text.primary,
                            fontSize: '12px'
                          }}
                        />
                      ) : (
                        <span style={{ color: theme.colors.text.disabled, fontSize: '12px' }}>—</span>
                      )}
                    </div>
                    
                    <div>
                      {selectedItem ? (
                        <select
                          value={selectedItem.unit}
                          onChange={(e) => handleUnitChange(item.ingredient_id, e.target.value)}
                          style={{
                            width: '80px',
                            padding: '6px',
                            backgroundColor: theme.colors.background.active,
                            border: `1px solid ${theme.colors.border.primary}`,
                            borderRadius: theme.borderRadius.sm,
                            color: theme.colors.text.primary,
                            fontSize: '12px'
                          }}
                        >
                          <option value={item.unit}>{item.unit}</option>
                          <option value="kg">kg</option>
                          <option value="g">g</option>
                          <option value="l">l</option>
                          <option value="ml">ml</option>
                          <option value="pcs">pcs</option>
                          <option value="units">units</option>
                          <option value="pieces">pieces</option>
                          <option value="cups">cups</option>
                          <option value="tbsp">tbsp</option>
                          <option value="tsp">tsp</option>
                          <option value="oz">oz</option>
                          <option value="lb">lb</option>
                          <option value="fl oz">fl oz</option>
                          <option value="qt">qt</option>
                          <option value="gal">gal</option>
                          <option value="mg">mg</option>
                          <option value="pack">pack</option>
                          <option value="bottle">bottle</option>
                          <option value="jar">jar</option>
                          <option value="can">can</option>
                          <option value="box">box</option>
                          <option value="bag">bag</option>
                          <option value="dozen">dozen</option>
                          <option value="slice">slice</option>
                          <option value="dash">dash</option>
                          <option value="pinch">pinch</option>
                          <option value="drop">drop</option>
                          <option value="leaf">leaf</option>
                          <option value="clove">clove</option>
                          <option value="stick">stick</option>
                          <option value="head">head</option>
                          <option value="bunch">bunch</option>
                          <option value="sprig">sprig</option>
                        </select>
                      ) : (
                        <span style={{ color: theme.colors.text.disabled, fontSize: '12px' }}>—</span>
                      )}
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{
                        backgroundColor: item.status === 'Low Stock' ? theme.colors.status.error : theme.colors.status.success,
                        color: 'white',
                        padding: '2px 6px',
                        borderRadius: theme.borderRadius.sm,
                        fontSize: '10px',
                        fontWeight: 'bold'
                      }}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Items Summary */}
            {selectedIngredients.length > 0 && (
              <div style={{
                backgroundColor: theme.colors.background.active,
                padding: '20px',
                borderRadius: theme.borderRadius.sm,
                marginBottom: '20px',
                border: `2px solid ${theme.colors.status.success}`,
                boxShadow: `0 2px 8px rgba(0, 0, 0, 0.1)`
              }}>
                <p style={{
                  ...createStyles.bodyText,
                  fontSize: '16px',
                  margin: '0',
                  marginBottom: '12px',
                  fontWeight: 'bold',
                  color: theme.colors.text.primary
                }}>
                  ✅ Selected Ingredients ({selectedIngredients.length}):
                </p>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: theme.colors.text.primary,
                  lineHeight: '1.5',
                  backgroundColor: theme.colors.background.card,
                  padding: '12px',
                  borderRadius: theme.borderRadius.sm,
                  border: `1px solid ${theme.colors.border.primary}`
                }}>
                  {selectedIngredients.map(ing => 
                    `${ing.name}: ${ing.quantity_needed || '0'} ${ing.unit}`
                  ).join(', ')}
                </div>
              </div>
            )}

            {/* Modal Buttons */}
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => {
                  setShowInventoryModal(false);
                  setSelectedIngredients([]);
                }}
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
                onClick={showEditModal ? handleEditApplyIngredients : handleApplyIngredients}
                disabled={selectedIngredients.filter(ing => ing.quantity_needed && parseFloat(ing.quantity_needed) > 0).length === 0}
                style={{
                  ...createStyles.button,
                  backgroundColor: selectedIngredients.filter(ing => ing.quantity_needed && parseFloat(ing.quantity_needed) > 0).length > 0 ? theme.colors.status.success : theme.colors.background.disabled,
                  color: selectedIngredients.filter(ing => ing.quantity_needed && parseFloat(ing.quantity_needed) > 0).length > 0 ? 'white' : theme.colors.text.disabled,
                  padding: '12px 24px',
                  borderRadius: theme.borderRadius.sm,
                  border: 'none',
                  cursor: selectedIngredients.filter(ing => ing.quantity_needed && parseFloat(ing.quantity_needed) > 0).length > 0 ? 'pointer' : 'not-allowed',
                  opacity: selectedIngredients.filter(ing => ing.quantity_needed && parseFloat(ing.quantity_needed) > 0).length > 0 ? 1 : 0.6
                }}
              >
                Apply ({selectedIngredients.filter(ing => ing.quantity_needed && parseFloat(ing.quantity_needed) > 0).length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Menu Item Modal */}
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
              Edit Menu Item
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
                  Item Name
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
                  placeholder="Enter item name"
                />
              </div>

              {/* Description */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditInputChange}
                  required
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                  placeholder="Enter item description"
                />
              </div>

              {/* Price */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Price
                </label>
                <input
                  type="number"
                  name="price"
                  value={editFormData.price}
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

              {/* Category */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Category
                </label>
                <input
                  type="text"
                  name="category"
                  value={editFormData.category}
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
                  placeholder="Enter category"
                />
              </div>

              {/* Ingredients */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Ingredients
                </label>
                <textarea
                  name="ingredients"
                  value={editFormData.ingredients}
                  onChange={handleEditInputChange}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                  placeholder="Enter ingredients"
                />
                <button
                  type="button"
                  style={{
                    ...createStyles.button,
                    backgroundColor: theme.colors.background.active,
                    color: theme.colors.text.primary,
                    padding: '8px 16px',
                    borderRadius: theme.borderRadius.sm,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '12px',
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  onClick={handleEditViewInventory}
                >
                  <span style={{ fontSize: '14px' }}>📦</span>
                  View Inventory
                </button>
              </div>

              {/* Image Upload */}
              <div style={{ marginBottom: '30px' }}>
                <label style={{
                  ...createStyles.bodyText,
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleEditImageChange}
                  style={{
                    width: '100%',
                    padding: '8px',
                    backgroundColor: theme.colors.background.active,
                    border: `1px solid ${theme.colors.border.primary}`,
                    borderRadius: theme.borderRadius.sm,
                    color: theme.colors.text.primary,
                    fontSize: '14px'
                  }}
                />
                {editFormData.image && (
                  <div style={{
                    marginTop: '10px',
                    width: '100%',
                    height: '150px',
                    backgroundColor: theme.colors.background.card,
                    borderRadius: theme.borderRadius.sm,
                    overflow: 'hidden',
                    border: `1px solid ${theme.colors.border.primary}`
                  }}>
                    <img
                      src={editFormData.image}
                      alt="Preview"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  </div>
                )}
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
    </div>
  );
};

export default Menu;
