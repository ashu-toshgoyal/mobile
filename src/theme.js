// ======================================================
// NOVA DESIGN SYSTEM
// Light: Lavender & Lime
// Dark: Midnight Violet
// ======================================================

// ======================================================
// LIGHT PALETTE
// ======================================================

export const LIGHT_COLORS = {

  // Backgrounds
  bg: '#F5F4FF',
  surface: '#FFFFFF',
  panel: '#FCFBFF',
  elevated: '#FFFFFF',

  // Secondary surfaces
  lavender: '#E9E5FF',
  lavenderSoft: '#F0EDFF',
  lavenderDeep: '#DAD3FF',

  // Brand
  primary: '#7054E8',
  primaryDark: '#5940CD',
  primarySoft: '#E8E2FF',

  // Accent
  lime: '#D4FA78',
  limeSoft: '#EFF9D9',
  limeDark: '#405B16',

  // Typography
  text: '#16152D',
  secondary: '#454359',
  muted: '#6F6C86',
  subtle: '#77748B',
  inverse: '#FFFFFF',

  // Borders
  line: '#E3DFF2',
  divider: '#ECEAF5',
  track: '#E5E1F5',

  // Attendance indicators
  green: '#287A50',
  greenSoft: '#E5F5E9',

  amber: '#956300',
  amberSoft: '#FFF2D4',

  red: '#BB435D',
  redSoft: '#FDE8EE',

  // Backward compatibility
  blue: '#7054E8',
  ice: '#956300',
  rose: '#BB435D',

  // Navigation
  nav: '#FCFBFF',
  navActive: '#7054E8',
  navInactive: '#716E86',

  // Appearance
  switchTrack: '#D6D2E3',
  switchActive: '#7054E8',
  switchThumb: '#FFFFFF',

  // Additional surfaces
  overlay: 'rgba(22,21,45,0.35)',
  glass: 'rgba(252,251,255,0.88)',

  // Status bar
  statusBar: 'dark',

  // Shadow
  shadow: '#403475',

};

// ======================================================
// DARK PALETTE
// ======================================================

export const DARK_COLORS = {

  // Backgrounds
  bg: '#101016',
  surface: '#1B1A24',
  panel: '#17171F',
  elevated: '#24232F',

  // Secondary surfaces
  lavender: '#292438',
  lavenderSoft: '#211E2E',
  lavenderDeep: '#383049',

  // Brand
  primary: '#B39AF8',
  primaryDark: '#9674E8',
  primarySoft: '#30263F',

  // Accent
  lime: '#D4FA78',
  limeSoft: '#28351D',
  limeDark: '#405B16',

  // Typography
  text: '#F4F0FF',
  secondary: '#CDC7DA',
  muted: '#AAA3B9',
  subtle: '#938CA5',
  inverse: '#16152D',

  // Borders
  line: '#302D3B',
  divider: '#292733',
  track: '#302B40',

  // Attendance indicators
  green: '#8BD9AA',
  greenSoft: '#1B3428',

  amber: '#F2C477',
  amberSoft: '#382C1D',

  red: '#F293A8',
  redSoft: '#3C202C',

  // Backward compatibility
  blue: '#B39AF8',
  ice: '#F2C477',
  rose: '#F293A8',

  // Navigation
  nav: '#1B1A24',
  navActive: '#B39AF8',
  navInactive: '#AAA3B9',

  // Appearance
  switchTrack: '#3C3949',
  switchActive: '#9674E8',
  switchThumb: '#FFFFFF',

  // Additional surfaces
  overlay: 'rgba(0,0,0,0.65)',
  glass: 'rgba(27,26,36,0.90)',

  // Status bar
  statusBar: 'light',

  // Shadow
  shadow: '#000000',

};

// ======================================================
// LIGHT GRADIENTS
// ======================================================

export const LIGHT_GRADIENTS = {

  background: [
    '#FAF9FF',
    '#F5F3FF',
    '#EAE6FF',
  ],

  primary: [
    '#8066F1',
    '#7054E8',
    '#5C43D2',
  ],

  lavender: [
    '#F7F5FF',
    '#E8E2FF',
  ],

  lime: [
    '#F5FBE7',
    '#E4F5C1',
  ],

  surface: [
    '#FFFFFF',
    '#F7F5FF',
  ],

};

// ======================================================
// DARK GRADIENTS
// ======================================================

