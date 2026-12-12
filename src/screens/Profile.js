
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  Alert,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  R,
  M,
  shadow,
} from '../theme';

import { useTheme } from '../ThemeContext';

import {
  NovaText,
  MotionPressable,
  GradientCard,
  FadeIn,
  haptic,
  useReducedMotion,
  AppearanceToggle,
} from '../ui';


// ======================================================
// CREATOR CONFIGURATION
// ======================================================

function useProfileStyles() {

  const {
    colors,
    isDark,
  } = useTheme();

  return useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

}

const CREATORS = [
  {
    name: 'Manya Chugh',
    initials: 'MC',
    title: 'The Spark',
    description: 'Ideas, imagination & little details.',
    background: '#E9E5FF',
    avatar: '#CFC4FA',
    outer: '#DAD3FF',
    ink: '#5940CD',
    orbit: '#9B86E9',
    symbol: 'sparkles',
    particles: ['✦', '✧', '★', '✳', '✦', '•'],
    colors: [
      '#7054E8',
      '#B8A0FF',
      '#F294CE',
      '#E5B84A',
      '#9C79F4',
      '#FFFFFF',
    ],
  },
  {
    name: 'Ashutosh Goyal',
    initials: 'AG',
    title: 'The Engine',
    description: 'Code, curiosity & endless experiments.',
    background: '#EFF9D9',
    avatar: '#D4FA78',
    outer: '#E0F3AC',
    ink: '#405B16',
    orbit: '#91B144',
    symbol: 'flash',
    particles: ['ϟ', '⚡', '✦', '•', '✧', 'ϟ'],
    colors: [
      '#789638',
      '#D4FA78',
      '#B3D44D',
      '#F0BE45',
      '#7054E8',
      '#FFFFFF',
    ],
  },
];

const DARK_CREATOR_PALETTES = [

  {
    background: '#2B233D',
    avatar: '#473567',
    outer: '#382B50',
    ink: '#C1A9FF',
    orbit: '#9674E8',
  },

  {
    background: '#252E1D',
    avatar: '#3D4F27',
    outer: '#303C23',
    ink: '#D4FA78',
    orbit: '#91B144',
  },

];

const DARK_CREATORS = CREATORS.map(
  (creator, index) => ({

    ...creator,

    ...DARK_CREATOR_PALETTES[index],

  })
);

const PARTICLE_COUNT = 24;


// ======================================================
// HELPERS
// ======================================================

function getInitials(name) {
  const words = String(name || 'Student')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!words.length) return 'S';

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return (
    words[0][0] +
    words[words.length - 1][0]
  ).toUpperCase();
}

function maskId(id) {
  const value = String(id || '');

  if (!value) return 'Not available';

  if (value.length <= 3) {
    return '•'.repeat(value.length);
  }

  return (
    '•'.repeat(value.length - 3) +
    value.slice(-3)
  );
}

function formatSync(value) {
  if (!value) return 'Not synchronized yet';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}


// ======================================================
// ANIMATED STUDENT AVATAR
// ======================================================

function StudentAvatar({ name }) {

  const { colors: C } = useTheme();

  const s = useProfileStyles();

  const reduced = useReducedMotion();

  const scale = useRef(
    new Animated.Value(0.85)
  ).current;

  const opacity = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    if (reduced) {
      scale.setValue(1);
      opacity.setValue(1);
      return;
    }

    const animation = Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        ...M.softSpring,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [reduced, scale, opacity]);

  return (
    <Animated.View
      style={[
        s.avatarOuter,
        {
          opacity,
          transform: [{ scale }],
        },
      ]}
    >
      <View style={s.avatar}>
        <NovaText
          size={34}
          weight="extraBold"
          color={C.primaryDark}
          style={{ letterSpacing: -1.5 }}
        >
          {getInitials(name)}
        </NovaText>
      </View>
    </Animated.View>
  );
}


// ======================================================
// DIGITAL STUDENT PASS
// ======================================================

