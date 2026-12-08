
// ======================================================
// NOVA DESIGN SYSTEM
// Lavender & Lime
// ======================================================

export const C = {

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

  // Existing component compatibility
  blue: '#7054E8',
  ice: '#956300',
  rose: '#BB435D',

  // Navigation
  nav: '#FCFBFF',
  navActive: '#7054E8',
  navInactive: '#716E86',

};


// ======================================================
// GRADIENTS
// ======================================================

export const G = {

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

export const tone = (pct, target, total = 1) => {

  if (!total) return C.muted;

  if (pct < target) return C.red;

  if (pct < target + 7) return C.amber;

  return C.green;

};


export const toneSurface = (pct, target, total = 1) => {

  if (!total) return C.lavenderSoft;

  if (pct < target) return C.redSoft;

  if (pct < target + 7) return C.amberSoft;

  return C.greenSoft;

};


// ======================================================
// SOFT SHADOWS
// ======================================================

export const shadow = (level = 1) => ({

  shadowColor: '#403475',

  shadowOpacity: level === 1 ? 0.07 : 0.12,

  shadowRadius: level === 1 ? 12 : 24,

  shadowOffset: {
    width: 0,
    height: level === 1 ? 4 : 10,
  },

  elevation: level === 1 ? 2 : 5,

});


// Backward-compatible replacement for old neon glow.

export const glow = (color, radius = 14) => ({

  shadowColor: color,

  shadowOpacity: 0.1,

  shadowRadius: radius,

  shadowOffset: {
    width: 0,
    height: 4,
  },

});
