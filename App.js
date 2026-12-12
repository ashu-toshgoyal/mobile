
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import * as LocalAuthentication from 'expo-local-authentication';
import { StatusBar } from 'expo-status-bar';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import AmizoneBot from './src/AmizoneBot';

import Bunk from './src/screens/Bunk';
import Home from './src/screens/Home';
import Schedule from './src/screens/Schedule';
import Setup from './src/screens/Setup';
import Subjects from './src/screens/Subjects';
import LMS from './src/screens/LMS';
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

import {
  R,
  M,
  shadow,
} from './src/theme';

import {
  ThemeProvider,
  useTheme,
} from './src/ThemeContext';

import {
  Awakening,
  Background,
  Btn,
  NovaText,
  MotionPressable,
  FadeIn,
  haptic,
  useNovaFonts,
  useReducedMotion,
} from './src/ui';

// ======================================================
// NAVIGATION CONFIGURATION
// ======================================================

function useAppStyles() {

  const {
    colors,
    isDark,
  } = useTheme();

  return useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

}

const TABS = [
  {
    key: 'home',
    label: 'Home',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  {
    key: 'schedule',
    label: 'Schedule',
    icon: 'calendar-outline',
    activeIcon: 'calendar',
  },
  {
    key: 'subjects',
    label: 'Subjects',
    icon: 'layers-outline',
    activeIcon: 'layers',
  },
  {
    key: 'bunk',
    label: 'Bunk',
    icon: 'stats-chart-outline',
    activeIcon: 'stats-chart',
  },
  {
    key: 'lms',
    label: 'LMS',
    icon: 'book-outline',
    activeIcon: 'book',
  },
  {
    key: 'profile',
    label: 'Profile',
    icon: 'person-outline',
    activeIcon: 'person',
  },
];

// ======================================================
// ANIMATED NAVIGATION ITEM
// ======================================================

function TabItem({
  item,
  selected,
  onPress,
}) {

  const { colors: C } = useTheme();

  const s = useAppStyles();

  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const reduced = useReducedMotion();

  useEffect(() => {
    return () => scale.stopAnimation();
  }, [scale]);

  function animate(toValue) {
    if (reduced) {
      scale.setValue(1);
      return;
    }

    Animated.spring(scale, {
      toValue,
      ...M.spring,
      useNativeDriver: true,
    }).start();
  }

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={item.label}
      accessibilityState={{ selected }}
      style={s.tabItem}
      onPressIn={() => animate(0.85)}
      onPressOut={() => animate(1)}
      onPress={onPress}
    >
      <Animated.View
        style={[
          s.tabIcon,
          {
            transform: [{ scale }],
          },
        ]}
      >
        <Ionicons
          name={
            selected
              ? item.activeIcon
              : item.icon
          }
          size={23}
          color={
            selected
              ? '#FFFFFF'
              : C.navInactive
          }
        />
      </Animated.View>
    </Pressable>
  );
}

// ======================================================
// ANIMATED FLOATING TAB BAR
// ======================================================

