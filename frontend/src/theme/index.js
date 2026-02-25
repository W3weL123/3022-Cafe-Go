// Centralized theme for 3022 Café Admin Dashboard
// Refactored with separated concerns for better maintainability

// Import separated modules
import { colors, colorUtils } from './colors.js';
import { 
  spacing, 
  borderRadius, 
  shadows, 
  transitions, 
  breakpoints, 
  zIndex, 
  layout, 
  layoutUtils 
} from './layout.js';
import { componentStyles, styleUtils, tw } from './styles.js';

// Consolidated theme object for backward compatibility
export const theme = {
  colors,
  spacing,
  borderRadius,
  shadows,
  transitions,
  breakpoints,
  zIndex,
  layout,
};

// Export utilities separately for tree-shaking
export {
  colors,
  colorUtils,
  spacing,
  borderRadius,
  shadows,
  transitions,
  breakpoints,
  zIndex,
  layout,
  layoutUtils,
  componentStyles,
  styleUtils,
  tw,
};

// Legacy export for backward compatibility
export const createStyles = componentStyles;

// Theme initialization and utilities
export const themeUtils = {
  // Initialize theme CSS variables
  initTheme: () => {
    const root = document.documentElement;
    
    // Apply color variables
    Object.entries(colorUtils.generateCSSVariables()).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    
    // Apply layout variables
    Object.entries(layoutUtils.generateCSSVariables()).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  },
  
  // Get theme value by path
  getThemeValue: (path) => {
    const keys = path.split('.');
    return keys.reduce((obj, key) => obj?.[key], theme);
  },
  
  // Check if theme is initialized
  isThemeInitialized: () => {
    return document.documentElement.style.getPropertyValue('--color-bg-main') !== '';
  },
  
  // Create theme-aware component
  createThemedComponent: (baseStyles, themeOverrides = {}) => {
    return {
      ...baseStyles,
      ...Object.entries(themeOverrides).reduce((acc, [path, value]) => {
        const themeValue = themeUtils.getThemeValue(path);
        if (themeValue) {
          acc[path] = themeValue;
        }
        return acc;
      }, {}),
    };
  },
};

// Auto-initialize theme in browser environment
if (typeof window !== 'undefined') {
  themeUtils.initTheme();
}

export default theme;
