// Color palette for 3022 Café Admin Dashboard
// Synchronized with tailwind.config.js

export const colors = {
  // Background colors
  background: {
    main: '#868686ff',      // Corresponds to bg-bg-main
    sidebar: '#000000b3',    // Corresponds to bg-bg-sidebar  
    card: '#00000080',       // Corresponds to bg-bg-card
    active: '#2d2d2d',     // Corresponds to bg-bg-active
    activeHighlight: '#5a5a5a', // Enhanced active state for sidebar
    navbar: '#00000086',    // Corresponds to bg-bg-navbar
    disabled: '#1a1a1a',   // Added for disabled states
  },
  
  // Border colors
  border: {
    primary: '#333333',    // Corresponds to border-border-primary
    card: '#333333',       // Corresponds to border-border-card
  },
  
  // Text colors
  text: {
    primary: '#ffffff',    // Corresponds to text-text-primary
    secondary: '#cccccc',  // Corresponds to text-text-secondary
    muted: '#999999',      // Corresponds to text-text-muted
    disabled: '#666666',  // Added for disabled text
  },
  
  // Status colors
  status: {
    success: '#28a745',    // Corresponds to status-success
    warning: '#ffc107',    // Corresponds to status-warning
    error: '#dc3545',      // Corresponds to status-error
    info: '#17a2b8',       // Corresponds to status-info
  },
};

// Color utility functions
export const colorUtils = {
  // Get status color with fallback
  getStatusColor: (status, fallback = colors.text.secondary) => {
    return colors.status[status] || fallback;
  },
  
  // Get background color with fallback
  getBackgroundColor: (variant, fallback = colors.background.main) => {
    return colors.background[variant] || fallback;
  },
  
  // Get text color with fallback
  getTextColor: (variant, fallback = colors.text.primary) => {
    return colors.text[variant] || fallback;
  },
  
  // Get border color with fallback
  getBorderColor: (variant, fallback = colors.border.primary) => {
    return colors.border[variant] || fallback;
  },
  
  // Generate CSS custom properties for theme switching
  generateCSSVariables: () => {
    const vars = {};
    
    // Background colors
    Object.entries(colors.background).forEach(([key, value]) => {
      vars[`--color-bg-${key}`] = value;
    });
    
    // Border colors
    Object.entries(colors.border).forEach(([key, value]) => {
      vars[`--color-border-${key}`] = value;
    });
    
    // Text colors
    Object.entries(colors.text).forEach(([key, value]) => {
      vars[`--color-text-${key}`] = value;
    });
    
    // Status colors
    Object.entries(colors.status).forEach(([key, value]) => {
      vars[`--color-status-${key}`] = value;
    });
    
    return vars;
  },
};

export default colors;