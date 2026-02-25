// Layout and spacing system for 3022 Café Admin Dashboard
// Synchronized with tailwind.config.js

export const spacing = {
  xs: '4px',      // Corresponds to theme-xs
  sm: '8px',      // Corresponds to theme-sm
  md: '16px',     // Corresponds to theme-md
  lg: '24px',     // Corresponds to theme-lg
  xl: '32px',     // Corresponds to theme-xl
  xxl: '48px',    // Corresponds to theme-xxl
};

export const borderRadius = {
  sm: '4px',      // Corresponds to theme-sm
  md: '8px',      // Corresponds to theme-md
  lg: '12px',     // Corresponds to theme-lg
  xl: '16px',     // Corresponds to theme-xl
};

export const shadows = {
  sm: '0 2px 4px rgba(0, 0, 0, 0.1)',     // Corresponds to shadow-theme-sm
  md: '0 4px 6px rgba(0, 0, 0, 0.3)',     // Corresponds to shadow-theme-md
  lg: '0 10px 15px rgba(0, 0, 0, 0.5)',   // Corresponds to shadow-theme-lg
};

export const transitions = {
  fast: '0.15s ease',    // Corresponds to duration-theme-fast
  normal: '0.2s ease',   // Corresponds to duration-theme-normal
  slow: '0.3s ease',     // Corresponds to duration-theme-slow
};

export const breakpoints = {
  mobile: '768px',    // Corresponds to theme-mobile
  tablet: '1024px',   // Corresponds to theme-tablet
  desktop: '1200px',  // Corresponds to theme-desktop
};

export const zIndex = {
  base: 1,
  dropdown: 10,
  sticky: 20,
  modal: 30,
  popover: 40,
  tooltip: 50,
  notification: 100,
};

// Layout utility functions
export const layoutUtils = {
  // Get spacing value by key with fallback
  getSpacing: (key, fallback = spacing.md) => {
    return spacing[key] || fallback;
  },
  
  // Get border radius by key with fallback
  getBorderRadius: (key, fallback = borderRadius.md) => {
    return borderRadius[key] || fallback;
  },
  
  // Get shadow by key with fallback
  getShadow: (key, fallback = shadows.md) => {
    return shadows[key] || fallback;
  },
  
  // Get transition by key with fallback
  getTransition: (key, fallback = transitions.normal) => {
    return transitions[key] || fallback;
  },
  
  // Get breakpoint by key with fallback
  getBreakpoint: (key, fallback = breakpoints.desktop) => {
    return breakpoints[key] || fallback;
  },
  
  // Get z-index by key with fallback
  getZIndex: (key, fallback = zIndex.base) => {
    return zIndex[key] || fallback;
  },
  
  // Generate responsive styles
  responsive: (base, tablet, desktop) => ({
    ...base,
    [`@media (min-width: ${breakpoints.tablet})`]: tablet,
    [`@media (min-width: ${breakpoints.desktop})`]: desktop,
  }),
  
  // Generate responsive spacing
  responsiveSpacing: (mobile, tablet, desktop) => ({
    padding: mobile,
    [`@media (min-width: ${breakpoints.tablet})`]: { padding: tablet },
    [`@media (min-width: ${breakpoints.desktop})`]: { padding: desktop },
  }),
  
  // Generate responsive margins
  responsiveMargin: (mobile, tablet, desktop) => ({
    margin: mobile,
    [`@media (min-width: ${breakpoints.tablet})`]: { margin: tablet },
    [`@media (min-width: ${breakpoints.desktop})`]: { margin: desktop },
  }),
  
  // Generate CSS custom properties for layout
  generateCSSVariables: () => {
    const vars = {};
    
    // Spacing
    Object.entries(spacing).forEach(([key, value]) => {
      vars[`--spacing-${key}`] = value;
    });
    
    // Border radius
    Object.entries(borderRadius).forEach(([key, value]) => {
      vars[`--radius-${key}`] = value;
    });
    
    // Shadows
    Object.entries(shadows).forEach(([key, value]) => {
      vars[`--shadow-${key}`] = value;
    });
    
    // Transitions
    Object.entries(transitions).forEach(([key, value]) => {
      vars[`--transition-${key}`] = value;
    });
    
    // Z-index
    Object.entries(zIndex).forEach(([key, value]) => {
      vars[`--z-${key}`] = value.toString();
    });
    
    return vars;
  },
};

// Layout constants
export const layout = {
  // Component dimensions
  sidebar: {
    width: '250px',
    collapsedWidth: '70px',
    height: '100vh',
  },
  
  navbar: {
    height: '60px',
  },
  
  modal: {
    maxWidth: '90vw',
    maxHeight: '90vh',
  },
  
  // Grid systems
  grid: {
    columns: {
      1: 'repeat(1, 1fr)',
      2: 'repeat(2, 1fr)',
      3: 'repeat(3, 1fr)',
      4: 'repeat(4, 1fr)',
      auto: 'repeat(auto-fit, minmax(250px, 1fr))',
    },
    gap: spacing.md,
  },
  
  // Flex utilities
  flex: {
    center: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    
    between: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    
    start: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
    },
    
    end: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
    },
    
    column: {
      display: 'flex',
      flexDirection: 'column',
    },
    
    wrap: {
      display: 'flex',
      flexWrap: 'wrap',
    },
  },
};

export default {
  spacing,
  borderRadius,
  shadows,
  transitions,
  breakpoints,
  zIndex,
  layout,
  layoutUtils,
};
