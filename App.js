import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';

import { StatusBar } from 'expo-status-bar';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import AmizoneBot from './src/AmizoneBot';

import Bunk from './src/screens/Bunk';
import Home from './src/screens/Home';
import Schedule from './src/screens/Schedule';
import Setup from './src/screens/Setup';
import Subjects from './src/screens/Subjects';
import Profile from './src/screens/Profile';

import { changesSince } from './src/calc';

import {
  forgetAll,
  loadCreds,
  loadData,
  loadTarget,
  saveCreds,
  saveData,
  saveTarget,
} from './src/storage';

import { C } from './src/theme';

import {
  Awakening,
  Background,
  Btn,
  Pill,
} from './src/ui';


// ======================================================
// COLOURS
// ======================================================

const GOLD = '#FCA311';


// ======================================================
// NAVIGATION CONFIGURATION
// ======================================================

const TABS = [

  [
    'home',
    'Home',
    'home-outline',
    'home',
  ],

  [
    'schedule',
    'Schedule',
    'calendar-outline',
    'calendar',
  ],

  [
    'subjects',
    'Subjects',
    'book-outline',
    'book',
  ],

  [
    'bunk',
    'Bunk',
    'stats-chart-outline',
    'stats-chart',
  ],

  [
    'profile',
    'Profile',
    'person-outline',
    'person',
  ],

];


// ======================================================
// FLOATING TAB BAR
// ======================================================

function FloatingTabBar({ tab, setTab }) {

  const onPressTab = (key) => {

    if (key === tab) return;

    // Navigation must not wait for haptic feedback.
    setTab(key);

    Haptics.selectionAsync()

      .then(() => {

        if (__DEV__) {
          console.log(
            '[HAPTICS] Selection API completed:',
            key
          );
        }

      })

      .catch(error => {

        if (__DEV__) {
          console.warn(
            '[HAPTICS] Failed:',
            error
          );
        }

      });
  };

  return (

    <View style={s.tabWrap}>

      <View style={s.tabBar}>

        {TABS.map(
          ([key, label, icon, activeIcon]) => {

            const selected = tab === key;

            return (

              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected }}

                onPress={() => onPressTab(key)}

                style={s.tabItem}
              >

                <View
                  style={[
                    s.tabIcon,
                    selected && s.activePill,
                  ]}
                >

                  <Ionicons

                    name={
                      selected
                        ? activeIcon
                        : icon
                    }

                    size={23}

                    color={
                      selected
                        ? GOLD
                        : '#E5E5E5'
                    }

                  />

                </View>

              </Pressable>
            );
          }
        )}

      </View>

    </View>
  );
}


// ======================================================
// MAIN APPLICATION
// ======================================================