function FloatingTabBar({
  tab,
  setTab,
}) {

  const { gradients: G } = useTheme();

  const s = useAppStyles();

  const [width, setWidth] = useState(0);

  const position = useRef(
    new Animated.Value(0)
  ).current;

  const reduced = useReducedMotion();

  const index = Math.max(
    0,
    TABS.findIndex(item => item.key === tab)
  );

  const itemWidth = width / TABS.length;

  const indicatorWidth = Math.max(
    0,
    Math.min(54, itemWidth - 8)
  );

  const destination =
    index * itemWidth +
    (itemWidth - indicatorWidth) / 2;

  useEffect(() => {
    if (!width) return;

    if (reduced) {
      position.setValue(destination);
      return;
    }

    const animation = Animated.spring(
      position,
      {
        toValue: destination,
        ...M.spring,
        useNativeDriver: true,
      }
    );

    animation.start();

    return () => animation.stop();

  }, [
    destination,
    position,
    width,
    reduced,
  ]);

  return (
    <View style={s.tabWrap}>
      <View style={s.tabBar}>
        <View
          style={s.tabInner}
          onLayout={event => {
            setWidth(
              event.nativeEvent.layout.width
            );
          }}
        >
          {!!width && (
            <Animated.View
              pointerEvents="none"
              style={[
                s.activeIndicator,
                {
                  width: indicatorWidth,
                  transform: [
                    {
                      translateX: position,
                    },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={G.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={s.indicatorGradient}
              />
            </Animated.View>
          )}

          {TABS.map(item => (
            <TabItem
              key={item.key}
              item={item}
              selected={tab === item.key}
              onPress={() => {
                if (tab === item.key) return;

                haptic.selection();
                setTab(item.key);
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

// ======================================================
// REFRESH BUTTON
// ======================================================

function RefreshButton({
  syncing,
  error,
  onPress,
  disabled = false,
}) {

  const { colors: C } = useTheme();

  const s = useAppStyles();

  const rotation = useRef(
    new Animated.Value(0)
  ).current;

  const reduced = useReducedMotion();

  useEffect(() => {
    if (!syncing || reduced) {
      rotation.stopAnimation();
      rotation.setValue(0);
      return;
    }

    const spin = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1100,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      })
    );

    spin.start();

    return () => spin.stop();

  }, [
    syncing,
    rotation,
    reduced,
  ]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityLabel={
        error
          ? 'Retry synchronization'
          : 'Refresh attendance'
      }
      accessibilityState={{
        busy: syncing,
        disabled: syncing || disabled,
      }}
      disabled={syncing || disabled}
      onPress={onPress}
      feedback="light"
    >
      <View
        style={[
          s.headerButton,
          error && {
            backgroundColor: C.redSoft,
          },
          disabled && {
            opacity: 0.5,
          },
        ]}
      >
        <Animated.View
          style={{
            transform: [{ rotate }],
          }}
        >
          <Ionicons
            name="refresh-outline"
            size={22}
            color={
              error
                ? C.red
                : C.primary
            }
          />
        </Animated.View>
      </View>
    </MotionPressable>
  );
}

// ======================================================
// PROFILE INITIALS
// ======================================================

function getInitials(name) {
  const parts = String(
    name || 'Student'
  )
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return (
    parts
      .slice(0, 2)
      .map(part =>
        part.charAt(0).toUpperCase()
      )
      .join('') || 'S'
  );
}

// ======================================================
// APPLICATION HEADER
// ======================================================

function AppHeader({
  studentName,
  syncing,
  error,
  onRefresh,
  onProfile,
  refreshDisabled,
}) {

  const { colors: C } = useTheme();

  const s = useAppStyles();

  return (
    <View style={s.header}>
      <View style={{ flex: 1 }}>
        <NovaText
          size={33}
          weight="extraBold"
          style={s.logo}
        >
          Nova

          <NovaText
            size={33}
            weight="extraBold"
            color={C.primary}
          >
            .
          </NovaText>
        </NovaText>

        <NovaText
          size={12}
          color={C.muted}
        >
          Your academic companion
        </NovaText>
      </View>

      <RefreshButton
        syncing={syncing}
        error={error}
        onPress={onRefresh}
        disabled={refreshDisabled}
      />

      <MotionPressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        feedback="selection"
        onPress={onProfile}
      >
        <View style={s.avatar}>
          <NovaText
            color={C.primaryDark}
            size={16}
            weight="bold"
          >
            {getInitials(studentName)}
          </NovaText>
        </View>
      </MotionPressable>
    </View>
  );
}

// ======================================================
// SYNCHRONIZATION STATUS
// ======================================================

function SyncStatus({
  syncing,
  error,
  status,
  saved,
}) {

  const { colors: C } = useTheme();

  const s = useAppStyles();

  if (!syncing && !error) return null;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        s.syncStatus,
        error && {
          backgroundColor: C.redSoft,
        },
      ]}
    >
      {syncing && !error ? (
        <ActivityIndicator
          size="small"
          color={C.primary}
        />
      ) : (
        <Ionicons
          name="alert-circle-outline"
          color={C.red}
          size={18}
        />
      )}

      <View style={{ flex: 1 }}>
        <NovaText
          size={12}
          weight="semibold"
          color={
            error
              ? C.red
              : C.primaryDark
          }
        >
          {error ||
            status ||
            'Updating your academic data…'}
        </NovaText>

        {!!saved && (
          <NovaText
            size={10}
            color={C.muted}
            style={{ marginTop: 3 }}
          >
            Showing last saved data
          </NovaText>
        )}
      </View>
    </View>
  );
}

// ======================================================
// MAIN APPLICATION
// ======================================================

function Main() {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useAppStyles();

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

  const [now, setNow] = useState(new Date());

  // ====================================================
  // LMS STATE
  // ====================================================

  const [lmsData, setLMSData] = useState(null);

  const [lmsSyncing, setLMSSyncing] =
    useState(false);

  const [lmsError, setLMSError] = useState('');

  const [lmsStatus, setLMSStatus] = useState('');

  // ====================================================
  // SYNCHRONIZATION REFERENCES
  // ====================================================

  const baseline = useRef(null);

  const active = useRef(false);

  const activeMode = useRef(null);

  const needsFresh = useRef(false);

  const dataRef = useRef(null);

  dataRef.current = data;

  // ====================================================
  // APPLICATION CLOCK
  // ====================================================

  useEffect(() => {
    const timer = setInterval(
      () => setNow(new Date()),
      30000
    );

    return () => clearInterval(timer);
  }, []);

  // ====================================================
  // STATUS ROUTING
  // ====================================================

  const onBotStatus = message => {
    if (activeMode.current === 'lms') {
      setLMSStatus(message);
    } else {
      setStatus(message);
    }
  };

  // ====================================================
  // ATTENDANCE SYNCHRONIZATION
  // ====================================================

  const sync = useCallback((
    c,
    mode = 'sync'
  ) => {
    if (active.current || !c) return;

    if (!c.id || !c.password) {
      setError('Missing credentials.');
      return;
    }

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
    activeMode.current = 'attendance';

    baseline.current = mode === 'fresh'
      ? null
      : dataRef.current;

    setSyncing(true);
    setError('');

    setStatus('Connecting to Amizone…');

    try {
      bot.current.start(c, mode);
    } catch {
      active.current = false;
      activeMode.current = null;

      setSyncing(false);

      setError(
        'Could not start synchronization.'
      );
    }

  }, []);

  // ====================================================
  // LMS SYNCHRONIZATION
  // ====================================================

  const syncLMS = useCallback(() => {
    if (active.current || !creds) return;

    if (!creds.id || !creds.password) {
      setLMSError('Missing credentials.');
      return;
    }

    if (needsFresh.current) {
      setLMSError(
        'Complete attendance synchronization first.'
      );
      return;
    }

    if (!bot.current) {
      setLMSError(
        'LMS engine is not ready. Try again.'
      );
      return;
    }

    active.current = true;
    activeMode.current = 'lms';

    setLMSSyncing(true);
    setLMSError('');
    setLMSData(null);

    setLMSStatus('Connecting to LMS…');

    try {
      bot.current.start(creds, 'lms');
    } catch {
      active.current = false;
      activeMode.current = null;

      setLMSSyncing(false);
      setLMSStatus('');

      setLMSError(
        'Could not start LMS synchronization.'
      );
    }

  }, [creds]);

  // ====================================================
  // LMS SUCCESS HANDLER
  // ====================================================

  const onLMSDone = result => {
    if (activeMode.current !== 'lms') return;

    active.current = false;
    activeMode.current = null;

    setLMSSyncing(false);

    if (!result?.authenticated) {
      setLMSData(null);
      setLMSStatus('');

      setLMSError(
        'LMS authentication could not be verified.'
      );

      haptic.error();
      return;
    }

    setLMSData(result);
    setLMSError('');

    setLMSStatus(
      'LMS connected successfully.'
    );

    haptic.success();

    if (__DEV__) {
      console.log(
        '[NOVA LMS] Authentication successful'
      );
    }
  };

  // ====================================================
  // LMS ERROR HANDLER
  // ====================================================

  const onLMSError = message => {
    if (activeMode.current !== 'lms') return;

    active.current = false;
    activeMode.current = null;

    setLMSSyncing(false);
    setLMSData(null);
    setLMSStatus('');

    setLMSError(
      message || 'Could not connect to LMS.'
    );

    haptic.error();

    if (__DEV__) {
      console.log(
        '[NOVA LMS] Authentication failed'
      );
    }
  };

  // ====================================================
  // BIOMETRIC AUTHENTICATION
  // ====================================================

  const unlock = useCallback(async c => {
    const hasHardware =
      await LocalAuthentication.hasHardwareAsync();

    const enrolled =
      hasHardware &&
      await LocalAuthentication.isEnrolledAsync();

    if (enrolled) {
      const result =
        await LocalAuthentication.authenticateAsync({
          promptMessage: 'Unlock Nova',
        });

      if (!result.success) {
        return false;
      }

      haptic.success();
    }

    setPhase('app');
    sync(c);

    return true;

  }, [sync]);

  // ====================================================
  // LOAD SAVED DATA
  // ====================================================

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [c, d, t] = await Promise.all([
          loadCreds(),
          loadData(),
          loadTarget(),
        ]);

        if (cancelled) return;

        if (!c) {
          dataRef.current = null;
          setData(null);
          setTargetState(t);
          setPhase('setup');
          return;
        }

        dataRef.current = d;
        setData(d);
        setTargetState(t);
        setCreds(c);
        setPhase('locked');

        await unlock(c);

      } catch {
        if (cancelled) return;

        setError(
          'Could not load saved account data.'
        );

        setPhase('setup');
      }
    })();

    return () => {
      cancelled = true;
    };

  }, [unlock]);

  // ====================================================
  // ACCOUNT SETUP
  // ====================================================

  const onSetup = async (
    id,
    password
  ) => {
    // Cancel any previous synchronization job.

    bot.current?.cancel();

    active.current = false;
    activeMode.current = null;

    setSyncing(false);
    setError('');
    setStatus('');

    // Clear previous LMS state.

    setLMSData(null);
    setLMSSyncing(false);
    setLMSError('');
    setLMSStatus('');

    const c = {
      id,
      password,
    };

    try {
      await saveCreds(id, password);

      // Never carry academic data into a different account.

      if (!creds || creds.id !== id) {
        dataRef.current = null;
        baseline.current = null;

        setData(null);

        await saveData(null);
      }

      setCreds(c);
      setTab('home');
      setPhase('app');

      needsFresh.current = true;

      sync(c, 'fresh');

    } catch {
      setError('Could not save account.');
      setPhase('setup');
    }
  };

  // ====================================================
  // PARTIAL ATTENDANCE RESPONSE
  // ====================================================

  const onCourses = courses => {
    if (
      activeMode.current !== 'attendance'
    ) {
      return;
    }

    if (!Array.isArray(courses)) return;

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

  // ====================================================
  // COMPLETED ATTENDANCE SYNCHRONIZATION
  // ====================================================

  const onDone = ({
    courses,
    failed,
    timetable,
    ttError,
    studentName,
  }) => {
    if (
      activeMode.current !== 'attendance'
    ) {
      return;
    }

    if (!Array.isArray(courses)) {
      onError(
        'Invalid attendance response.'
      );
      return;
    }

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

      studentName:
        studentName?.trim() ||
        previous?.studentName ||
        '',
    };

    active.current = false;
    activeMode.current = null;

    dataRef.current = fresh;

    setData(fresh);

    Promise.resolve(saveData(fresh)).catch(() => {
      if (__DEV__) {
        console.warn(
          '[NOVA] Could not cache academic data'
        );
      }
    });

    setSyncing(false);
    setError('');

    setStatus(
      failed
        ? `${failed} daily records did not load; saved records retained`
        : ttError
          ? 'Attendance updated; timetable unavailable'
          : 'Updated just now'
    );

    if (failed || ttError) {
      haptic.warning();
    } else {
      haptic.success();
    }
  };

  // ====================================================
  // SYNCHRONIZATION ERROR
  // ====================================================

  const onError = message => {
    // Protect attendance data from LMS errors.

    if (activeMode.current === 'lms') {
      onLMSError(message);
      return;
    }

    if (
      activeMode.current !== 'attendance'
    ) {
      return;
    }

    active.current = false;
    activeMode.current = null;

    dataRef.current = baseline.current;

    setData(baseline.current);

    setSyncing(false);

    setError(
      message || 'Synchronization failed.'
    );

    haptic.error();
  };

  // ====================================================
  // ATTENDANCE TARGET
  // ====================================================

  const setTarget = value => {
    setTargetState(value);
    saveTarget(value);
  };

  // ====================================================
  // FORGET ACCOUNT
  // ====================================================

  const forget = async () => {
    bot.current?.cancel();

    active.current = false;
    activeMode.current = null;

    baseline.current = null;
    dataRef.current = null;

    needsFresh.current = true;

    // Clear attendance state.

    setSyncing(false);
    setError('');
    setStatus('');

    // Clear LMS state.

    setLMSData(null);
    setLMSSyncing(false);
    setLMSError('');
    setLMSStatus('');

    setCreds(null);
    setData(null);

    setTab('home');
    setOpen(null);

    setPhase('setup');

    try {
      await forgetAll();
    } catch {
      setError(
        'Could not clear all saved account data.'
      );
    }
  };

  // ====================================================
  // STUDENT INFORMATION
  // ====================================================

  const saved = data?.savedAt
    ? new Date(
        data.savedAt
      ).toLocaleString()
    : '';

  const studentName =
    data?.studentName || 'Student';

  // ====================================================
  // SCREEN SELECTION
  // ====================================================

  function renderScreen() {
    switch (tab) {
      case 'home':
        return (
          <Home
            data={data}
            target={target}
            now={now}
            onOpen={code => {
              setOpen(code);

              haptic.selection();

              setTab('subjects');
            }}
            goSchedule={() => {
              haptic.selection();

              setTab('schedule');
            }}
            onForget={forget}
          />
        );

      case 'schedule':
        return (
          <Schedule
            data={data}
            now={now}
          />
        );

      case 'subjects':
        return (
          <Subjects
            data={data}
            target={target}
            open={open}
            setOpen={setOpen}
          />
        );

      case 'bunk':
        return (
          <Bunk
            data={data}
            target={target}
            setTarget={setTarget}
          />
        );

      case 'lms':
        return (
          <LMS
            data={lmsData}
            syncing={lmsSyncing}
            status={lmsStatus}
            error={lmsError}
            disabled={syncing}
            onSync={syncLMS}
          />
        );

      case 'profile':
        return (
          <Profile
            studentName={studentName}
            studentId={creds?.id || ''}
            savedAt={saved}
            onForget={forget}
          />
        );

      default:
        return null;
    }
  }

  // ====================================================
  // APPLICATION UI
  // ====================================================

  return (
    <Background>
      <SafeAreaView style={s.safeArea}>

        {/* BOOT SCREEN */}

        {phase === 'boot' && (
          <Awakening
            text="Getting things ready…"
          />
        )}

        {/* ACCOUNT SETUP */}

        {phase === 'setup' && (
          <FadeIn style={{ flex: 1 }}>
            <Setup
              onSubmit={onSetup}
              error={error}
            />
          </FadeIn>
        )}

        {/* BIOMETRIC LOCK SCREEN */}

        {phase === 'locked' && (
          <View style={s.lockScreen}>

            <FadeIn>
              <View style={s.lockIcon}>
                <LinearGradient
                  colors={G.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={s.lockGradient}
                >
                  <NovaText
                    color="#FFFFFF"
                    size={44}
                    weight="extraBold"
                  >
                    n.
                  </NovaText>
                </LinearGradient>
              </View>
            </FadeIn>

            <FadeIn delay={100}>
              <NovaText
                size={42}
                weight="extraBold"
                style={s.lockBrand}
              >
                Nova.
              </NovaText>
            </FadeIn>

            <FadeIn delay={160}>
              <NovaText
                color={C.muted}
                size={15}
                style={s.lockSubtitle}
              >
                Your academic space.
              </NovaText>
            </FadeIn>

            <FadeIn
              delay={220}
              style={{
                width: '100%',
                maxWidth: 270,
                marginTop: 32,
              }}
            >
              <Btn
                title="Unlock Nova"
                onPress={() =>
                  creds && unlock(creds)
                }
              />
            </FadeIn>

            <NovaText
              color={C.muted}
              size={12}
              style={{ marginTop: 16 }}
            >
              Protected by your device
            </NovaText>

          </View>
        )}

        {/* MAIN APPLICATION */}

        {phase === 'app' && (
          !data ? (

            <View style={{ flex: 1 }}>
              <Awakening
                text={
                  error ||
                  status ||
                  'Preparing your academic space…'
                }
              />

              {!!error && (
                <View style={s.retryContainer}>
                  <Btn
                    title="Try again"
                    onPress={() =>
                      sync(creds)
                    }
                  />

                  <Btn
                    title="Use a different account"
                    soft
                    onPress={forget}
                  />
                </View>
              )}
            </View>

          ) : (

            <View style={s.appContainer}>

              {/* HOME HEADER */}

              {tab === 'home' && (
                <AppHeader
                  studentName={studentName}
                  syncing={syncing}
                  error={error}
                  refreshDisabled={lmsSyncing}
                  onRefresh={() => {
                    if (
                      !active.current &&
                      creds
                    ) {
                      sync(creds);
                    }
                  }}
                  onProfile={() =>
                    setTab('profile')
                  }
                />
              )}

              {/* ATTENDANCE SYNC STATUS */}

              <SyncStatus
                syncing={syncing}
                error={error}
                status={status}
                saved={saved}
              />

              {/* LMS SYNC STATUS */}

              {tab === 'lms' &&
                lmsSyncing && (
                  <SyncStatus
                    syncing={lmsSyncing}
                    error=""
                    status={lmsStatus}
                    saved=""
                  />
                )}

              {/* SCREEN TRANSITION */}

              <View style={s.screenContainer}>
                <FadeIn
                  key={tab}
                  style={{ flex: 1 }}
                >
                  {renderScreen()}
                </FadeIn>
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

      {/* AMIZONE AND LMS EXTRACTION ENGINE */}

      <AmizoneBot
        ref={bot}
        onStatus={onBotStatus}
        onCourses={onCourses}
        onDone={onDone}
        onError={onError}
        onLMSDone={onLMSDone}
        onLMSError={onLMSError}
      />

      <StatusBar style={isDark ? "light" : "dark"} />

    </Background>
  );
}

// ======================================================
// APPLICATION ENTRY POINT
// ======================================================

function ThemedApplication() {

  const {
    colors: C,
    isDark,
    ready,
  } = useTheme();

  const s = useAppStyles();

  const [fontsLoaded, fontError] =
    useNovaFonts();

  useEffect(() => {
    if (fontError) {
      console.warn(
        '[NOVA] Font loading failed:',
        fontError
      );
    }
  }, [fontError]);

  if (!ready || (!fontsLoaded && !fontError)) {
    return (
      <View style={s.fontLoading}>
        <ActivityIndicator
          color={C.primary}
          size="large"
        />

        <StatusBar style={isDark ? "light" : "dark"} />
      </View>
    );
  }

  return <Main />;

}

// ======================================================
// ROOT PROVIDERS
// ======================================================

export default function App() {

  return (

    <SafeAreaProvider>

      <ThemeProvider>

        <ThemedApplication />

      </ThemeProvider>

    </SafeAreaProvider>

  );

}

// ======================================================
// STYLES
// ======================================================

function createStyles(C, isDark) {

  return StyleSheet.create({

  safeArea: {
    flex: 1,
  },

  fontLoading: {
    flex: 1,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  appContainer: {
    flex: 1,
  },

  // ====================================================
  // HEADER
  // ====================================================

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 21,
    paddingTop: 7,
    paddingBottom: 15,
    gap: 10,
  },

  logo: {
    letterSpacing: -1.8,
  },

  headerButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow(1, isDark),
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: C.primarySoft,
    borderWidth: 1,
    borderColor: C.lavenderDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ====================================================
  // SYNCHRONIZATION STATUS
  // ====================================================

  syncStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: C.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: R.medium,
  },

  // ====================================================
  // SCREEN CONTENT
  // ====================================================

  screenContainer: {
    flex: 1,
    paddingBottom: 92,
  },

  // ====================================================
  // FLOATING NAVIGATION
  // ====================================================

  tabWrap: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 10,
    zIndex: 10,
  },

  tabBar: {
    backgroundColor: C.nav,
    borderRadius: 34,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 8,
    paddingVertical: 8,
    ...shadow(2, isDark),
  },

  tabInner: {
    flexDirection: 'row',
    position: 'relative',
    alignItems: 'center',
    height: 54,
  },

  tabItem: {
    flex: 1,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabIcon: {
    height: 48,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeIndicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 19,
    overflow: 'hidden',
  },

  indicatorGradient: {
    flex: 1,
    borderRadius: 19,
  },

  // ====================================================
  // LOCK SCREEN
  // ====================================================

  lockScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  lockIcon: {
    width: 92,
    height: 92,
    borderRadius: 28,
    marginBottom: 24,
    ...shadow(2, isDark),
  },

  lockGradient: {
    flex: 1,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  lockBrand: {
    letterSpacing: -2.5,
    textAlign: 'center',
  },

  lockSubtitle: {
    textAlign: 'center',
    marginTop: 8,
  },

  // ====================================================
  // ERROR ACTIONS
  // ====================================================

  retryContainer: {
    paddingHorizontal: 30,
    paddingBottom: 24,
    gap: 12,
  },

});

}
