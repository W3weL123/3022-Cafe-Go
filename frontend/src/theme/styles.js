// Style utilities and component styles for 3022 Café Admin Dashboard
// Optimized for Tailwind CSS integration

import { colors } from './colors.js';
import { spacing, borderRadius, shadows, transitions, zIndex, layout } from './layout.js';

// Component-specific styles
export const componentStyles = {
  // Layout components
  mainLayout: {
    display: 'flex',
    height: '100vh',
    backgroundColor: colors.background.main,
    overflow: 'hidden',
  },
  
  contentArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
  },
  
  mainContent: {
    flex: 1,
    padding: spacing.lg,
    overflowY: 'auto',
    backgroundColor: colors.background.main,
  },
  
  // Sidebar
  sidebar: {
    width: layout.sidebar.width,
    backgroundColor: colors.background.sidebar,
    height: layout.sidebar.height,
    transition: transitions.normal,
    display: 'flex',
    flexDirection: 'column',
    borderRight: `1px solid ${colors.border.primary}`,
    overflow: 'hidden',
    zIndex: zIndex.base,
  },
  
  sidebarCollapsed: {
    width: layout.sidebar.collapsedWidth,
  },
  
  // Navbar
  navbar: {
    backgroundColor: colors.background.navbar,
    borderBottom: `1px solid ${colors.border.primary}`,
    flexShrink: 0,
    height: layout.navbar.height,
    position: 'relative',
    zIndex: zIndex.sticky,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  // Card
  card: {
    backgroundColor: colors.background.card,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    border: `1px solid ${colors.border.card}`,
    boxShadow: shadows.md,
    transition: transitions.normal,
  },
  
  // Button
  button: {
    padding: `${spacing.sm} ${spacing.md}`,
    borderRadius: borderRadius.sm,
    border: 'none',
    cursor: 'pointer',
    transition: transitions.normal,
    fontWeight: '500',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  
  // Text utilities
  heading: {
    color: colors.text.primary,
    margin: 0,
    fontWeight: '600',
  },
  
  bodyText: {
    color: colors.text.primary,
    lineHeight: 1.5,
  },
  
  // Interactive states
  hoverState: {
    backgroundColor: colors.background.active,
    transform: 'translateY(-1px)',
  },
  
  activeState: {
    backgroundColor: colors.background.active,
  },
  
  // Status badges
  statusBadge: {
    padding: `${spacing.xs} ${spacing.sm}`,
    borderRadius: borderRadius.sm,
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
    display: 'inline-block',
  },
  
  // Form controls
  input: {
    width: '100%',
    padding: spacing.sm,
    backgroundColor: colors.background.active,
    border: `1px solid ${colors.border.primary}`,
    borderRadius: borderRadius.sm,
    color: colors.text.primary,
    transition: transitions.normal,
  },
  
  inputFocus: {
    outline: 'none',
    borderColor: colors.status.info,
    boxShadow: `0 0 0 2px ${colors.status.info}20`,
  },
  
  // Modal
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: zIndex.modal,
  },
  
  modalContent: {
    backgroundColor: colors.background.sidebar,
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    width: layout.modal.maxWidth,
    maxHeight: layout.modal.maxHeight,
    overflowY: 'auto',
    position: 'relative',
  },
  
  // Dropdown
  dropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    backgroundColor: colors.background.sidebar,
    border: `1px solid ${colors.border.primary}`,
    borderRadius: borderRadius.md,
    boxShadow: shadows.lg,
    zIndex: zIndex.dropdown,
    minWidth: '200px',
  },
  
  // Tooltip
  tooltip: {
    position: 'absolute',
    backgroundColor: colors.background.sidebar,
    color: colors.text.primary,
    padding: `${spacing.xs} ${spacing.sm}`,
    borderRadius: borderRadius.sm,
    fontSize: '12px',
    whiteSpace: 'nowrap',
    zIndex: zIndex.tooltip,
    boxShadow: shadows.md,
  },
};

