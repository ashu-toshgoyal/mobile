import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bar, Glass, Ring } from '../ui';
import { C, tone } from '../theme';
import { advice, canSkip, pct, totals } from '../calc';

export function CourseCard({ c, target, onPress, children }) {
  const value = pct(c.attended, c.total);
  const color = tone(value, target, c.total);
  return (
    <Pressable onPress={onPress}>
    <Glass style={{ gap: 10 }}>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.code}>{c.code}</Text>
          <Text style={s.muted} numberOfLines={1}>{c.name}</Text>
        </View>
        <Text style={[s.pct, { color }]}>{c.total ? `${value.toFixed(1)}%` : '—'}</Text>
      </View>
      <Bar value={value} color={color} target={target} />
      <View style={s.row}>
        <Text style={{ color, fontWeight: '700' }}>{advice(c, target)}</Text>
        <Text style={s.muted}>{c.attended}/{c.total}</Text>
      </View>
      {children}
    </Glass>
    </Pressable>
  );
}

export default function Overview({ data, target, onOpen }) {
  const t = totals(data.courses);
  const graded = data.courses.filter((c) => c.total);
  const risky = graded.filter((c) => pct(c.attended, c.total) < target).length;
  const skips = graded.reduce((n, c) => n + canSkip(c.attended, c.total, target), 0);
  const order = [...graded].sort((a, b) => pct(a.attended, a.total) - pct(b.attended, b.total));
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
      <Glass style={{ alignItems: 'center', paddingVertical: 24 }}>
        <Ring value={t.pct} color={tone(t.pct, target)} label={`${t.pct.toFixed(1)}%`} sub={`${t.attended} of ${t.total} classes`} />
        <View style={[s.row, { marginTop: 18, alignSelf: 'stretch' }]}>
          <Stat label="Can miss" value={skips} color={C.green} />
          <Stat label={`Below ${target}%`} value={risky} color={risky ? C.red : C.green} />
          <Stat label="Subjects" value={graded.length} color={C.violet} />
        </View>
      </Glass>
      {!!data.changes?.length && (
        <Glass style={{ gap: 6 }}>
          <Text style={s.title}>Since last update</Text>
          {data.changes.map((x) => (
            <Text key={x.code} style={{ color: x.delta < 0 ? C.red : C.green, fontWeight: '600' }}>
              {x.code}  {x.delta < 0 ? '↓' : '↑'} {Math.abs(x.delta).toFixed(1)}%
            </Text>
          ))}
        </Glass>
      )}
      <Text style={s.title}>Needs attention first</Text>
      {order.map((c) => <CourseCard key={c.code} c={c} target={target} onPress={() => onOpen(c.code)} />)}
    </ScrollView>
  );
}

const Stat = ({ label, value, color }) => (
  <View style={{ alignItems: 'center', flex: 1 }}>
    <Text style={{ color, fontSize: 24, fontWeight: '800' }}>{value}</Text>
    <Text style={s.muted}>{label}</Text>
  </View>
);

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  code: { color: C.text, fontSize: 16, fontWeight: '700' },
  muted: { color: C.muted },
  pct: { fontSize: 22, fontWeight: '800' },
  title: { color: C.text, fontSize: 16, fontWeight: '700' },
});