function StudentPass({ studentName, studentId }) {

  const {
    colors: C,
    gradients: G,
  } = useTheme();

  const s = useProfileStyles();

  const [revealed, setRevealed] = useState(false);

  function toggleId() {
    haptic.soft();
    setRevealed(previous => !previous);
  }

  return (
    <GradientCard colors={G.primary} style={s.studentPass}>

      <View pointerEvents="none" style={s.passOrbitLarge} />
      <View pointerEvents="none" style={s.passOrbitSmall} />

      <View style={s.between}>
        <NovaText
          size={26}
          weight="extraBold"
          color="#FFFFFF"
          style={{ letterSpacing: -1.2 }}
        >
          Nova.
        </NovaText>

        <View style={s.inline}>
          <Ionicons
            name="school-outline"
            size={14}
            color="#E9E5FF"
          />

          <NovaText
            size={9}
            weight="semibold"
            color="#E9E5FF"
            style={{ letterSpacing: 1 }}
          >
            STUDENT PASS
          </NovaText>
        </View>
      </View>

      <View style={s.identity}>
        <StudentAvatar name={studentName} />

        <NovaText
          size={23}
          weight="bold"
          color="#FFFFFF"
          style={s.studentName}
        >
          {studentName || 'Student'}
        </NovaText>

        <NovaText size={12} color="#E9E5FF">
          Student account
        </NovaText>
      </View>

      <View style={s.passDivider} />

      <View style={s.between}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <NovaText
            size={10}
            color="#E9E5FF"
            weight="semibold"
            style={{ letterSpacing: 1 }}
          >
            AMIZONE ID
          </NovaText>

          <View style={s.idRow}>
            <NovaText
              size={15}
              weight="bold"
              color="#FFFFFF"
              style={{ flexShrink: 1 }}
            >
              {revealed
                ? String(studentId || 'Not available')
                : maskId(studentId)}
            </NovaText>

            {!!studentId && (
              <MotionPressable
                feedback={false}
                scaleTo={0.88}
                onPress={toggleId}
                accessibilityRole="button"
                accessibilityLabel={
                  revealed
                    ? 'Hide Amizone ID'
                    : 'Reveal Amizone ID'
                }
              >
                <View style={s.revealButton}>
                  <Ionicons
                    name={
                      revealed
                        ? 'eye-off-outline'
                        : 'eye-outline'
                    }
                    color="#FFFFFF"
                    size={17}
                  />
                </View>
              </MotionPressable>
            )}
          </View>
        </View>

        <View style={s.localBadge}>
          <View style={s.localDot} />

          <NovaText
            size={10}
            weight="bold"
            color={C.limeDark}
          >
            Local profile
          </NovaText>
        </View>
      </View>
    </GradientCard>
  );
}


// ======================================================
// PARTICLE GENERATOR
// ======================================================

function createParticles(creator) {
  return Array.from(
    { length: PARTICLE_COUNT },
    (_, index) => {
      const angle =
        (index / PARTICLE_COUNT) * Math.PI * 2 +
        Math.random() * 0.5;

      const distance = 45 + Math.random() * 65;

      return {
        id: index,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        size: 10 + Math.random() * 13,
        rotation: Math.random() * 540 - 270,
        symbol:
          creator.particles[
            index % creator.particles.length
          ],
        color:
          creator.colors[
            index % creator.colors.length
          ],
      };
    }
  );
}


// ======================================================
// INDIVIDUAL CONFETTI PARTICLE
// ======================================================

function Particle({ particle, progress }) {

  const s = useProfileStyles();

  const translateX = progress.interpolate({
    inputRange: [0, 0.65, 1],
    outputRange: [
      0,
      particle.x,
      particle.x * 1.15,
    ],
    extrapolate: 'clamp',
  });

  const translateY = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [
      0,
      particle.y - 25,
      particle.y + 35,
    ],
    extrapolate: 'clamp',
  });

  const rotation = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [
      '0deg',
      `${particle.rotation}deg`,
    ],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.1, 0.65, 1],
    outputRange: [0, 1, 1, 0],
    extrapolate: 'clamp',
  });

  const scale = progress.interpolate({
    inputRange: [0, 0.15, 0.7, 1],
    outputRange: [0.2, 1.2, 1, 0.15],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        s.particle,
        {
          opacity,
          transform: [
            { translateX },
            { translateY },
            { rotate: rotation },
            { scale },
          ],
        },
      ]}
    >
      <NovaText
        size={particle.size}
        color={particle.color}
        weight="bold"
        style={{ textAlign: 'center' }}
      >
        {particle.symbol}
      </NovaText>
    </Animated.View>
  );
}


