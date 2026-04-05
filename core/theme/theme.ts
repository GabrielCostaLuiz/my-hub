// ─── Theme Colors ───────────────────────────────────────────────
// NEVER hardcode hex values in components. Always reference these.

export const colors = {
  // Backgrounds
  bgPrimary: '#FFFFFF',
  bgSecondary: '#F9F9FF',
  bgTertiary: '#EBEBEA',

  // Text
  textPrimary: '#1A1A18',
  textSecondary: '#6B6B66',
  textTertiary: '#9B9B96',
  textInverse: '#FFFFFF',

  // Brand / accent
  accent: '#1A1A18',
  accentSoft: '#EBEBEA',

  // Module colors
  diet: '#2D7D52',
  dietBg: '#EAF3DE',
  shop: '#533AB7',
  shopBg: '#EEEDFE',
  bills: '#854F0B',
  billsBg: '#FAEEDA',
  workout: '#ba1a1a',
  workoutBg: '#FCEBEB',

  // Semantic
  success: '#2D7D52',
  successBg: '#EAF3DE',
  warning: '#BA7517',
  warningBg: '#FAEEDA',
  danger: '#A32D2D',
  dangerBg: '#FCEBEB',
  info: '#185FA5',
  infoBg: '#E6F1FB',

  // Surface (Material-inspired light)
  surface: '#F9F9FF',
  surfaceDim: '#D3DAEF',
  surfaceContainer: '#E9EDFF',
  surfaceContainerLow: '#F1F3FF',
  surfaceContainerHigh: '#E1E8FD',
  surfaceContainerHighest: '#DCE2F7',
  inverseSurface: '#293040',

  // Stock levels
  stockOk: '#2D7D52',
  stockMedium: '#BA7517',
  stockLow: '#E24B4A',
  stockEmpty: '#A32D2D',

  // Border
  border: 'rgba(0,0,0,0.08)',
  borderMedium: 'rgba(0,0,0,0.15)',

  // Primary teal (from mockup)
  primary: '#006A61',
  primaryContainer: '#007B71',
  onPrimary: '#FFFFFF',
  primaryFixed: '#89F5E7',
  primaryFixedDim: '#6BD8CB',

  // Secondary amber
  secondary: '#855300',
  secondaryContainer: '#FEA619',
  secondaryFixedDim: '#FFB95F',

  // Tertiary purple
  tertiary: '#4338D9',
  tertiaryContainer: '#5D55F3',
  tertiaryFixedDim: '#C3C0FF',

  // Error
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onError: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 999,
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export type ModuleKey = 'diet' | 'shopping' | 'bills' | 'workout';

export const moduleColors: Record<ModuleKey, { main: string; bg: string }> = {
  diet: { main: colors.diet, bg: colors.dietBg },
  shopping: { main: colors.shop, bg: colors.shopBg },
  bills: { main: colors.bills, bg: colors.billsBg },
  workout: { main: colors.workout, bg: colors.workoutBg },
};
