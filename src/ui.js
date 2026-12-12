
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import * as Haptics from 'expo-haptics';

import { Ionicons } from '@expo/vector-icons';

import { useFonts } from 'expo-font';

import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

import { LinearGradient } from 'expo-linear-gradient';

import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgGradient,
  Stop,
} from 'react-native-svg';

import {
  F,
  R,
  M,
  shadow,
} from './theme';

import { useTheme } from './ThemeContext';

// ======================================================
// FONT LOADING
// ======================================================

export function useNovaFonts() {

  return useFonts({

    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,

  });

}

// ======================================================
// REACTIVE STYLES
// ======================================================

function useUIStyles() {

  const {
    colors,
    isDark,
  } = useTheme();

  return useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

}

// ======================================================
// REDUCED MOTION
// ======================================================

export function useReducedMotion() {

  const [reduced, setReduced] =
    useState(false);

  useEffect(() => {

    let active = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then(value => {

        if (active) {
          setReduced(value);
        }

      })
      .catch(() => {});

    const listener =
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        setReduced
      );

    return () => {

      active = false;

      listener.remove();

    };

  }, []);

  return reduced;

}

// ======================================================
// HAPTIC ENGINE
// ======================================================

export const haptic = {

  selection() {

    return Haptics.selectionAsync()
      .catch(() => {});

  },

  light() {

    return Haptics.impactAsync(
      Haptics.ImpactFeedbackStyle.Light
    ).catch(() => {});

  },

  medium() {

    return Haptics.impactAsync(
      Haptics.ImpactFeedbackStyle.Medium
    ).catch(() => {});

  },

  soft() {

    return Haptics.impactAsync(
      Haptics.ImpactFeedbackStyle.Soft
    ).catch(() => {});

  },

  success() {

    return Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    ).catch(() => {});

  },

  warning() {

    return Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Warning
    ).catch(() => {});

  },

  error() {

    return Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Error
    ).catch(() => {});

  },

};

// ======================================================
// TYPOGRAPHY
// ======================================================

const FONT_WEIGHTS = {

  regular: F.regular,
  medium: F.medium,
  semibold: F.semibold,
  bold: F.bold,
  extraBold: F.extraBold,

};

export function NovaText({

  children,

  size = 15,

  weight = 'medium',

  color,

  style,

  ...props

}) {

  const { colors: C } = useTheme();

  return (

    <Text

      {...props}

      style={[

        {
          fontFamily:
            FONT_WEIGHTS[weight] || F.medium,

          fontSize: size,

          color: color ?? C.text,
        },

        style,

      ]}

    >

      {children}

    </Text>

  );

}

// ======================================================
// GLOBAL BACKGROUND
// ======================================================

export function Background({ children }) {

  const {
    gradients: G,
    isDark,
  } = useTheme();

  const s = useUIStyles();

  return (

    <View style={s.background}>

      <LinearGradient

        colors={G.background}

        start={{ x: 0, y: 0 }}

        end={{ x: 1, y: 1 }}

        style={StyleSheet.absoluteFill}

      />

      {!isDark && (

        <>

          <View

            pointerEvents="none"

            style={s.decorativeTop}

          />

          <View

            pointerEvents="none"

            style={s.decorativeBottom}

          />

        </>

      )}

      {children}

    </View>

  );

}

// ======================================================
// ANIMATED PRESSABLE
// ======================================================

export function MotionPressable({

  children,

  onPress,

  style,

  disabled = false,

  feedback = 'light',

  scaleTo = 0.97,

  ...props

}) {

  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const reduced = useReducedMotion();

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

  useEffect(() => {

    return () => scale.stopAnimation();

  }, [scale]);

  return (

    <Animated.View

      style={[

        style,

        {
          transform: [{ scale }],
          opacity: disabled ? 0.5 : 1,
        },

      ]}

    >

      <Pressable

        {...props}

        disabled={disabled}

        onPressIn={() => animate(scaleTo)}

        onPressOut={() => animate(1)}

        onPress={() => {

          if (feedback && haptic[feedback]) {

            haptic[feedback]();

          }

          onPress?.();

        }}

      >

        {children}

      </Pressable>

    </Animated.View>

  );

}

// ======================================================
// PANEL
// ======================================================

export function Panel({

  children,

  style,

  color,

  onPress,

}) {

  const s = useUIStyles();

  const panelStyle = [

    s.panel,

    color && {
      borderColor: color,
    },

    style,

  ];

  if (onPress) {

    return (

      <MotionPressable onPress={onPress}>

        <View style={panelStyle}>

          {children}

        </View>

      </MotionPressable>

    );

  }

  return (

    <View style={panelStyle}>

      {children}

    </View>

  );

}

