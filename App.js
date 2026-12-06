import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AmizoneBot from './src/AmizoneBot';
import Bunk from './src/screens/Bunk';
import Home from './src/screens/Home';
import Schedule from './src/screens/Schedule';
import Setup from './src/screens/Setup';
import Subjects from './src/screens/Subjects';
import { changesSince } from './src/calc';
import { forgetAll, loadCreds, loadData, loadTarget, saveCreds, saveData, saveTarget } from './src/storage';
import { C } from './src/theme';
import { Awakening, Background, Btn, Pill } from './src/ui';
import { glow } from './src/theme';

const TABS = [['home', 'Home'], ['schedule', 'Schedule'], ['subjects', 'Subjects'], ['bunk', 'Bunk']];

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
  const baseline = useRef(null);
  const active = useRef(false);
  const needsFresh = useRef(false);
  const dataRef = useRef(null);
  dataRef.current = data;
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const sync = useCallback((c, mode = 'sync') => {
    if (active.current || !c) return;
    if (!bot.current) { setError('Sync engine is not ready. Try again.'); return; }
    mode = needsFresh.current ? 'fresh' : mode;
    active.current = true;
    baseline.current = mode === 'fresh' ? null : dataRef.current;
    setSyncing(true);
    setError('');
    bot.current.start(c, mode);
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
      dataRef.current = d;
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
    if (creds && creds.id !== id) { dataRef.current = null; setData(null); await saveData(null); }
    setCreds(c);
    setPhase('app');
    needsFresh.current = true;
    sync(c, 'fresh');
  };

  const onCourses = (courses) =>
    // Percentages first; keep old daily records until the new ones arrive
    setData((old) => ({
      savedAt: old?.savedAt,
      courses: courses.map((c) => ({ ...c, logs: old?.courses?.find((o) => o.code === c.code)?.logs || [] })),
      changes: old?.changes,
      timetable: old?.timetable,
      ttError: old?.ttError,
    }));

  const onDone = ({ courses, failed, timetable, ttError }) => {
    needsFresh.current = false;
    const previous = baseline.current;
    const merged = courses.map((c) => ({
      ...c,
      logs: c.logsLoaded ? c.logs : previous?.courses?.find((old) => old.code === c.code)?.logs || [],
    }));
    const fresh = {
      courses: merged,
      timetable: ttError ? previous?.timetable || [] : timetable || [],
      ttError: ttError || '',
      savedAt: new Date().toISOString(),
      changes: changesSince(previous?.courses, merged),
    };
    active.current = false;
    setData(fresh);
    saveData(fresh);
    setSyncing(false);
    setStatus(failed ? `${failed} daily records did not load; saved records retained` : 'Updated just now');
    // A valid course summary is a successful sync even if optional details fail.
    if (ttError && !failed) setStatus('Attendance updated; timetable unavailable');
  };

  const onError = (message) => {
    active.current = false;
    // Restore the last complete snapshot if the run fails after a partial update.
    setData(baseline.current);
    setSyncing(false);
    setError(message);
  };

  const setTarget = (v) => { setTargetState(v); saveTarget(v); };
  const forget = async () => { bot.current?.cancel(); active.current = false; baseline.current = null; setSyncing(false); setError(''); await forgetAll(); setCreds(null); setData(null); setPhase('setup'); };

  const saved = data?.savedAt ? new Date(data.savedAt).toLocaleString() : '';

  return (
    <Background>
      <SafeAreaView style={{ flex: 1 }}>
        {phase === 'boot' && <View style={s.center}><ActivityIndicator color={C.blue} /></View>}

        {phase === 'setup' && <Setup onSubmit={onSetup} error={error} />}

        {phase === 'locked' && (
          <View style={s.center}>
            <Text style={s.brand}>nova<Text style={{ color: C.rose }}>.</Text></Text>
            <Btn title="UNLOCK" onPress={() => creds && unlock(creds)} style={{ marginTop: 28, width: 200 }} />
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
                  <Pill color={error ? C.red : syncing ? C.amber : C.green} text={error ? 'Sync failed · tap to retry' : syncing ? 'Updating…' : 'Up to date · tap to refresh'} />
                </Pressable>
              </View>
              {!!(error || syncing) && <Text style={[s.line, error && { color: C.red }]} numberOfLines={2}>{error || `${status} · showing saved ${saved}`}</Text>}
              <View style={{ flex: 1 }}>
                {tab === 'home' && <Home data={data} target={target} now={now} onOpen={(code) => { setOpen(code); setTab('subjects'); }} goSchedule={() => setTab('schedule')} onForget={forget} />}
                {tab === 'schedule' && <Schedule data={data} now={now} />}
                {tab === 'subjects' && <Subjects data={data} target={target} open={open} setOpen={setOpen} />}
                {tab === 'bunk' && <Bunk data={data} target={target} setTarget={setTarget} />}
              </View>
              <View style={s.tabs}>
                {TABS.map(([k, label]) => (
                  <Pressable key={k} onPress={() => setTab(k)} style={[s.tab, tab === k && s.tabOn]}>
                    <Text style={{ color: tab === k ? '#000' : C.muted, fontWeight: '900', letterSpacing: 0.5 }}>{label}</Text>
                  </Pressable>
                ))}
                <Pressable onPress={forget} style={s.tab}><Text style={{ color: C.rose, fontWeight: '700', fontSize: 12 }}>Forget</Text></Pressable>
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
  brand: { color: C.text, fontSize: 80, fontWeight: '900', letterSpacing: -3 },
  brandSmall: { color: C.text, fontSize: 30, fontWeight: '900', letterSpacing: -1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingTop: 8 },
  line: { color: C.muted, fontSize: 11, paddingHorizontal: 22, paddingTop: 2, paddingBottom: 6 },
  tabs: { flexDirection: 'row', gap: 4, padding: 6, marginHorizontal: 16, marginBottom: 10, borderRadius: 999, backgroundColor: '#070A0E', borderWidth: 1, borderColor: C.line },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 999 },
  tabOn: { backgroundColor: C.blue, ...glow(C.blue, 12) },
  retry: { marginHorizontal: 40, marginBottom: 12 },
});
