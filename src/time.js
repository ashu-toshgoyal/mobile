const p = (n) => String(n).padStart(2, '0');

export const dateKey = (d) =>
  `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;

export const mins = (hhmm) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');

  if (!match) return NaN;

  const h = Number(match[1]);
  const m = Number(match[2]);

  if (h > 23 || m > 59) return NaN;

  return h * 60 + m;
};

const nowMins = (now) =>
  now.getHours() * 60 + now.getMinutes();

export const classesOn = (timetable, key) =>
  (Array.isArray(timetable) ? timetable : [])
    .filter((c) => c && c.date === key)
    .sort((a, b) => mins(a.start) - mins(b.start));

export function stateOf(c, now) {
  const today = dateKey(now);

  if (c.date < today) return 'done';
  if (c.date > today) return 'upcoming';

  const n = nowMins(now);
  const s = mins(c.start);
  const end = mins(c.end);
  const e = Number.isFinite(end) ? end : s + 60;

  if (!Number.isFinite(s)) return 'upcoming';

  return n < s
    ? 'upcoming'
    : n < e
      ? 'now'
      : 'done';
}

export const minutesUntil = (c, now) => {
  if (!c?.date || !c?.start) return 0;

  const [y, m, d] = c.date.split('-').map(Number);
  const [h, min] = c.start.split(':').map(Number);

  const start = new Date(y, m - 1, d, h, min);
  const difference = start.getTime() - now.getTime();

  return Number.isFinite(difference)
    ? Math.ceil(difference / 60000)
    : 0;
};

export const fmt12 = (hhmm) => {
  const time = mins(hhmm);

  if (!Number.isFinite(time)) return '';

  const h = Math.floor(time / 60);
  const m = time % 60;

  return `${h % 12 || 12}:${p(m)} ${h < 12 ? 'AM' : 'PM'}`;
};

export const untilText = (m) => {
  if (m <= 0) return 'Now';

  if (m >= 1440) {
    const days = Math.floor(m / 1440);
    const hours = Math.floor((m % 1440) / 60);

    return `in ${days}d ${hours}h`;
  }

  if (m < 60) return `in ${m} min`;

  const hours = Math.floor(m / 60);
  const remaining = m % 60;

  return `in ${hours}h ${remaining ? `${remaining}m` : ''}`.trim();
};

export const greeting = (now) => {
  const h = now.getHours();

  return h < 5
    ? 'Late night'
    : h < 12
      ? 'Good morning'
      : h < 17
        ? 'Good afternoon'
        : 'Good evening';
};

export function markOf(color) {
  const m = /^#?([0-9a-f]{6})$/i.exec(
    String(color || '').trim()
  );

  if (!m) return null;

  const [r, g, b] = [0, 2, 4].map((i) =>
    parseInt(m[1].slice(i, i + 2), 16)
  );

  if (g > r + 30 && g > b + 30) return 'present';
  if (r > g + 30 && r > b + 30) return 'absent';

  return null;
}

export const weekDays = (now) =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + i
    );

    return {
      key: dateKey(d),
      label: i === 0
        ? 'Today'
        : d.toLocaleDateString(undefined, {
            weekday: 'short',
          }),
      day: d.getDate(),
    };
  });