// ======================================================
// GRADIENT CARD
// ======================================================

export function GradientCard({

  children,

  colors,

  style,

  onPress,

}) {

  const { gradients: G } = useTheme();

  const s = useUIStyles();

  const content = (

    <LinearGradient

      colors={colors ?? G.primary}

      start={{ x: 0, y: 0 }}

      end={{ x: 1, y: 1 }}

      style={[
        s.gradientCard,
        style,
      ]}

    >

      {children}

    </LinearGradient>

  );

  return onPress ? (

    <MotionPressable

      onPress={onPress}

      feedback="light"

    >

      {content}

    </MotionPressable>

  ) : content;

}

// ======================================================
// LABEL
// ======================================================

export function Label({

  children,

  color,

  style,

}) {

  const { colors: C } = useTheme();

  return (

    <NovaText

      size={12}

      weight="semibold"

      color={color ?? C.muted}

      style={[

        {
          letterSpacing: 0.1,
        },

        style,

      ]}

    >

      {children}

    </NovaText>

  );

}

// ======================================================
// BUTTON
// ======================================================

export function Btn({

  title,

  onPress,

  soft = false,

  disabled = false,

  style,

}) {

  const {
    colors: C,
    gradients: G,
  } = useTheme();

  const s = useUIStyles();

  return (

    <MotionPressable

      accessibilityRole="button"

      onPress={onPress}

      disabled={disabled}

      feedback="light"

      style={style}

    >

      {soft ? (

        <View style={[s.btn, s.btnSoft]}>

          <NovaText

            weight="semibold"

            color={C.text}

          >

            {title}

          </NovaText>

        </View>

      ) : (

        <LinearGradient

          colors={G.primary}

          start={{ x: 0, y: 0 }}

          end={{ x: 1, y: 1 }}

          style={s.btn}

        >

          <NovaText

            weight="semibold"

            color="#FFFFFF"

          >

            {title}

          </NovaText>

        </LinearGradient>

      )}

    </MotionPressable>

  );

}

// ======================================================
// ANIMATED PROGRESS BAR
// ======================================================

export function Bar({

  value = 0,

  color,

  target,

}) {

  const { colors: C } = useTheme();

  const s = useUIStyles();

  const progress = useRef(
    new Animated.Value(0)
  ).current;

  const reduced = useReducedMotion();

  const safeValue = Math.min(

    100,

    Math.max(0, Number(value) || 0)

  );

  useEffect(() => {

    if (reduced) {

      progress.setValue(safeValue);

      return;

    }

    const animation = Animated.timing(

      progress,

      {

        toValue: safeValue,

        duration: 650,

        easing: Easing.out(Easing.cubic),

        useNativeDriver: false,

      }

    );

    animation.start();

    return () => animation.stop();

  }, [safeValue, reduced, progress]);

  const width = progress.interpolate({

    inputRange: [0, 100],

    outputRange: ['0%', '100%'],

    extrapolate: 'clamp',

  });

  const safeTarget = Math.min(

    100,

    Math.max(0, Number(target) || 0)

  );

  return (

    <View

      style={s.track}

      accessibilityRole="progressbar"

      accessibilityValue={{

        min: 0,

        max: 100,

        now: safeValue,

      }}

    >

      <Animated.View

        style={[

          s.fill,

          {

            width,

            backgroundColor:
              color ?? C.primary,

          },

        ]}

      />

      {target != null && (

        <View

          style={[

            s.tick,

            {
              left: `${safeTarget}%`,
            },

          ]}

        />

      )}

    </View>

  );

}

// ======================================================
// ANIMATED ATTENDANCE RING
// ======================================================

const AnimatedCircle =
  Animated.createAnimatedComponent(Circle);

