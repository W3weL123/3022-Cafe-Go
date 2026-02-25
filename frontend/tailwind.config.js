/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Extracted colors from theme/index.js
      colors: {
        // Background colors
        'bg-main': '#868686ff',
        'bg-sidebar': '#000000b3',
        'bg-card': '#00000080',
        'bg-active': '#2d2d2d',
        'bg-navbar': '#00000086',
        
        // Border colors
        'border-primary': '#333333',
        'border-card': '#333333',
        
        // Text colors
        'text-primary': '#ffffff',
        'text-secondary': '#cccccc',
        'text-muted': '#999999',
        
        // Status colors
        'status-success': '#28a745',
        'status-warning': '#ffc107',
        'status-error': '#dc3545',
        'status-info': '#17a2b8',
      },
      
      // Spacing from theme
      spacing: {
        'theme-xs': '4px',
        'theme-sm': '8px',
        'theme-md': '16px',
        'theme-lg': '24px',
        'theme-xl': '32px',
        'theme-xxl': '48px',
      },
      
      // Border radius from theme
      borderRadius: {
        'theme-sm': '4px',
        'theme-md': '8px',
        'theme-lg': '12px',
        'theme-xl': '16px',
      },
      
      // Box shadows from theme
      boxShadow: {
        'theme-sm': '0 2px 4px rgba(0, 0, 0, 0.1)',
        'theme-md': '0 4px 6px rgba(0, 0, 0, 0.3)',
        'theme-lg': '0 10px 15px rgba(0, 0, 0, 0.5)',
      },
      
      // Transitions from theme
      transitionDuration: {
        'theme-fast': '150ms',
        'theme-normal': '200ms',
        'theme-slow': '300ms',
      },
      
      // Breakpoints from theme
      screens: {
        'theme-mobile': '768px',
        'theme-tablet': '1024px',
        'theme-desktop': '1200px',
      },
    },
  },
  plugins: [],
}