export const DARK_GRADIENTS = {

  background: [
    '#101016',
    '#14131D',
    '#1C1929',
  ],

  primary: [
    '#654AB7',
    '#50368F',
    '#3B286B',
  ],

  lavender: [
    '#292438',
    '#211E2E',
  ],

  lime: [
    '#303C24',
    '#202B19',
  ],

  surface: [
    '#24232F',
    '#1B1A24',
  ],

};

// ======================================================
// THEME CONFIGURATION
// ======================================================

export const THEMES = {

  light: {
    mode: 'light',
    isDark: false,
    colors: LIGHT_COLORS,
    gradients: LIGHT_GRADIENTS,
  },

  dark: {
    mode: 'dark',
    isDark: true,
    colors: DARK_COLORS,
    gradients: DARK_GRADIENTS,
  },

};

export function getTheme(mode = 'light') {

  return mode === 'dark'
    ? THEMES.dark
    : THEMES.light;

}

// ======================================================
// BACKWARD COMPATIBILITY
// Existing screens continue using the light palette
// until migrated to the reactive theme provider.
// ======================================================

export const C = LIGHT_COLORS;

export const G = LIGHT_GRADIENTS;

// ======================================================
// TYPOGRAPHY
// ======================================================

export const F = {

  regular: 'PlusJakartaSans_400Regular',

  medium: 'PlusJakartaSans_500Medium',

  semibold: 'PlusJakartaSans_600SemiBold',

  bold: 'PlusJakartaSans_700Bold',

  extraBold: 'PlusJakartaSans_800ExtraBold',

};

export const T = {

  display: {
    fontFamily: F.bold,
    fontSize: 42,
    letterSpacing: -2,
  },

  title: {
    fontFamily: F.bold,
    fontSize: 30,
    letterSpacing: -1.2,
  },

  heading: {
    fontFamily: F.semibold,
    fontSize: 21,
    letterSpacing: -0.5,
  },

  body: {
    fontFamily: F.medium,
    fontSize: 15,
    lineHeight: 23,
  },

  caption: {
    fontFamily: F.medium,
    fontSize: 12,
    lineHeight: 18,
  },

  number: {
    fontFamily: F.bold,
    fontSize: 36,
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },

};

// ======================================================
// SPACING
// ======================================================

export const S = {

  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,

  screen: 20,

};

// ======================================================
// CORNER RADIUS
// ======================================================

export const R = {

  small: 10,
  medium: 16,
  large: 22,
  card: 28,
  pill: 999,

};

// ======================================================
// ANIMATION SYSTEM
// ======================================================

export const M = {

  fast: 140,
  normal: 240,
  slow: 400,

  spring: {
    damping: 19,
    stiffness: 230,
    mass: 0.8,
  },

  softSpring: {
    damping: 22,
    stiffness: 160,
    mass: 1,
  },

};

// ======================================================
// ATTENDANCE STATUS
// ======================================================

export const tone = (
  pct,
  target,
  total = 1,
  colors = C
) => {

  if (!total) {
    return colors.muted;
  }

  if (pct < target) {
    return colors.red;
  }

  if (pct < target + 7) {
    return colors.amber;
  }

  return colors.green;

};

export const toneSurface = (
  pct,
  target,
  total = 1,
  colors = C
) => {

  if (!total) {
    return colors.lavenderSoft;
  }

  if (pct < target) {
    return colors.redSoft;
  }

  if (pct < target + 7) {
    return colors.amberSoft;
  }

  return colors.greenSoft;

};

// ======================================================
// THEME-AWARE SHADOWS
// ======================================================

export const shadow = (
  level = 1,
  isDark = false
) => ({

  shadowColor: isDark
    ? '#000000'
    : '#403475',

  shadowOpacity: isDark
    ? 0.22
    : level === 1
      ? 0.07
      : 0.12,

  shadowRadius: level === 1
    ? 12
    : 24,

  shadowOffset: {
    width: 0,
    height: level === 1 ? 4 : 10,
  },

  elevation: level === 1
    ? 2
    : 5,

});

// ======================================================
// BACKWARD-COMPATIBLE GLOW
// ======================================================

export const glow = (
  color,
  radius = 14
) => ({

  shadowColor: color,

  shadowOpacity: 0.1,

  shadowRadius: radius,

  shadowOffset: {
    width: 0,
    height: 4,
  },

});