export function AttendanceRing({

  value = 0,

  size = 130,

  thickness = 11,

  color,

  children,

}) {

  const { colors: C } = useTheme();

  const radius = (size - thickness) / 2;

  const circumference =
    2 * Math.PI * radius;

  const center = size / 2;

  const progress = useRef(
    new Animated.Value(0)
  ).current;

  const reduced = useReducedMotion();

  const safeValue = Math.min(

    100,

    Math.max(0, Number(value) || 0)

  );

  useEffect(() => {

    if (reduced) {

      progress.setValue(safeValue);

      return;

    }

    const animation = Animated.timing(

      progress,

      {

        toValue: safeValue,

        duration: 850,

        easing: Easing.out(Easing.cubic),

        useNativeDriver: false,

      }

    );

    animation.start();

    return () => animation.stop();

  }, [safeValue, reduced, progress]);

  const offset = progress.interpolate({

    inputRange: [0, 100],

    outputRange: [circumference, 0],

    extrapolate: 'clamp',

  });

  return (

    <View

      style={{

        width: size,

        height: size,

        alignItems: 'center',

        justifyContent: 'center',

      }}

    >

      <Svg

        width={size}

        height={size}

        style={StyleSheet.absoluteFill}

      >

        <Circle

          cx={center}

          cy={center}

          r={radius}

          stroke={C.track}

          strokeWidth={thickness}

          fill="none"

        />

        <AnimatedCircle

          cx={center}

          cy={center}

          r={radius}

          stroke={color ?? C.primary}

          strokeWidth={thickness}

          fill="none"

          strokeLinecap="round"

          strokeDasharray={[
            circumference,
            circumference,
          ]}

          strokeDashoffset={offset}

          rotation={-90}

          originX={center}

          originY={center}

        />

      </Svg>

      {children}

    </View>

  );

}

// ======================================================
// ANIMATED NUMBER
// ======================================================

export function CountUp({

  value = 0,

  decimals = 0,

  suffix = '',

  duration = 650,

  color,

  size = 36,

  style,

}) {

  const { colors: C } = useTheme();

  const numericValue =
    Number(value) || 0;

  const [display, setDisplay] =
    useState(0);

  const counter = useRef(
    new Animated.Value(0)
  ).current;

  const reduced = useReducedMotion();

  useEffect(() => {

    const listener = counter.addListener(

      ({ value: current }) => {

        setDisplay(current);

      }

    );

    return () => {

      counter.removeListener(listener);

    };

  }, [counter]);

  useEffect(() => {

    if (reduced) {

      counter.setValue(numericValue);

      setDisplay(numericValue);

      return;

    }

    const animation = Animated.timing(

      counter,

      {

        toValue: numericValue,

        duration,

        easing: Easing.out(Easing.cubic),

        useNativeDriver: false,

      }

    );

    animation.start();

    return () => animation.stop();

  }, [
    numericValue,
    duration,
    reduced,
    counter,
  ]);

  return (

    <NovaText

      size={size}

      weight="bold"

      color={color ?? C.text}

      style={[

        {

          letterSpacing: -1.3,

          fontVariant: ['tabular-nums'],

        },

        style,

      ]}

    >

      {display.toFixed(decimals)}{suffix}

    </NovaText>

  );

}

// ======================================================
// STATUS PILL
// ======================================================

export function Pill({

  text,

  color,

  style,

}) {

  const { colors: C } = useTheme();

  const s = useUIStyles();

  return (

    <View

      style={[

        s.pill,

        style,

      ]}

    >

      <NovaText

        size={12}

        weight="semibold"

        color={color ?? C.muted}

      >

        {text}

      </NovaText>

    </View>

  );

}

// ======================================================
// STATISTIC
// ======================================================

export function Stat({

  label,

  value,

  color,

}) {

  const { colors: C } = useTheme();

  return (

    <View style={{ flex: 1 }}>

      <NovaText

        size={30}

        weight="bold"

        color={color ?? C.text}

        style={{

          letterSpacing: -1,

          fontVariant: ['tabular-nums'],

        }}

      >

        {value}

      </NovaText>

      <NovaText

        size={12}

        color={C.muted}

        style={{ marginTop: 5 }}

      >

        {label}

      </NovaText>

    </View>

  );

}

// ======================================================
// SCREEN ENTRY ANIMATION
// ======================================================

export function FadeIn({

  children,

  delay = 0,

  style,

}) {

  const progress = useRef(
    new Animated.Value(0)
  ).current;

  const reduced = useReducedMotion();

  useEffect(() => {

    if (reduced) {

      progress.setValue(1);

      return;

    }

    const animation = Animated.timing(

      progress,

      {

        toValue: 1,

        delay,

        duration: 320,

        easing: Easing.out(Easing.cubic),

        useNativeDriver: true,

      }

    );

    animation.start();

    return () => animation.stop();

  }, [progress, reduced, delay]);

  const translateY = progress.interpolate({

    inputRange: [0, 1],

    outputRange: [12, 0],

  });

  return (

    <Animated.View

      style={[

        style,

        {

          opacity: progress,

          transform: [{ translateY }],

        },

      ]}

    >

      {children}

    </Animated.View>

  );

}

