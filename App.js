import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AmizoneBot from './src/AmizoneBot';
import Bunk from './src/screens/Bunk';
import Overview from './src/screens/Overview';
import Setup from './src/screens/Setup';
import Subjects from './src/screens/Subjects';
import { changesSince } from './src/calc';
import { forgetAll, loadCreds, loadData, loadTarget, saveCreds, saveData, saveTarget } from './src/storage';
import { C } from './src/theme';
import { Awakening, Background, Btn } from './src/ui';

const TABS = [['home', 'Overview'], ['subjects', 'Subjects'], ['bunk', 'Bunk']];

function Main() {
  const bot = useRef(null);
  const [phase, setPhase] = useState('boot'); // boot | setup | locked | app
  const [creds, setCreds] = useState(null);
  const [data, setData] = useState(null);
  const [target, setTargetState] = useState(75);
  const [tab, setTab] = useState('home');
  const [open, setOpen] = useState(null);
  const [status, setStatus] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const dataRef = useRef(null);
  dataRef.current = data;

  const sync = useCallback((c, mode = 'sync') => {
    setSyncing(true);
    setError('');
    bot.current?.start(c, mode);
  }, []);

  const unlock = useCallback(async (c) => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = hasHardware && (await LocalAuthentication.isEnrolledAsync());
    if (enrolled) {
      const res = await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock Nova' });
      if (!res.success) return false;
    }
    setPhase('app');
    sync(c);
    return true;
  }, [sync]);

  useEffect(() => {
    (async () => {
      const [c, d, t] = await Promise.all([loadCreds(), loadData(), loadTarget()]);
      setData(d);
      setTargetState(t);
      if (!c) return setPhase('setup');
      setCreds(c);
      setPhase('locked');
      unlock(c);
    })();
  }, [unlock]);

  const onSetup = async (id, password) => {
    const c = { id, password };
    await saveCreds(id, password);
    if (creds && creds.id !== id) { setData(null); await saveData(null); }
    setCreds(c);
    setPhase('app');
    sync(c, 'fresh');
  };

  const onCourses = (courses) =>
    // Percentages first; keep old daily records until the new ones arrive
    setData((old) => ({
      savedAt: old?.savedAt,
      courses: courses.map((c) => ({ ...c, logs: old?.courses?.find((o) => o.code === c.code)?.logs || [] })),
      changes: old?.changes,
    }));

  const onDone = ({ courses, failed }) => {
    const fresh = { courses, savedAt: new Date().toISOString(), changes: changesSince(dataRef.current?.courses, courses) };
    setData(fresh);
    saveData(fresh);
    setSyncing(false);
    setStatus(failed ? `${failed} daily records did not load` : 'Updated just now');
  };

  const onError = (message) => {
    setSyncing(false);
    setError(message);
  };

  const setTarget = (v) => { setTargetState(v); saveTarget(v); };
  const forget = async () => { await forgetAll(); setCreds(null); setData(null); setPhase('setup'); };

  const saved = data?.savedAt ? new Date(data.savedAt).toLocaleString() : '';
  const line = error || (syncing ? `${status || 'Updating…'} · showing saved ${saved}` : status || (saved ? `Saved ${saved}` : ''));

  return (
    <Background>
      <SafeAreaView style={{ flex: 1 }}>
        {phase === 'boot' && <View style={s.center}><ActivityIndicator color={C.violet} /></View>}

        {phase === 'setup' && <Setup onSubmit={onSetup} error={error} />}

        {phase === 'locked' && (
          <View style={s.center}>
            <Text style={s.brand}>nova</Text>
            <Btn title="Unlock" onPress={() => creds && unlock(creds)} style={{ marginTop: 24, width: 180 }} />
          </View>
        )}

        {phase === 'app' && (
          !data ? (
            <View style={{ flex: 1 }}>
              <Awakening text={error || status || 'Waking up…'} />
              {!!error && <Btn title="Try again" onPress={() => sync(creds)} style={s.retry} />}
              {!!error && <Btn title="Use a different ID" soft onPress={forget} style={s.retry} />}
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <View style={s.header}>
                <Text style={s.brandSmall}>nova</Text>
                <Pressable onPress={() => !syncing && creds && sync(creds)}>
                  <Text style={{ color: C.violet, fontWeight: '700' }}>{syncing ? 'Updating…' : 'Refresh'}</Text>
                </Pressable>
              </View>
              <Text style={[s.line, error && { color: C.red }]} numberOfLines={2}>{line}</Text>
              <View style={{ flex: 1 }}>
                {tab === 'home' && <Overview data={data} target={target} onOpen={(code) => { setOpen(code); setTab('subjects'); }} />}
                {tab === 'subjects' && <Subjects data={data} target={target} open={open} setOpen={setOpen} />}
                {tab === 'bunk' && <Bunk data={data} target={target} setTarget={setTarget} />}
              </View>
              <View style={s.tabs}>
                {TABS.map(([k, label]) => (
                  <Pressable key={k} onPress={() => setTab(k)} style={[s.tab, tab === k && { backgroundColor: C.cardStrong }]}>
                    <Text style={{ color: tab === k ? C.text : C.muted, fontWeight: '700' }}>{label}</Text>
                  </Pressable>
                ))}
                <Pressable onPress={forget} style={s.tab}><Text style={{ color: C.muted }}>Forget</Text></Pressable>
              </View>
            </View>
          )
        )}
      </SafeAreaView>
      <AmizoneBot ref={bot} onStatus={setStatus} onCourses={onCourses} onDone={onDone} onError={onError} />
      <StatusBar style="light" />
    </Background>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  brand: { color: C.text, fontSize: 56, fontWeight: '800', letterSpacing: -1 },
  brandSmall: { color: C.text, fontSize: 26, fontWeight: '800' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 6 },
  line: { color: C.muted, fontSize: 12, paddingHorizontal: 20, paddingVertical: 4 },
  tabs: { flexDirection: 'row', gap: 6, padding: 10, margin: 12, borderRadius: 22, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 16 },
  retry: { marginHorizontal: 40, marginBottom: 12 },
});