// ======================================================
// EXPANDING ENERGY SHOCKWAVE
// ======================================================

function Shockwave({ progress, color, second = false }) {

  const s = useProfileStyles();

  const scale = progress.interpolate({
    inputRange: second
      ? [0, 0.1, 0.7, 1]
      : [0, 0.5, 1],
    outputRange: second
      ? [0.6, 0.6, 2.2, 2.6]
      : [0.5, 1.7, 2.4],
    extrapolate: 'clamp',
  });

  const opacity = progress.interpolate({
    inputRange: second
      ? [0, 0.1, 0.25, 0.7, 1]
      : [0, 0.08, 0.55, 1],
    outputRange: second
      ? [0, 0, 0.55, 0, 0]
      : [0, 0.85, 0.15, 0],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        s.shockwave,
        {
          borderColor: color,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
}


// ======================================================
// INTERACTIVE CREATOR CARD
// ======================================================

function CreatorCard({ creator, index }) {

  const s = useProfileStyles();

  const reduced = useReducedMotion();

  const [particles, setParticles] = useState([]);
  const [burstId, setBurstId] = useState(0);

  const burst = useRef(
    new Animated.Value(0)
  ).current;

  const orbit = useRef(
    new Animated.Value(0)
  ).current;

  const pulse = useRef(
    new Animated.Value(0)
  ).current;

  const bounce = useRef(
    new Animated.Value(1)
  ).current;

  const activeAnimation = useRef(null);
  const burstToken = useRef(0);

  // Keep animation callbacks from old bursts
  // from affecting a new celebration.

  useEffect(() => {
    if (reduced) {
      orbit.setValue(0);
      pulse.setValue(0);
      return;
    }

    const orbitalAnimation = Animated.loop(
      Animated.timing(orbit, {
        toValue: 1,
        duration: index === 0 ? 12000 : 10000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const floatingAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    orbitalAnimation.start();
    floatingAnimation.start();

    return () => {
      orbitalAnimation.stop();
      floatingAnimation.stop();
    };
  }, [reduced, orbit, pulse, index]);

  useEffect(() => {
    return () => {
      burstToken.current += 1;
      activeAnimation.current?.stop();
    };
  }, []);

  const rotation = orbit.interpolate({
    inputRange: [0, 1],
    outputRange:
      index === 0
        ? ['-35deg', '325deg']
        : ['35deg', '-325deg'],
  });

  const floatingY = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
  });

  const glowOpacity = burst.interpolate({
    inputRange: [0, 0.18, 1],
    outputRange: [0, 0.45, 0],
    extrapolate: 'clamp',
  });

  // Start after the new particle elements
  // have been mounted.

  useEffect(() => {
    if (!burstId) return;

    const token = burstToken.current;

    const burstAnimation = Animated.timing(burst, {
      toValue: 1,
      duration: reduced ? 350 : 1200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    const bounceAnimation = reduced
      ? Animated.timing(bounce, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        })
      : Animated.sequence([
          Animated.spring(bounce, {
            toValue: 1.14,
            damping: 9,
            stiffness: 250,
            mass: 0.7,
            useNativeDriver: true,
          }),
          Animated.spring(bounce, {
            toValue: 1,
            ...M.softSpring,
            useNativeDriver: true,
          }),
        ]);

    const animation = Animated.parallel([
      burstAnimation,
      bounceAnimation,
    ]);

    activeAnimation.current = animation;

    animation.start(({ finished }) => {
      if (
        finished &&
        token === burstToken.current
      ) {
        setParticles([]);
      }
    });

    return () => animation.stop();
  }, [burstId, reduced, burst, bounce]);

  function celebrate() {
    burstToken.current += 1;

    activeAnimation.current?.stop();

    burst.setValue(0);
    bounce.setValue(reduced ? 1 : 0.94);

    // Each card has a slightly different
    // tactile signature.

    if (index === 0) {
      haptic.soft();
    } else {
      haptic.light();
    }

    setParticles(
      reduced ? [] : createParticles(creator)
    );

    setBurstId(previous => previous + 1);
  }

  return (
    <View style={s.creatorWrapper}>
      <MotionPressable
        feedback={false}
        scaleTo={0.94}
        onPress={celebrate}
        accessibilityRole="button"
        accessibilityLabel={
          `${creator.name}, ${creator.title}. Tap to celebrate.`
        }
      >
        <View
          style={[
            s.creatorCard,
            { backgroundColor: creator.background },
          ]}
        >

          {/* Small decorative identity icon */}

          <View style={s.creatorTop}>
            <NovaText
              size={10}
              weight="bold"
              color={creator.ink}
              style={{ letterSpacing: 1.2 }}
            >
              0{index + 1}
            </NovaText>

            <Ionicons
              name={creator.symbol}
              color={creator.ink}
              size={15}
            />
          </View>


          {/* Orbital avatar */}

          <View style={s.orbitStage}>

            <Animated.View
              pointerEvents="none"
              style={[
                s.creatorGlow,
                {
                  backgroundColor: creator.avatar,
                  opacity: glowOpacity,
                },
              ]}
            />

            <View
              style={[
                s.outerPlanet,
                {
                  backgroundColor: creator.outer,
                  borderColor: creator.orbit,
                },
              ]}
            />

            <Animated.View
              pointerEvents="none"
              style={[
                s.orbitRing,
                {
                  borderColor: creator.orbit,
                  transform: [{ rotate: rotation }],
                },
              ]}
            >
              <View
                style={[
                  s.orbitSatellite,
                  {
                    backgroundColor: creator.ink,
                  },
                ]}
              />
            </Animated.View>

            <Animated.View
              style={[
                s.creatorAvatar,
                {
                  backgroundColor: creator.avatar,
                  transform: [{ scale: bounce }],
                },
              ]}
            >
              <NovaText
                size={27}
                weight="extraBold"
                color={creator.ink}
                style={{ letterSpacing: -1 }}
              >
                {creator.initials}
              </NovaText>
            </Animated.View>

            <Animated.View
              pointerEvents="none"
              style={[
                s.floatingSymbol,
                {
                  transform: [
                    { translateY: floatingY },
                  ],
                },
              ]}
            >
              <Ionicons
                name={creator.symbol}
                size={27}
                color={creator.ink}
              />
            </Animated.View>

            {!reduced && (
              <View
                pointerEvents="none"
                style={s.particleOrigin}
              >
                <Shockwave
                  progress={burst}
                  color={creator.orbit}
                />

                <Shockwave
                  progress={burst}
                  color={creator.ink}
                  second
                />

                {particles.map(particle => (
                  <Particle
                    key={`${burstId}-${particle.id}`}
                    particle={particle}
                    progress={burst}
                  />
                ))}
              </View>
            )}

          </View>


          {/* Creator information */}

          <NovaText
            size={13}
            weight="bold"
            style={s.creatorName}
          >
            {creator.name}
          </NovaText>

          <View style={s.creatorTitleRow}>
            <NovaText
              size={12}
              color={creator.ink}
              weight="semibold"
            >
              {creator.title}
            </NovaText>

            <Ionicons
              name={creator.symbol}
              size={13}
              color={creator.ink}
            />
          </View>

          <NovaText
            size={10}
            color={creator.ink}
            style={s.creatorDescription}
          >
            {creator.description}
          </NovaText>

          <View
            style={[
              s.tapHint,
              {
                borderColor: creator.orbit,
              },
            ]}
          >
            <NovaText
              size={9}
              color={creator.ink}
              weight="medium"
            >
              Tap for magic
            </NovaText>
          </View>

        </View>
      </MotionPressable>
    </View>
  );
}


// ======================================================
// ABOUT NOVA — THE DUO
// ======================================================

function AboutNova() {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useProfileStyles();

  const creators = isDark
    ? DARK_CREATORS
    : CREATORS;

  return (
    <View style={s.aboutSection}>

      <NovaText
        size={19}
        weight="bold"
        style={{ letterSpacing: -0.5 }}
      >
        About Nova
      </NovaText>

      <View style={s.aboutCard}>

        <View style={s.aboutBrand}>
          <NovaText
            size={43}
            weight="extraBold"
            color={C.primary}
            style={{ letterSpacing: -2.8 }}
          >
            nova.
          </NovaText>

          <NovaText
            size={11}
            color={C.muted}
            style={{ textAlign: 'center' }}
          >
            A little idea that became an app.
          </NovaText>
        </View>

        <View style={s.aboutDivider} />

        <View style={s.duoHeading}>
          <NovaText
            size={22}
            weight="bold"
            style={{
              textAlign: 'center',
              letterSpacing: -0.8,
            }}
          >
            The duo behind Nova.
          </NovaText>

          <NovaText
            size={12}
            color={C.muted}
            style={{ textAlign: 'center' }}
          >
            Different minds. Same vision.
          </NovaText>
        </View>

        <View style={s.creatorRow}>
          {creators.map((creator, index) => (
            <CreatorCard
              key={creator.initials}
              creator={creator}
              index={index}
            />
          ))}
        </View>

        <View style={s.heartDivider}>
          <View style={s.heartLine} />

          <Ionicons
            name="heart"
            size={19}
            color={C.primary}
          />

          <View style={s.heartLine} />
        </View>

        <NovaText
          size={13}
          weight="semibold"
          style={{ textAlign: 'center' }}
        >
          A little creativity. A lot of code.
        </NovaText>

        <NovaText
          size={11}
          color={C.muted}
          style={{
            textAlign: 'center',
            lineHeight: 18,
          }}
        >
          Always a work in progress, just like us.
        </NovaText>

        <View style={s.aboutDivider} />

        <NovaText
          size={10}
          color={C.muted}
          style={{
            textAlign: 'center',
            lineHeight: 17,
          }}
        >
          An independent student project.
          {'\n'}
          Not officially affiliated with Amizone
          or the university.
        </NovaText>

      </View>
    </View>
  );
}


// ======================================================
// INFORMATION ROW
// ======================================================

function InfoRow({
  icon,
  title,
  description,
  color,
  background,
  rightIcon,
  last,
}) {

  const { colors: C } = useTheme();

  const s = useProfileStyles();

  color = color ?? C.primary;

  background = background ?? C.lavender;

  return (
    <View
      style={[
        s.infoRow,
        !last && s.infoDivider,
      ]}
    >
      <View
        style={[
          s.infoIcon,
          { backgroundColor: background },
        ]}
      >
        <Ionicons
          name={icon}
          size={22}
          color={color}
        />
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <NovaText size={13} weight="bold">
          {title}
        </NovaText>

        <NovaText
          size={11}
          color={C.muted}
          style={{
            marginTop: 5,
            lineHeight: 17,
          }}
        >
          {description}
        </NovaText>
      </View>

      {!!rightIcon && (
        <Ionicons
          name={rightIcon}
          size={20}
          color={color}
        />
      )}
    </View>
  );
}


// ======================================================
// WORKSPACE INFORMATION
// ======================================================

function Workspace({ savedAt }) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useProfileStyles();

  return (
    <View style={{ gap: 13 }}>
      <NovaText
        size={19}
        weight="bold"
        style={{ letterSpacing: -0.5 }}
      >
        Your workspace
      </NovaText>

      <View style={s.settingsCard}>
        <InfoRow
          icon="cloud-download-outline"
          title="Last synchronization"
          description={formatSync(savedAt)}
          color={savedAt ? C.primary : C.muted}
          rightIcon={
            savedAt
              ? 'checkmark-circle-outline'
              : 'time-outline'
          }
        />

        <InfoRow
          icon="phone-portrait-outline"
          title="Device storage"
          description="Your saved account and attendance data"
          color={isDark ? C.lime : C.limeDark}
          background={C.limeSoft}
          last
        />
      </View>
    </View>
  );
}


// ======================================================
// ACCOUNT MANAGEMENT
// ======================================================

function AccountManagement({ onForget }) {

  const { colors: C } = useTheme();

  const s = useProfileStyles();

  function confirmForget() {
    haptic.warning();

    Alert.alert(
      'Forget this account?',
      'Your saved credentials and locally stored attendance data will be removed from this device. You will need to sign in again.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => haptic.soft(),
        },
        {
          text: 'Forget account',
          style: 'destructive',
          onPress: () => onForget?.(),
        },
      ],
      { cancelable: true }
    );
  }

  return (
    <View style={{ gap: 13 }}>
      <NovaText
        size={19}
        weight="bold"
        style={{ letterSpacing: -0.5 }}
      >
        Account management
      </NovaText>

      <MotionPressable
        feedback={false}
        scaleTo={0.98}
        onPress={confirmForget}
        accessibilityRole="button"
        accessibilityLabel="Forget this account"
      >
        <View style={s.forgetCard}>
          <View style={s.forgetIcon}>
            <Ionicons
              name="log-out-outline"
              size={23}
              color={C.red}
            />
          </View>

          <View style={{ flex: 1 }}>
            <NovaText
              size={14}
              weight="bold"
              color={C.red}
            >
              Forget this account
            </NovaText>

            <NovaText
              size={11}
              color={C.muted}
              style={{ marginTop: 5 }}
            >
              Remove saved account data
            </NovaText>
          </View>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={C.red}
          />
        </View>
      </MotionPressable>

      <NovaText
        size={11}
        color={C.muted}
        style={s.forgetNote}
      >
        This removes Nova's saved account information
        from your device. Your official university
        account and attendance records are unaffected.
      </NovaText>
    </View>
  );
}


// ======================================================
// MAIN PROFILE SCREEN
// ======================================================

function AppearanceSettings() {

  return (

    <View style={{ gap: 13 }}>

      <NovaText

        size={19}

        weight="bold"

        style={{ letterSpacing: -0.5 }}

      >

        Appearance

      </NovaText>

      <AppearanceToggle />

    </View>

  );

}

export default function Profile({
  studentName,
  studentId,
  savedAt,
  onForget,
}) {

  const { colors: C } = useTheme();

  const s = useProfileStyles();

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={s.container}
      showsVerticalScrollIndicator={false}
    >

      <FadeIn>
        <NovaText
          size={10}
          weight="bold"
          color={C.primaryDark}
          style={{
            letterSpacing: 1.5,
            marginBottom: 9,
          }}
        >
          PERSONAL SPACE
        </NovaText>

        <NovaText
          size={36}
          weight="extraBold"
          style={{ letterSpacing: -1.8 }}
        >
          You.
        </NovaText>

        <NovaText
          size={13}
          color={C.muted}
          style={{ marginTop: 5 }}
        >
          Your space in Nova.
        </NovaText>
      </FadeIn>

      <FadeIn delay={40}>
        <StudentPass
          studentName={studentName}
          studentId={studentId}
        />
      </FadeIn>

      <FadeIn delay={65}>
        <AppearanceSettings />
      </FadeIn>

      <FadeIn delay={90}>
        <Workspace savedAt={savedAt} />
      </FadeIn>

      <FadeIn delay={140}>
        <AccountManagement onForget={onForget} />
      </FadeIn>

      <FadeIn delay={180}>
        <AboutNova />
      </FadeIn>

      <View style={s.footer}>
        <NovaText
          size={10}
          color={C.muted}
        >
          See you in class.
        </NovaText>
      </View>

    </ScrollView>
  );
}


// ======================================================
// STYLES
// ======================================================

function createStyles(C, isDark) {

  return StyleSheet.create({

  // GENERAL

  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 35,
    gap: 25,
  },

  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },


  // STUDENT PASS

  studentPass: {
    borderRadius: 32,
    padding: 23,
    overflow: 'hidden',
    ...shadow(2, isDark),
  },

  identity: {
    alignItems: 'center',
    paddingTop: 26,
    paddingBottom: 23,
    gap: 9,
  },

  studentName: {
    textAlign: 'center',
    letterSpacing: -0.7,
    marginTop: 5,
  },

  avatarOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: C.lavender,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  passDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.22)',
    marginBottom: 20,
  },

  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 6,
  },

  revealButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  localBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.lime,
    borderRadius: R.pill,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  localDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.limeDark,
  },

  passOrbitLarge: {
    position: 'absolute',
    width: 310,
    height: 310,
    borderRadius: 155,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
    right: -150,
    top: -100,
  },

  passOrbitSmall: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    right: -105,
    top: -50,
  },


  // WORKSPACE

  settingsCard: {
    backgroundColor: C.surface,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 15,
    ...shadow(1, isDark),
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 17,
  },

  infoDivider: {
    borderBottomWidth: 1,
    borderBottomColor: C.divider,
  },

  infoIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },


  // ACCOUNT MANAGEMENT

  forgetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: C.line,
    padding: 16,
    gap: 13,
    ...shadow(1, isDark),
  },

  forgetIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: C.redSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  forgetNote: {
    paddingHorizontal: 5,
    lineHeight: 18,
  },


  // ABOUT NOVA

  aboutSection: {
    gap: 13,
  },

  aboutCard: {
    backgroundColor: C.surface,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: C.line,
    padding: 15,
    gap: 15,
    ...shadow(1, isDark),
  },

  aboutBrand: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 7,
    gap: 2,
  },

  aboutDivider: {
    height: 1,
    backgroundColor: C.divider,
    marginVertical: 3,
  },

  duoHeading: {
    alignItems: 'center',
    gap: 7,
    paddingVertical: 4,
  },


  // CREATOR CARDS

  creatorRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },

  creatorWrapper: {
    flex: 1,
    minWidth: 0,
  },

  creatorCard: {
    borderRadius: 23,
    paddingHorizontal: 10,
    paddingTop: 12,
    paddingBottom: 15,
    minHeight: 258,
    alignItems: 'center',
    overflow: 'hidden',
  },

  creatorTop: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 3,
  },

  creatorName: {
    textAlign: 'center',
    letterSpacing: -0.3,
    marginTop: 9,
  },

  creatorTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 7,
  },

  creatorDescription: {
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 8,
    minHeight: 48,
  },

  tapHint: {
    borderWidth: 1,
    borderRadius: R.pill,
    paddingVertical: 5,
    paddingHorizontal: 9,
    marginTop: 7,
  },


  // ORBITAL AVATAR

  orbitStage: {
    width: 118,
    height: 118,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },

  outerPlanet: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 1,
  },

  creatorAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },

  orbitRing: {
    position: 'absolute',
    width: 117,
    height: 45,
    borderRadius: 60,
    borderWidth: 1.3,
    zIndex: 3,
  },

  orbitSatellite: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
    top: 3,
    right: 15,
  },

  floatingSymbol: {
    position: 'absolute',
    top: 4,
    right: 0,
    zIndex: 5,
  },

  creatorGlow: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
  },


  // PARTY POPPER PARTICLES

  particleOrigin: {
    position: 'absolute',
    width: 0,
    height: 0,
    top: 59,
    left: 59,
    zIndex: 20,
  },

  particle: {
    position: 'absolute',
    width: 30,
    height: 30,
    left: -15,
    top: -15,
    justifyContent: 'center',
    alignItems: 'center',
  },

  shockwave: {
    position: 'absolute',
    width: 68,
    height: 68,
    left: -34,
    top: -34,
    borderRadius: 34,
    borderWidth: 1.5,
  },


  // DECORATIVE FOOTER

  heartDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 8,
  },

  heartLine: {
    width: 45,
    height: 1,
    backgroundColor: C.lavenderDeep,
  },

  footer: {
    alignItems: 'center',
    paddingVertical: 12,
  },

});

}
