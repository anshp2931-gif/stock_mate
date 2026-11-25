import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';


export const colors = {
  primary: '#1a56db',
  primaryDark: '#1245b5',
  primaryLight: '#4d82e6',
  secondary: '#7c3aed',
  accent: '#10b981',
  error: '#ef4444',
  warning: '#f59e0b',
  success: '#10b981',
  info: '#3b82f6',
  background: '#f1f5f9',
  surface: '#ffffff',
  surfaceVariant: '#f8fafc',
  text: '#0f172a',
  textSecondary: '#64748b',
  textDisabled: '#94a3b8',
  border: '#e2e8f0',
  divider: '#f1f5f9',
  overlay: 'rgba(0, 0, 0, 0.5)',

  // Status colors
  stock: {
    low: '#f59e0b',
    out: '#ef4444',
    good: '#10b981',
    over: '#3b82f6'
  },

  // Chart colors
  chart: ['#1a56db', '#10b981', '#f59e0b', '#7c3aed', '#ef4444', '#06b6d4']
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48
};

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 999
};

export const typography = {
  fontSizeXS: 10,
  fontSizeSM: 12,
  fontSizeMD: 14,
  fontSizeLG: 16,
  fontSizeXL: 18,
  fontSizeXXL: 24,
  fontSizeDisplay: 32,
  fontWeightRegular: '400',
  fontWeightMedium: '500',
  fontWeightSemiBold: '600',
  fontWeightBold: '700'
};

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    primaryContainer: colors.primaryLight,
    secondary: colors.secondary,
    background: colors.background,
    surface: colors.surface,
    error: colors.error,
    onPrimary: '#ffffff',
    onSecondary: '#ffffff',
    onSurface: colors.text,
    onBackground: colors.text,
    outline: colors.border
  }
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: colors.primaryLight,
    secondary: colors.secondary,
    background: '#0f172a',
    surface: '#1e293b',
    error: colors.error
  }
};

export default theme;