function Main() {

  const bot = useRef(null);

  const [phase, setPhase] = useState('boot');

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

  const [now, setNow] = useState(new Date());

  dataRef.current = data;


  // UPDATE APPLICATION CLOCK

  useEffect(() => {

    const t = setInterval(
      () => setNow(new Date()),
      30000
    );

    return () => clearInterval(t);

  }, []);


  // SYNCHRONIZATION

  const sync = useCallback((c, mode = 'sync') => {

    if (active.current || !c) return;

    if (!bot.current) {

      setError(
        'Sync engine is not ready. Try again.'
      );

      return;
    }

    mode = needsFresh.current
      ? 'fresh'
      : mode;

    active.current = true;

    baseline.current = mode === 'fresh'
      ? null
      : dataRef.current;

    setSyncing(true);

    setError('');

    bot.current.start(c, mode);

  }, []);


  // BIOMETRIC AUTHENTICATION

  const unlock = useCallback(async (c) => {

    const hasHardware =
      await LocalAuthentication.hasHardwareAsync();

    const enrolled =
      hasHardware &&
      await LocalAuthentication.isEnrolledAsync();

    if (enrolled) {

      const res =
        await LocalAuthentication.authenticateAsync({

          promptMessage: 'Unlock Nova',

        });

      if (!res.success) return false;
    }

    setPhase('app');

    sync(c);

    return true;

  }, [sync]);


  // LOAD SAVED DATA

  useEffect(() => {

    (async () => {

      const [c, d, t] = await Promise.all([

        loadCreds(),
        loadData(),
        loadTarget(),

      ]);

      dataRef.current = d;

      setData(d);

      setTargetState(t);

      if (!c) {

        setPhase('setup');

        return;
      }

      setCreds(c);

      setPhase('locked');

      unlock(c);

    })();

  }, [unlock]);


  // ACCOUNT SETUP

  const onSetup = async (id, password) => {

    const c = {
      id,
      password,
    };

    await saveCreds(id, password);

    if (creds && creds.id !== id) {

      dataRef.current = null;

      setData(null);

      await saveData(null);
    }

    setCreds(c);

    setPhase('app');

    needsFresh.current = true;

    sync(c, 'fresh');
  };


  // PARTIAL ATTENDANCE RESPONSE

  const onCourses = (courses) => {

    setData(old => ({

      savedAt: old?.savedAt,

      courses: courses.map(c => ({

        ...c,

        logs:
          old?.courses?.find(
            o => o.code === c.code
          )?.logs || [],

      })),

      changes: old?.changes,

      timetable: old?.timetable,

      ttError: old?.ttError,

      studentName: old?.studentName,

    }));
  };


  // COMPLETED SYNCHRONIZATION

  const onDone = ({

    courses,
    failed,
    timetable,
    ttError,
    studentName,

  }) => {

    needsFresh.current = false;

    const previous = baseline.current;

    const merged = courses.map(c => ({

      ...c,

      logs: c.logsLoaded

        ? c.logs

        : previous?.courses?.find(
            o => o.code === c.code
          )?.logs || [],

    }));


    const fresh = {

      courses: merged,

      timetable: ttError
        ? previous?.timetable || []
        : timetable || [],

      ttError: ttError || '',

      savedAt: new Date().toISOString(),

      changes: changesSince(
        previous?.courses,
        merged
      ),

      // Save the actual fetched student name.

      studentName:
        studentName?.trim() ||
        previous?.studentName ||
        '',

    };


    active.current = false;

    dataRef.current = fresh;

    setData(fresh);

    saveData(fresh);

    setSyncing(false);

    setStatus(

      failed

        ? `${failed} daily records did not load; saved records retained`

        : ttError

          ? 'Attendance updated; timetable unavailable'

          : 'Updated just now'

    );
  };


  // SYNC ERROR HANDLER

  const onError = (message) => {

    active.current = false;

    setData(baseline.current);

    setSyncing(false);

    setError(message);

  };


  // ATTENDANCE TARGET

  const setTarget = (v) => {

    setTargetState(v);

    saveTarget(v);

  };


  // FORGET ACCOUNT

  const forget = async () => {

    bot.current?.cancel();

    active.current = false;

    baseline.current = null;

    dataRef.current = null;

    setSyncing(false);

    setError('');

    await forgetAll();

    setCreds(null);

    setData(null);

    setTab('home');

    setOpen(null);

    setPhase('setup');

  };


  const saved = data?.savedAt

    ? new Date(data.savedAt).toLocaleString()

    : '';


  // NO HARDCODED STUDENT NAME

  const studentName =
    data?.studentName || 'Student';


  // ====================================================
  // APPLICATION UI
  // ====================================================

  return (

    <Background>

      <SafeAreaView style={{ flex: 1 }}>

        {phase === 'boot' && (

          <View style={s.center}>

            <ActivityIndicator color={GOLD} />

          </View>

        )}


        {phase === 'setup' && (

          <Setup
            onSubmit={onSetup}
            error={error}
          />

        )}


        {phase === 'locked' && (

          <View style={s.center}>

            <Text style={s.brand}>
              nova
            </Text>

            <Btn
              title="UNLOCK"

              onPress={() =>
                creds && unlock(creds)
              }

              style={{
                marginTop: 28,
                width: 200,
              }}
            />

          </View>

        )}


        {phase === 'app' && (

          !data ? (

            <View style={{ flex: 1 }}>

              <Awakening
                text={
                  error ||
                  status ||
                  'Waking up…'
                }
              />

              {!!error && (

                <Btn
                  title="Try again"

                  onPress={() => sync(creds)}

                  style={s.retry}
                />

              )}

              {!!error && (

                <Btn
                  title="Use a different ID"

                  soft

                  onPress={forget}

                  style={s.retry}
                />

              )}

            </View>

          ) : (

            <View style={{ flex: 1 }}>


              {/* STUDENT HEADER */}

              <View style={s.header}>

                <View style={{ flex: 1 }}>

                  <Text
                    style={s.studentName}
                    numberOfLines={2}
                  >

                    {studentName}

                  </Text>

                  <Text style={s.studentSub}>

                    {creds?.id || 'Student'}

                  </Text>

                </View>


                <Pressable

                  accessibilityLabel="Refresh attendance"

                  onPress={() =>

                    !syncing &&
                    creds &&
                    sync(creds)

                  }

                >

                  <Pill

                    color={

                      error

                        ? '#FF5A5F'

                        : syncing

                          ? GOLD

                          : '#4FCC4F'

                    }

                    text={

                      error

                        ? 'Retry sync'

                        : syncing

                          ? 'Updating…'

                          : 'Refresh'

                    }

                  />

                </Pressable>

              </View>


              {!!(error || syncing) && (

                <Text

                  style={[
                    s.line,

                    error && {
                      color: '#FF5A5F',
                    },

                  ]}

                  numberOfLines={2}

                >

                  {error ||
                    `${status} · showing saved ${saved}`}

                </Text>

              )}


              {/* SCREEN CONTENT */}

              <View
                style={{
                  flex: 1,
                  paddingBottom: 100,
                }}
              >

                {tab === 'home' && (

                  <Home

                    data={data}

                    target={target}

                    now={now}

                    onOpen={code => {

                      setOpen(code);

                      setTab('subjects');

                    }}

                    goSchedule={() =>
                      setTab('schedule')
                    }

                    onForget={forget}

                  />

                )}


                {tab === 'schedule' && (

                  <Schedule

                    data={data}

                    now={now}

                  />

                )}


                {tab === 'subjects' && (

                  <Subjects

                    data={data}

                    target={target}

                    open={open}

                    setOpen={setOpen}

                  />

                )}


                {tab === 'bunk' && (

                  <Bunk

                    data={data}

                    target={target}

                    setTarget={setTarget}

                  />

                )}


                {tab === 'profile' && (

                  <Profile

                    studentName={studentName}

                    studentId={creds?.id || ''}

                    savedAt={saved}

                    onForget={forget}

                  />

                )}

              </View>


              {/* FLOATING NAVIGATION */}

              <FloatingTabBar

                tab={tab}

                setTab={setTab}

              />

            </View>

          )

        )}

      </SafeAreaView>


      {/* BACKGROUND EXTRACTION ENGINE */}

      <AmizoneBot

        ref={bot}

        onStatus={setStatus}

        onCourses={onCourses}

        onDone={onDone}

        onError={onError}

      />

      <StatusBar style="light" />

    </Background>
  );
}


