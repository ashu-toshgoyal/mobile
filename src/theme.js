// Nova palette: jet black, cerulean blue, neon rose
export const C = {
  bg: '#000000',
  panel: '#080C11',
  line: '#16202B',
  text: '#F2F8FF',
  muted: '#6F8296',
  blue: '#1FA2FF',
  ice: '#9AD7FF',
  rose: '#FF2E88',
};

// Safe = cerulean, close to the line = ice, below target = neon rose
export const tone = (pct, target, total = 1) =>
  !total ? C.muted : pct < target ? C.rose : pct < target + 7 ? C.ice : C.blue;

export const glow = (color, radius = 14) => ({
  shadowColor: color,
  shadowOpacity: 0.85,
  shadowRadius: radius,
  shadowOffset: { width: 0, height: 0 },
});
