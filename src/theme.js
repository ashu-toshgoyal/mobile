export const C = {
  bg: '#07060F',
  card: 'rgba(255,255,255,0.06)',
  cardStrong: 'rgba(255,255,255,0.10)',
  line: 'rgba(255,255,255,0.10)',
  text: '#F5F3FF',
  muted: '#9A97B5',
  violet: '#8B5CF6',
  green: '#34D399',
  amber: '#FBBF24',
  red: '#FB7185',
};

export const tone = (pct, target, total = 1) =>
  !total ? C.muted : pct < target ? C.red : pct < target + 7 ? C.amber : C.green;