// ======================================================
// APPLICATION ENTRY POINT
// ======================================================

export default function App() {

  return (

    <SafeAreaProvider>

      <Main />

    </SafeAreaProvider>

  );
}


// ======================================================
// STYLES
// ======================================================

const s = StyleSheet.create({

  center: {

    flex: 1,

    alignItems: 'center',

    justifyContent: 'center',

  },


  brand: {

    color: '#FFFFFF',

    fontSize: 80,

    fontWeight: '900',

    letterSpacing: -3,

  },


  header: {

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 22,

    paddingTop: 8,

    paddingBottom: 4,

    gap: 12,

  },


  studentName: {

    color: '#FFFFFF',

    fontSize: 25,

    fontWeight: '800',

    letterSpacing: -0.6,

  },


  studentSub: {

    color: '#E5E5E5',

    fontSize: 12,

    marginTop: 2,

  },


  line: {

    color: '#E5E5E5',

    fontSize: 11,

    paddingHorizontal: 22,

    paddingBottom: 6,

  },


  // FLOATING TAB BAR

  tabWrap: {

    position: 'absolute',

    left: 18,

    right: 18,

    bottom: 18,

  },


  tabBar: {

    flexDirection: 'row',

    alignItems: 'center',

    padding: 8,

    borderRadius: 36,

    backgroundColor: 'rgba(20,33,61,0.94)',

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.24)',

  },


  tabItem: {

    flex: 1,

    alignItems: 'center',

    justifyContent: 'center',

  },


  tabIcon: {

    height: 46,

    width: '94%',

    borderRadius: 26,

    alignItems: 'center',

    justifyContent: 'center',

  },


  activePill: {

    backgroundColor: 'rgba(255,255,255,0.16)',

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.3)',

  },


  retry: {

    marginHorizontal: 40,

    marginBottom: 12,

  },

});