// Style utility functions
export const styleUtils = {
  // Generate component styles with theme colors
  createButtonVariant: (variant = 'primary') => {
    const baseStyles = componentStyles.button;
    
    switch (variant) {
      case 'primary':
        return {
          ...baseStyles,
          backgroundColor: colors.status.info,
          color: '#ffffff',
        };
      case 'success':
        return {
          ...baseStyles,
          backgroundColor: colors.status.success,
          color: '#ffffff',
        };
      case 'warning':
        return {
          ...baseStyles,
          backgroundColor: colors.status.warning,
          color: '#000000',
        };
      case 'error':
        return {
          ...baseStyles,
          backgroundColor: colors.status.error,
          color: '#ffffff',
        };
      case 'ghost':
        return {
          ...baseStyles,
          backgroundColor: 'transparent',
          color: colors.text.primary,
          border: `1px solid ${colors.border.primary}`,
        };
      default:
        return baseStyles;
    }
  },
  
  // Generate card styles with variants
  createCardVariant: (variant = 'default') => {
    const baseStyles = componentStyles.card;
    
    switch (variant) {
      case 'elevated':
        return {
          ...baseStyles,
          boxShadow: shadows.lg,
        };
      case 'flat':
        return {
          ...baseStyles,
          boxShadow: 'none',
          border: 'none',
        };
      case 'outlined':
        return {
          ...baseStyles,
          backgroundColor: 'transparent',
          border: `1px solid ${colors.border.primary}`,
        };
      default:
        return baseStyles;
    }
  },
  
  // Generate responsive styles
  responsive: (base, tablet, desktop) => ({
    ...base,
    '@media (min-width: 768px)': tablet,
    '@media (min-width: 1024px)': desktop,
  }),
  
  // Generate focus styles
  focusStyles: (color = colors.status.info) => ({
    outline: 'none',
    borderColor: color,
    boxShadow: `0 0 0 2px ${color}20`,
  }),
  
  // Generate disabled styles
  disabledStyles: {
    opacity: 0.6,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
};

// CSS-in-JS utility for Tailwind class generation
export const tw = {
  // Background utilities
  bgMain: 'bg-bg-main',
  bgSidebar: 'bg-bg-sidebar',
  bgCard: 'bg-bg-card',
  bgActive: 'bg-bg-active',
  bgNavbar: 'bg-bg-navbar',
  
  // Border utilities
  borderPrimary: 'border-border-primary',
  borderCard: 'border-border-card',
  
  // Text utilities
  textPrimary: 'text-text-primary',
  textSecondary: 'text-text-secondary',
  textMuted: 'text-text-muted',
  
  // Status utilities
  statusSuccess: 'text-status-success',
  statusWarning: 'text-status-warning',
  statusError: 'text-status-error',
  statusInfo: 'text-status-info',
  
  // Spacing utilities
  spacingXs: 'p-theme-xs',
  spacingSm: 'p-theme-sm',
  spacingMd: 'p-theme-md',
  spacingLg: 'p-theme-lg',
  spacingXl: 'p-theme-xl',
  spacingXxl: 'p-theme-xxl',
  
  // Border radius utilities
  roundedSm: 'rounded-theme-sm',
  roundedMd: 'rounded-theme-md',
  roundedLg: 'rounded-theme-lg',
  roundedXl: 'rounded-theme-xl',
  
  // Shadow utilities
  shadowSm: 'shadow-theme-sm',
  shadowMd: 'shadow-theme-md',
  shadowLg: 'shadow-theme-lg',
  
  // Transition utilities
  transitionFast: 'duration-theme-fast',
  transitionNormal: 'duration-theme-normal',
  transitionSlow: 'duration-theme-slow',
  
  // Layout utilities
  flexCenter: 'flex items-center justify-center',
  flexBetween: 'flex items-center justify-between',
  flexStart: 'flex items-center justify-start',
  flexEnd: 'flex items-center justify-end',
  flexCol: 'flex flex-col',
  flexWrap: 'flex flex-wrap',
};

export default {
  componentStyles,
  styleUtils,
  tw,
};