// ======================================================
// DARK MODE TOGGLE
// Ready to place inside the Profile screen.
// ======================================================

export function AppearanceToggle({

  style,

}) {

  const {

    colors: C,

    isDark,

    preference,

    ready,

    storageError,

    setAppearance,

    followSystem,

  } = useTheme();

  const s = useUIStyles();

  return (

    <View style={[s.appearanceCard, style]}>

      <View style={s.appearanceRow}>

        <View style={s.appearanceIcon}>

          <Ionicons

            name={
              isDark
                ? 'moon-outline'
                : 'sunny-outline'
            }

            size={22}

            color={C.primary}

          />

        </View>

        <View style={s.appearanceInfo}>

          <NovaText

            size={15}

            weight="semibold"

          >

            Dark mode

          </NovaText>

          <NovaText

            size={12}

            color={C.muted}

          >

            {isDark
              ? 'Dark appearance enabled'
              : 'Light appearance enabled'}

          </NovaText>

        </View>

        <Switch

          accessibilityLabel="Dark mode"

          disabled={!ready}

          value={isDark}

          onValueChange={value => {

            haptic.selection();

            setAppearance(
              value ? 'dark' : 'light'
            );

          }}

          trackColor={{

            false: C.switchTrack,

            true: C.switchActive,

          }}

          thumbColor={C.switchThumb}

          ios_backgroundColor={C.switchTrack}

        />

      </View>

      <View style={s.appearanceDivider} />

      <Pressable

        accessibilityRole="radio"

        accessibilityState={{

          checked: preference === 'system',

          disabled: !ready,

        }}

        disabled={!ready}

        onPress={() => {

          haptic.selection();

          followSystem();

        }}

        style={s.systemRow}

      >

        <View style={s.appearanceIcon}>

          <Ionicons

            name="phone-portrait-outline"

            size={21}

            color={C.primary}

          />

        </View>

        <View style={s.appearanceInfo}>

          <NovaText

            size={14}

            weight="semibold"

          >

            System appearance

          </NovaText>

          <NovaText

            size={11}

            color={C.muted}

          >

            Match your device settings

          </NovaText>

        </View>

        <Ionicons

          name={

            preference === 'system'

              ? 'checkmark-circle'

              : 'ellipse-outline'

          }

          color={

            preference === 'system'

              ? C.primary

              : C.muted

          }

          size={23}

        />

      </Pressable>

      {!!storageError && (

        <NovaText

          size={11}

          color={C.red}

          style={{ marginTop: 8 }}

        >

          {storageError}

        </NovaText>

      )}

    </View>

  );

}

// ======================================================
// NOVA LOADING EXPERIENCE
// ======================================================

export function Awakening({

  text = 'Getting things ready…',

}) {

  const { colors: C } = useTheme();

  const s = useUIStyles();

  const rotation = useRef(
    new Animated.Value(0)
  ).current;

  const breathing = useRef(
    new Animated.Value(0)
  ).current;

  const reduced = useReducedMotion();

  useEffect(() => {

    if (reduced) {

      rotation.setValue(0);

      breathing.setValue(0);

      return;

    }

    const spin = Animated.loop(

      Animated.timing(rotation, {

        toValue: 1,

        duration: 2200,

        easing: Easing.linear,

        useNativeDriver: true,

        isInteraction: false,

      })

    );

    const pulse = Animated.loop(

      Animated.sequence([

        Animated.timing(breathing, {

          toValue: 1,

          duration: 1200,

          useNativeDriver: true,

          isInteraction: false,

        }),

        Animated.timing(breathing, {

          toValue: 0,

          duration: 1200,

          useNativeDriver: true,

          isInteraction: false,

        }),

      ])

    );

    spin.start();

    pulse.start();

    return () => {

      spin.stop();

      pulse.stop();

    };

  }, [rotation, breathing, reduced]);

  const rotate = rotation.interpolate({

    inputRange: [0, 1],

    outputRange: ['0deg', '360deg'],

  });

  const scale = breathing.interpolate({

    inputRange: [0, 1],

    outputRange: [1, 1.06],

  });

  return (

    <View style={s.loadingContainer}>

      <Animated.View

        style={[

          s.loadingIcon,

          {
            transform: [{ scale }],
          },

        ]}

      >

        <Animated.View

          style={[

            StyleSheet.absoluteFill,

            {
              transform: [{ rotate }],
            },

          ]}

        >

          <Svg width={132} height={132}>

            <Defs>

              <SvgGradient id="novaLoader">

                <Stop

                  offset="0"

                  stopColor={C.lavenderDeep}

                />

                <Stop

                  offset="1"

                  stopColor={C.primary}

                />

              </SvgGradient>

            </Defs>

            <Circle

              cx={66}

              cy={66}

              r={58}

              stroke={C.track}

              strokeWidth={5}

              fill="none"

            />

            <Circle

              cx={66}

              cy={66}

              r={58}

              stroke="url(#novaLoader)"

              strokeWidth={5}

              fill="none"

              strokeLinecap="round"

              strokeDasharray="135 230"

            />

          </Svg>

        </Animated.View>

        <NovaText

          size={34}

          weight="extraBold"

          color={C.primary}

        >

          n.

        </NovaText>

      </Animated.View>

      <NovaText

        size={34}

        weight="bold"

        style={{ letterSpacing: -1.8 }}

      >

        Nova.

      </NovaText>

      <NovaText

        color={C.muted}

        size={14}

        style={s.loadingText}

      >

        {text}

      </NovaText>

    </View>

  );

}

