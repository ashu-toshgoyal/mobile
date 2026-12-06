// Pure attendance maths. No React here, so it is easy to test.
export const pct = (a, t) => (t > 0 ? (a * 100) / t : 0);

// Most classes you can still miss and stay at or above target
export const canSkip = (a, t, target) =>
  t > 0 && pct(a, t) >= target ? Math.max(0, Math.floor((a * 100) / target - t + 1e-9)) : 0;

// Classes you must attend in a row to get back to target (Infinity if target is 100%)
export const needed = (a, t, target) => {
  if (t <= 0 || pct(a, t) >= target) return 0;
  if (target >= 100) return Infinity;
  return Math.max(0, Math.ceil((target * t - 100 * a) / (100 - target) - 1e-9));
};

// What your percentage becomes after attending some and missing some upcoming classes
export const project = (a, t, attend, miss) => {
  const total = t + attend + miss;
  return total > 0 ? ((a + attend) * 100) / total : 0;
};

export const totals = (courses) => {
  const attended = courses.reduce((s, c) => s + c.attended, 0);
  const total = courses.reduce((s, c) => s + c.total, 0);
  return { attended, total, pct: pct(attended, total) };
};

export const advice = (c, target) => {
  if (!c.total) return 'No classes yet';
  if (pct(c.attended, c.total) >= target) return `Can miss ${canSkip(c.attended, c.total, target)}`;
  const n = needed(c.attended, c.total, target);
  return n === Infinity ? 'Needs 100%' : `Attend next ${n}`;
};

// Percentage changes since the previous sync, for "CSE222 ↓ 1.2%"
export const changesSince = (oldCourses, newCourses) =>
  newCourses
    .map((c) => {
      const old = oldCourses?.find((o) => o.code === c.code);
      return old && old.total ? { code: c.code, delta: pct(c.attended, c.total) - pct(old.attended, old.total) } : null;
    })
    .filter((x) => x && Math.abs(x.delta) >= 0.05);
