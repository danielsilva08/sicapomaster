// Sicapo Master - Harmonious Color Palette
// Modern and professional business app color scheme

export const Colors = {
  // Primary colors - Deep blue theme
  primary: '#2C5282',        // Deep blue
  primaryLight: '#4299E1',   // Light blue
  primaryDark: '#1A365D',    // Dark blue
  
  // Secondary colors - Complementary warm tones
  secondary: '#E53E3E',      // Warm red
  secondaryLight: '#FC8181', // Light red
  secondaryDark: '#C53030',  // Dark red
  
  // Accent colors
  accent: '#38A169',         // Green for success states
  accentLight: '#68D391',    // Light green
  warning: '#D69E2E',        // Amber for warnings
  warningLight: '#F6E05E',   // Light amber
  
  // Neutral colors
  background: '#F7FAFC',     // Very light gray
  surface: '#FFFFFF',        // Pure white
  surfaceSecondary: '#EDF2F7', // Light gray
  
  // Dark theme colors
  backgroundDark: '#1A202C',  // Dark blue-gray
  surfaceDark: '#2D3748',     // Medium dark
  surfaceSecondaryDark: '#4A5568', // Lighter dark
  
  // Text colors
  textPrimary: '#2D3748',     // Dark gray
  textSecondary: '#4A5568',   // Medium gray
  textLight: '#A0AEC0',       // Light gray
  textWhite: '#FFFFFF',       // White
  textDark: '#1A202C',        // Dark
  
  // Border colors
  border: '#E2E8F0',          // Light border
  borderDark: '#4A5568',      // Dark border
  
  // Status colors
  success: '#38A169',         // Green
  error: '#E53E3E',          // Red
  info: '#3182CE',           // Blue
  
  // Card and component colors
  cardBackground: '#FFFFFF',  // White card background
  cardShadow: 'rgba(0, 0, 0, 0.1)', // Subtle shadow
  
  // Input colors
  inputBackground: '#FFFFFF',
  inputBorder: '#CBD5E0',
  inputBorderFocus: '#4299E1',
  inputPlaceholder: '#A0AEC0',
  
  // Button variations
  buttonPrimary: '#2C5282',
  buttonPrimaryHover: '#2A4A7C',
  buttonSecondary: '#E2E8F0',
  buttonSecondaryHover: '#CBD5E0',
  buttonSuccess: '#38A169',
  buttonSuccessHover: '#2F855A',
  buttonDanger: '#E53E3E',
  buttonDangerHover: '#C53030',
};

// Gradient definitions for modern UI elements
export const Gradients = {
  primary: ['#2C5282', '#4299E1'],
  secondary: ['#E53E3E', '#FC8181'],
  success: ['#38A169', '#68D391'],
  background: ['#F7FAFC', '#EDF2F7'],
  darkBackground: ['#1A202C', '#2D3748'],
};

// Spacing system for consistent layouts
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Typography system
export const Typography = {
  // Font sizes
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    title: 28,
    header: 34,
  },
  
  // Font weights
  fontWeight: {
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  
  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
    loose: 1.8,
  },
};

// Shadow system
export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  
  medium: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  
  large: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 6,
  },
};

// Border radius system
export const BorderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export default {
  Colors,
  Gradients,
  Spacing,
  Typography,
  Shadows,
  BorderRadius,
};