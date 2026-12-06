import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bar, Btn } from '../ui';
import { C, tone } from '../theme';
import { advice, pct } from '../calc';

const stamp = (d) => {
  const [dd, mm, yy] = (d || '').split('/').map(Number);
  return yy ? new Date(yy, mm - 1, dd).getTime() : 0;
};

export default function Subjects({ data, target, open, setOpen }) {
  const list = [...data.courses].sort((a, b) => !a.total - !b.total || pct(a.attended, a.total) - pct(b.attended, b.total));
  const c = data.courses.find((x) => x.code === open);
  const logs = c?.logs || [];
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }}>
        <Text style={s.title}>Subjects</Text>
        <View style={s.grid}>
          {list.map((x) => {
            const v = pct(x.attended, x.total);
            const col = tone(v, target, x.total);
            return (
              <Pressable key={x.code} style={s.tile} onPress={() => setOpen(x.code)}>
                <Text style={{ color: C.muted, fontSize: 12 }} numberOfLines={1}>{x.code}</Text>
                <Text style={{ color: C.text, fontWeight: '700', minHeight: 36 }} numberOfLines={2}>{x.name}</Text>
                <Text style={{ color: col, fontSize: 26, fontWeight: '800' }}>{x.total ? `${v.toFixed(1)}%` : '—'}</Text>
                <Bar value={v} color={col} target={target} />
                <Text style={{ color: col, fontSize: 12, fontWeight: '700' }}>{advice(x, target)}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <Modal visible={!!c} animationType="slide" transparent onRequestClose={() => setOpen(null)}>
        <View style={s.backdrop}>
          <View style={s.sheet}>
            {c && (
              <>
                <Text style={{ color: C.muted }}>{c.code}</Text>
                <Text style={{ color: C.text, fontSize: 20, fontWeight: '800' }}>{c.name}</Text>
                <Text style={{ color: tone(pct(c.attended, c.total), target, c.total), fontSize: 40, fontWeight: '800' }}>
                  {c.total ? `${pct(c.attended, c.total).toFixed(1)}%` : '—'}
                  <Text style={{ color: C.muted, fontSize: 14, fontWeight: '600' }}>   {c.attended}/{c.total}</Text>
                </Text>
                <View style={s.dots}>
                  {[...logs].sort((a, b) => stamp(a.date) - stamp(b.date)).map((l, i) => (
                    <View key={i} style={[s.dot, { backgroundColor: l.absent ? C.red : l.present ? C.green : C.muted }]} />
                  ))}
                </View>
                <ScrollView style={{ maxHeight: 280 }}>
                  {!logs.length && <Text style={{ color: C.muted }}>No daily records available</Text>}
                  {[...logs].sort((a, b) => stamp(b.date) - stamp(a.date)).map((l, i) => (
                    <View key={i} style={s.logRow}>
                      <Text style={{ color: C.text }}>{l.date}  <Text style={{ color: C.muted }}>{l.day}</Text></Text>
                      <Text style={{ color: l.absent ? C.red : C.green, fontWeight: '700' }}>{l.absent ? 'Absent' : 'Present'}</Text>
                    </View>
                  ))}
                </ScrollView>
                <Btn title="Close" soft onPress={() => setOpen(null)} />
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  title: { color: C.text, fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47.8%', backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 22, padding: 16, gap: 6 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { backgroundColor: '#12101F', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 22, gap: 10, borderColor: C.line, borderWidth: 1 },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  dot: { width: 12, height: 12, borderRadius: 3 },
  logRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
});
