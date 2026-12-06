import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Btn, Glass } from '../ui';
import { C, tone } from '../theme';
import { canSkip, needed, pct, project, totals } from '../calc';

function Stepper({ label, value, set, color }) {
  return (
    <View style={s.stepper}>
      <Text style={{ color: C.muted, flex: 1 }}>{label}</Text>
      <Btn title="−" soft onPress={() => set(Math.max(0, value - 1))} style={s.step} />
      <Text style={{ color, fontSize: 24, fontWeight: '800', width: 44, textAlign: 'center' }}>{value}</Text>
      <Btn title="+" soft onPress={() => set(Math.min(60, value + 1))} style={s.step} />
    </View>
  );
}

export default function Bunk({ data, target, setTarget }) {
  const graded = data.courses.filter((c) => c.total);
  const [code, setCode] = useState('ALL');
  const [attend, setAttend] = useState(0);
  const [miss, setMiss] = useState(0);

  const picked = code === 'ALL' ? { code: 'ALL', ...totals(data.courses) } : graded.find((c) => c.code === code) || { attended: 0, total: 0 };
  const a = picked.attended;
  const t = picked.total;
  const now = pct(a, t);
  const after = project(a, t, attend, miss);
  const delta = after - now;
  const ok = after >= target;
  const skip = canSkip(a, t, target);
  const need = needed(a, t, target);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {['ALL', ...graded.map((c) => c.code)].map((k) => (
          <Pressable key={k} onPress={() => setCode(k)} style={[s.chip, code === k && { backgroundColor: C.violet }]}>
            <Text style={{ color: C.text, fontWeight: '700' }}>{k === 'ALL' ? 'Overall' : k}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Glass style={{ alignItems: 'center', gap: 6, paddingVertical: 22 }}>
        <Text style={{ color: C.muted }}>After these classes</Text>
        <Text style={{ color: tone(after, target), fontSize: 56, fontWeight: '800' }}>{after.toFixed(1)}%</Text>
        <Text style={{ color: delta < 0 ? C.red : C.green, fontWeight: '700' }}>
          {delta === 0 ? 'No change' : `${delta > 0 ? '↑' : '↓'} ${Math.abs(delta).toFixed(1)}% from ${now.toFixed(1)}%`}
        </Text>
        <Text style={{ color: ok ? C.green : C.red, fontWeight: '700', marginTop: 6 }}>
          {ok ? `Safe, above ${target}%` : `Below ${target}%`}
        </Text>
      </Glass>

      <Glass style={{ gap: 12 }}>
        <Stepper label="Attend next" value={attend} set={setAttend} color={C.green} />
        <Stepper label="Miss next" value={miss} set={setMiss} color={C.red} />
      </Glass>

      <Glass style={{ gap: 6 }}>
        <Text style={{ color: C.text, fontWeight: '700' }}>Right now</Text>
        {now >= target
          ? <Text style={{ color: C.green }}>You can miss {skip} more and stay at {target}% or above.</Text>
          : <Text style={{ color: C.red }}>{need === Infinity ? 'You need 100% to reach this target.' : `Attend the next ${need} in a row to get back to ${target}%.`}</Text>}
      </Glass>

      <Glass style={s.stepper}>
        <Text style={{ color: C.muted, flex: 1 }}>Target</Text>
        <Btn title="−" soft onPress={() => setTarget(Math.max(50, target - 5))} style={s.step} />
        <Text style={{ color: C.text, fontSize: 20, fontWeight: '800', width: 64, textAlign: 'center' }}>{target}%</Text>
        <Btn title="+" soft onPress={() => setTarget(Math.min(95, target + 5))} style={s.step} />
      </Glass>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  chip: { backgroundColor: C.cardStrong, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 9 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  step: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 12 },
});
