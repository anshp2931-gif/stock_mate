// ─────────────────────────────────────────────────────────────
// STOCKMATE – COMPLETE DESIGN SYSTEM TOKENS
// Expo SDK 58 | React Native | TypeScript
// ─────────────────────────────────────────────────────────────

import { Platform, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ── Palette ──────────────────────────────────────────────────
export const palette = {
  // Indigo / Blue primary
  indigo50: '#eef2ff',
  indigo100: '#e0e7ff',
  indigo200: '#c7d2fe',
  indigo300: '#a5b4fc',
  indigo400: '#818cf8',
  indigo500: '#6366f1',
  indigo600: '#4f46e5',
  indigo700: '#4338ca',
  indigo800: '#3730a3',
  indigo900: '#312e81',

  blue50: '#eff6ff',
  blue100: '#dbeafe',
  blue200: '#bfdbfe',
  blue300: '#93c5fd',
  blue400: '#60a5fa',
  blue500: '#3b82f6',
  blue600: '#2563eb',
  blue700: '#1d4ed8',
  blue800: '#1e40af',
  blue900: '#1e3a8a',

  // Semantic
  green50: '#f0fdf4',
  green500: '#22c55e',
  green600: '#16a34a',
  green700: '#15803d',

  amber50: '#fffbeb',
  amber500: '#f59e0b',
  amber600: '#d97706',
  amber700: '#b45309',

  red50: '#fef2f2',
  red400: '#f87171',
  red500: '#ef4444',
  red600: '#dc2626',
  red700: '#b91c1c',

  purple50: '#faf5ff',
  purple500: '#a855f7',
  purple600: '#9333ea',

  cyan50: '#ecfeff',
  cyan500: '#06b6d4',
  cyan600: '#0891b2',

  // Neutrals
  white: '#ffffff',
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',
  black: '#000000'
};

// ── Semantic Colors ───────────────────────────────────────────
export const colors = {
  // Brand
  primary: palette.indigo600,
  primaryLight: palette.indigo400,
  primaryDark: palette.indigo800,
  primaryBg: palette.indigo50,
  primaryContainer: palette.indigo100,

  secondary: palette.blue600,
  secondaryLight: palette.blue400,
  secondaryBg: palette.blue50,

  // Status
  success: palette.green600,
  successLight: palette.green50,
  warning: palette.amber600,
  warningLight: palette.amber50,
  error: palette.red600,
  errorLight: palette.red50,
  info: palette.cyan600,
  infoLight: palette.cyan50,

  // Surfaces
  background: palette.gray50,
  surface: palette.white,
  surfaceVariant: palette.gray100,
  surfaceHover: palette.gray50,
  card: palette.white,
  cardBorder: palette.gray200,

  // Text
  text: palette.gray900,
  textSecondary: palette.gray500,
  textTertiary: palette.gray400,
  textDisabled: palette.gray300,
  textInverse: palette.white,
  textPrimary: palette.indigo600,

  // Borders
  border: palette.gray200,
  borderFocus: palette.indigo400,
  divider: palette.gray100,

  // Icon
  iconDefault: palette.gray500,
  iconPrimary: palette.indigo600,

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',

  // Stock status
  stockGood: palette.green600,
  stockLow: palette.amber600,
  stockOut: palette.red600,
  stockOver: palette.blue600,

  // Charts
  chart: [
  palette.indigo500,
  palette.blue500,
  palette.green500,
  palette.amber500,
  palette.purple500,
  palette.cyan500,
  palette.red400],


  transparent: 'transparent'
};

// ── Typography ────────────────────────────────────────────────
export const typography = {
  // Font families
  fontFamily: {
    regular: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
    medium: Platform.select({ ios: 'System', android: 'Roboto-Medium', default: 'System' }),
    bold: Platform.select({ ios: 'System', android: 'Roboto-Bold', default: 'System' }),
    mono: Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' })
  },

  // Font sizes
  fontSize: {
    xs: 10,
    sm: 12,
    base: 14,
    md: 15,
    lg: 16,
    xl: 18,
    '2xl': 20,
    '3xl': 24,
    '4xl': 28,
    '5xl': 32,
    '6xl': 40,
    display: 48
  },

  // Font weights (as string for RN)
  fontWeight: {
    thin: '100',
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900'
  },

  // Line heights
  lineHeight: {
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2
  },

  // Letter spacing
  letterSpacing: {
    tighter: -0.5,
    tight: -0.25,
    normal: 0,
    wide: 0.5,
    wider: 1,
    widest: 2
  }
};

// ── Spacing ───────────────────────────────────────────────────
export const spacing = {
  0: 0,
  px: 1,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  2.5: 10,
  3: 12,
  3.5: 14,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96
};

// ── Border Radius ─────────────────────────────────────────────
export const radius = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  full: 9999
};

// ── Shadows ───────────────────────────────────────────────────
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0
  },
  xs: {
    shadowColor: palette.gray900,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1
  },
  sm: {
    shadowColor: palette.gray900,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2
  },
  md: {
    shadowColor: palette.gray900,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4
  },
  lg: {
    shadowColor: palette.gray900,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8
  },
  xl: {
    shadowColor: palette.gray900,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12
  },
  primary: {
    shadowColor: palette.indigo600,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6
  }
};

// ── Z-Index ───────────────────────────────────────────────────
export const zIndex = {
  base: 0,
  raised: 10,
  overlay: 100,
  modal: 200,
  toast: 300
};

// ── Sizes ─────────────────────────────────────────────────────
export const sizes = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,

  // Component sizes
  buttonHeight: {
    sm: 36,
    md: 48,
    lg: 56
  },
  inputHeight: {
    sm: 36,
    md: 48,
    lg: 56
  },
  iconSize: {
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
    '2xl': 40,
    '3xl': 48
  },
  avatarSize: {
    sm: 32,
    md: 40,
    lg: 48,
    xl: 64
  },
  cardMinHeight: 80,
  headerHeight: 56,
  tabBarHeight: 60,
  fabSize: 56
};

// ── Animation ─────────────────────────────────────────────────
export const animation = {
  duration: {
    fast: 150,
    normal: 250,
    slow: 400
  }
};

// ── Breakpoints ───────────────────────────────────────────────
export const breakpoints = {
  sm: 375,
  md: 390,
  lg: 414,
  xl: 428
};

// ── Complete Theme Object ─────────────────────────────────────
export const theme = {
  palette,
  colors,
  typography,
  spacing,
  radius,
  shadows,
  zIndex,
  sizes,
  animation,
  breakpoints
};





export default theme;