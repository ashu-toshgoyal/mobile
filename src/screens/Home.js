import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { C, tone } from '../theme';
import { canSkip, pct, totals } from '../calc';
import { classesOn, dateKey, fmt12, greeting, minutesUntil, stateOf, untilText } from '../time';

// --- Inline replacements for the missing ../ui components ---

function Glass({ children, style }) {
  return <View style={[s.glass, style]}>{children}</View>;
}

function Ring({ size, value, color, label, sub }) {
  return (
    <View style={[s.ring, { width: size, height: size, borderRadius: size / 2, borderColor: color }]}>
      <Text style={[s.ringLabel, { color }]}>{label}</Text>
      {sub ? <Text style={s.ringSub}>{sub}</Text> : null}
    </View>
  );
}

function Stat({ label, value, color }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={[s.statValue, { color }]}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function Pill({ text, color }) {
  return (
    <View style={[s.pill, { borderColor: color }]}>
      <Text style={[s.pillText, { color }]}>{text}</Text>
    </View>
  );
}

function Bar({ value, color, target }) {
  return (
    <View style={s.barTrack}>
      <View style={[s.barFill, { width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }]} />
      {target ? <View style={[s.barTarget, { left: `${target}%` }]} /> : null}
    </View>
  );
}

// --- Original Home Component ---

export function ClassRow({ c, now, last }) {
  const st = stateOf(c, now);
  const dim = st === 'done';
  return (
    <View style={[s.classRow, !last && s.divider]}>
      <View style={{ width: 74 }}>
        <Text style={{ color: dim ? C.muted : C.text, fontWeight: '700' }}>{fmt12(c.start)}</Text>
        <Text style={{ color: C.muted, fontSize: 11 }}>{fmt12(c.end)}</Text>
      </View>
      <View style={[s.rail, { backgroundColor: st === 'now' ? C.green : st === 'upcoming' ? C.violet : 'rgba(255,255,255,0.15)' }]} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: dim ? C.muted : C.text, fontWeight: '700' }} numberOfLines={1}>{c.title || c.code}</Text>
        <Text style={{ color: C.muted, fontSize: 12 }} numberOfLines={1}>{[c.code, c.room && `Room ${c.room}`, c.faculty].filter(Boolean).join(' · ')}</Text>
      </View>
      {st === 'now' && <Pill text="NOW" color={C.green} />}
      {st === 'upcoming' && <Text style={{ color: C.muted, fontSize: 12 }}>{untilText(minutesUntil(c, now))}</Text>}
    </View>
  );
}

export default function Home({ data, target, now, onOpen, goSchedule, onForget }) {
  const t = totals(data.courses);
  const graded = data.courses.filter((c) => c.total);
  const risky = graded.filter((c) => pct(c.attended, c.total) < target).length;
  const skips = graded.reduce((n, c) => n + canSkip(c.attended, c.total, target), 0);
  const focus = [...graded].sort((a, b) => pct(a.attended, a.total) - pct(b.attended, b.total)).slice(0, 4);
  const today = classesOn(data.timetable, dateKey(now));
  const upcoming = today.filter((c) => stateOf(c, now) !== 'done');
  const shown = upcoming.length ? upcoming.slice(0, 3) : today.slice(-1);

  return (
    <ScrollView contentContainerStyle={{ padding: 18, gap: 16, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <View>
        <Text style={s.hello}>{greeting(now)}</Text>
        <Text style={{ color: C.muted }}>{now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
      </View>

      <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 20 }}>
        <Ring size={150} value={t.pct} color={tone(t.pct, target)} label={`${t.pct.toFixed(0)}%`} sub={`${t.attended}/${t.total}`} />
        <View style={{ flex: 1, gap: 18 }}>
          <Stat label="classes you can miss" value={skips} color={C.green} />
          <Stat label={`subjects below ${target}%`} value={risky} color={risky ? C.red : C.green} />
        </View>
      </Glass>

      <Pressable onPress={goSchedule}>
        <Glass style={{ gap: 6 }}>
          <View style={s.between}>
            <Text style={s.title}>Today</Text>
            <Text style={{ color: C.violet, fontWeight: '700' }}>Schedule ›</Text>
          </View>
          {data.ttError && !today.length
            ? <Text style={{ color: C.muted }}>Timetable unavailable: {data.ttError}</Text>
            : !today.length
              ? <Text style={{ color: C.muted }}>No classes today.</Text>
              : (
                <>
                  {!upcoming.length && <Text style={{ color: C.muted }}>All {today.length} classes are over for today.</Text>}
                  {shown.map((c, i) => <ClassRow key={i} c={c} now={now} last={i === shown.length - 1} />)}
                </>
              )}
        </Glass>
      </Pressable>

      {!!data.changes?.length && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {data.changes.map((x) => (
            <Pill key={x.code} color={x.delta < 0 ? C.red : C.green} text={`${x.code} ${x.delta < 0 ? '↓' : '↑'} ${Math.abs(x.delta).toFixed(1)}%`} />
          ))}
        </View>
      )}

      <Text style={s.title}>Needs attention</Text>
      <View style={s.grid}>
        {focus.map((c) => {
          const v = pct(c.attended, c.total);
          const col = tone(v, target);
          return (
            <Pressable key={c.code} style={s.tile} onPress={() => onOpen(c.code)}>
              <Text style={{ color: C.muted, fontSize: 12 }} numberOfLines={1}>{c.code}</Text>
              <Text style={{ color: col, fontSize: 26, fontWeight: '800', marginVertical: 4 }}>{v.toFixed(1)}%</Text>
              <Bar value={v} color={col} target={target} />
            </Pressable>
          );
        })}
      </View>
      <Pressable onPress={onForget} style={{ alignSelf: 'center', padding: 10 }}>
        <Text style={{ color: C.muted, fontSize: 12 }}>Forget this phone</Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hello: { color: C.text, fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
  title: { color: C.text, fontSize: 18, fontWeight: '800' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  classRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: C.line },
  rail: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47.8%', backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 22, padding: 16, gap: 4 },

  // --- Styles for the inline UI replacements ---
  glass: {
    backgroundColor: C.card,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    overflow: 'hidden',
  },
  ring: {
    borderWidth: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringLabel: {
    fontSize: 28,
    fontWeight: '800',
  },
  ringSub: {
    color: C.muted,
    fontSize: 12,
    marginTop: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    color: C.muted,
    fontSize: 12,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  barTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 4,
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  barTarget: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
});