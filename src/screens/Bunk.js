import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Label, Panel } from '../ui';
import { C, glow, tone } from '../theme';
import { canSkip, needed, pct, project, totals } from '../calc';

// Big tap panel: tap anywhere to add one, small button to remove one
function Counter({ label, value, set, color }) {
  return (
    <Pressable onPress={() => set(Math.min(60, value + 1))} style={{ flex: 1 }}>
      <Panel color={color} style={s.counter}>
        <Label color={color}>{label}</Label>
        <Text style={[s.count, { color }]}>{value}</Text>
        <Text style={{ color: C.muted, fontSize: 12 }}>tap to add</Text>
        <Pressable onPress={() => set(Math.max(0, value - 1))} hitSlop={12} style={s.minus}>
          <Text style={{ color, fontSize: 22, fontWeight: '900' }}>−</Text>
        </Pressable>
      </Panel>
    </Pressable>
  );
}

export default function Bunk({ data, target, setTarget }) {
  const graded = data.courses.filter((c) => c.total);
  const [code, setCode] = useState('ALL');
  const [attend, setAttend] = useState(0);
  const [miss, setMiss] = useState(0);

  const picked = code === 'ALL' ? totals(data.courses) : graded.find((c) => c.code === code) || { attended: 0, total: 0 };
  const a = picked.attended;
  const t = picked.total;
  const now = pct(a, t);
  const after = project(a, t, attend, miss);
  const delta = after - now;
  const color = tone(after, target);
  const skip = canSkip(a, t, target);
  const need = needed(a, t, target);

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 6 }}>
        {['ALL', ...graded.map((c) => c.code)].map((k) => (
          <Pressable key={k} onPress={() => setCode(k)} style={[s.chip, code === k && { backgroundColor: C.blue, borderColor: C.blue }]}>
            <Text style={{ color: code === k ? '#000' : C.text, fontWeight: '800' }}>{k === 'ALL' ? 'Overall' : k}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={{ marginTop: 22 }}>
        <Label>After these classes</Label>
        <Text style={[s.result, { color }]}>{after.toFixed(1)}<Text style={{ fontSize: 36 }}>%</Text></Text>
        <Text style={{ color: delta < 0 ? C.rose : C.blue, fontWeight: '800', fontSize: 15 }}>
          {Math.abs(delta) < 0.05 ? 'NO CHANGE' : `${delta > 0 ? '↑' : '↓'} ${Math.abs(delta).toFixed(1)}%  FROM ${now.toFixed(1)}%`}
        </Text>
        <Text style={{ color, marginTop: 4, fontWeight: '700' }}>{after >= target ? `Safe, above ${target}%` : `Below ${target}%`}</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 14, marginTop: 26 }}>
        <Counter label="Attend next" value={attend} set={setAttend} color={C.blue} />
        <Counter label="Miss next" value={miss} set={setMiss} color={C.rose} />
      </View>

      <View style={s.now}>
        <Label>Right now</Label>
        {now >= target
          ? <Text style={s.nowText}>You can miss <Text style={{ color: C.blue }}>{skip}</Text> more and stay at {target}% or above.</Text>
          : <Text style={s.nowText}>{need === Infinity ? 'You need 100% to reach this target.' : <>Attend the next <Text style={{ color: C.rose }}>{need}</Text> in a row to get back to {target}%.</>}</Text>}
      </View>

      <View style={s.targetRow}>
        <Label style={{ flex: 1 }}>Target</Label>
        <Pressable onPress={() => setTarget(Math.max(50, target - 5))} hitSlop={10}><Text style={s.tBtn}>−</Text></Pressable>
        <Text style={{ color: C.text, fontSize: 26, fontWeight: '900', width: 76, textAlign: 'center' }}>{target}%</Text>
        <Pressable onPress={() => setTarget(Math.min(95, target + 5))} hitSlop={10}><Text style={s.tBtn}>+</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 },
  result: { fontSize: 96, fontWeight: '900', letterSpacing: -4, lineHeight: 104 },
  counter: { alignItems: 'center', paddingVertical: 22, gap: 4 },
  count: { fontSize: 64, fontWeight: '900', lineHeight: 72 },
  minus: { position: 'absolute', top: 6, right: 10, padding: 6 },
  now: { marginTop: 28, paddingTop: 18, borderTopWidth: 1, borderTopColor: C.line, gap: 6 },
  nowText: { color: C.text, fontSize: 17, lineHeight: 25, fontWeight: '600' },
  targetRow: { flexDirection: 'row', alignItems: 'center', marginTop: 26, paddingTop: 18, borderTopWidth: 1, borderTopColor: C.line },
  tBtn: { color: C.rose, fontSize: 32, fontWeight: '900', paddingHorizontal: 10 },
});
