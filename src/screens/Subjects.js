import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Btn } from '../ui';
import { C } from '../theme';
import { CourseCard } from './Overview';

const stamp = (d) => {
  const [dd, mm, yy] = (d || '').split('/').map(Number);
  return yy ? new Date(yy, mm - 1, dd).getTime() : 0;
};

export default function Subjects({ data, target, open, setOpen }) {
  const list = [...data.courses].sort((a, b) => !a.total - !b.total);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
      {list.map((c) => (
        <CourseCard key={c.code} c={c} target={target} onPress={() => setOpen(open === c.code ? null : c.code)}>
          {open === c.code && (
            <View style={s.log}>
              {!c.logs?.length && <Text style={{ color: C.muted }}>No daily records available</Text>}
              <View style={s.dots}>
                {[...(c.logs || [])].sort((a, b) => stamp(a.date) - stamp(b.date)).map((l, i) => (
                  <View key={i} style={[s.dot, { backgroundColor: l.absent ? C.red : l.present ? C.green : C.muted }]} />
                ))}
              </View>
              {[...(c.logs || [])].sort((a, b) => stamp(b.date) - stamp(a.date)).map((l, i) => (
                <View key={i} style={s.logRow}>
                  <Text style={{ color: C.text }}>{l.date}  <Text style={{ color: C.muted }}>{l.day}</Text></Text>
                  <Text style={{ color: l.absent ? C.red : C.green, fontWeight: '700' }}>{l.absent ? 'Absent' : 'Present'}</Text>
                </View>
              ))}
            </View>
          )}
        </CourseCard>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  log: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10, gap: 6 },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 6 },
  dot: { width: 12, height: 12, borderRadius: 3 },
  logRow: { flexDirection: 'row', justifyContent: 'space-between' },
});