// ======================================================
// REACTIVE STYLE FACTORY
// ======================================================

function createStyles(C, isDark) {

  return StyleSheet.create({

    background: {

      flex: 1,

      backgroundColor: C.bg,

      overflow: 'hidden',

    },

    decorativeTop: {

      position: 'absolute',

      width: 310,

      height: 310,

      borderRadius: 155,

      backgroundColor: '#E1DBFF',

      opacity: 0.48,

      top: -180,

      right: -90,

    },

    decorativeBottom: {

      position: 'absolute',

      width: 280,

      height: 280,

      borderRadius: 140,

      backgroundColor: '#ECE8FF',

      bottom: -180,

      left: -120,

    },

    panel: {

      backgroundColor: C.panel,

      borderColor: C.line,

      borderWidth: 1,

      borderRadius: R.card,

      padding: 20,

      ...shadow(1, isDark),

    },

    gradientCard: {

      borderRadius: R.card,

      padding: 20,

      overflow: 'hidden',

    },

    btn: {

      minHeight: 54,

      borderRadius: R.pill,

      paddingVertical: 16,

      paddingHorizontal: 22,

      alignItems: 'center',

      justifyContent: 'center',

    },

    btnSoft: {

      backgroundColor: C.lavender,

      borderWidth: 1,

      borderColor: C.line,

    },

    track: {

      height: 7,

      borderRadius: R.pill,

      backgroundColor: C.track,

      overflow: 'visible',

    },

    fill: {

      height: 7,

      borderRadius: R.pill,

    },

    tick: {

      position: 'absolute',

      top: -3,

      width: 2,

      height: 13,

      borderRadius: 1,

      backgroundColor: C.text,

      opacity: 0.55,

    },

    pill: {

      backgroundColor: C.lavenderSoft,

      borderRadius: R.pill,

      paddingHorizontal: 13,

      paddingVertical: 7,

      alignSelf: 'flex-start',

    },

    loadingContainer: {

      flex: 1,

      alignItems: 'center',

      justifyContent: 'center',

      gap: 16,

      paddingHorizontal: 32,

    },

    loadingIcon: {

      width: 132,

      height: 132,

      alignItems: 'center',

      justifyContent: 'center',

      marginBottom: 12,

    },

    loadingText: {

      textAlign: 'center',

      lineHeight: 23,

    },

    // ==================================================
    // APPEARANCE SETTINGS
    // ==================================================

    appearanceCard: {

      backgroundColor: C.surface,

      borderColor: C.line,

      borderWidth: 1,

      borderRadius: R.large,

      paddingHorizontal: 15,

      paddingVertical: 8,

    },

    appearanceRow: {

      flexDirection: 'row',

      alignItems: 'center',

      minHeight: 70,

      gap: 12,

    },

    appearanceIcon: {

      width: 40,

      height: 40,

      borderRadius: 13,

      backgroundColor: C.primarySoft,

      alignItems: 'center',

      justifyContent: 'center',

    },

    appearanceInfo: {

      flex: 1,

      gap: 5,

    },

    appearanceDivider: {

      height: StyleSheet.hairlineWidth,

      backgroundColor: C.divider,

      marginLeft: 52,

    },

    systemRow: {

      flexDirection: 'row',

      alignItems: 'center',

      minHeight: 68,

      gap: 12,

    },

  });

}
