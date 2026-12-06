// Timetable helpers. All times come from Amizone; the phone clock only decides "now".
const p = (n) => String(n).padStart(2, '0');
export const dateKey = (d) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
export const mins = (hhmm) => {
  const [h, m] = (hhmm || '0:0').split(':').map(Number);
  return h * 60 + m;
};
const nowMins = (now) => now.getHours() * 60 + now.getMinutes();

export const classesOn = (timetable, key) =>
  (timetable || []).filter((c) => c.date === key).sort((a, b) => a.start.localeCompare(b.start));

export function stateOf(c, now) {
  const n = nowMins(now);
  const s = mins(c.start);
  const e = c.end ? mins(c.end) : s + 60;
  return n < s ? 'upcoming' : n < e ? 'now' : 'done';
}
export const minutesUntil = (c, now) => mins(c.start) - nowMins(now);

export const fmt12 = (hhmm) => {
  if (!hhmm) return '';
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${p(m)} ${h < 12 ? 'AM' : 'PM'}`;
};

export const untilText = (m) => (m < 60 ? `in ${m} min` : `in ${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ''}`.trim());

export const greeting = (now) => {
  const h = now.getHours();
  return h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// Amizone colours each class by attendance; read the colour as green or red
export function markOf(color) {
  const m = /^#?([0-9a-f]{6})$/i.exec((color || '').trim());
  if (!m) return null;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  if (g > r + 30 && g > b + 30) return 'present';
  if (r > g + 30 && r > b + 30) return 'absent';
  return null;
}

// The next 7 days as chips
export const weekDays = (now) =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    return { key: dateKey(d), label: i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' }), day: d.getDate() };
  });
