
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import Slider from '@react-native-community/slider';

import { Ionicons } from '@expo/vector-icons';

import {
  R,
  shadow,
} from '../theme';

import { useTheme } from '../ThemeContext';

import {
  NovaText,
  MotionPressable,
  GradientCard,
  AttendanceRing,
  CountUp,
  FadeIn,
  Bar,
  haptic,
} from '../ui';

import {
  canSkip,
  needed,
  pct,
  project,
  totals,
} from '../calc';


// ======================================================
// CONFIGURATION
// ======================================================

function usePlannerStyles() {

  const {
    colors,
    isDark,
  } = useTheme();

  return useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

}

const MIN_TARGET = 50;
const MAX_TARGET = 95;
const MAX_CLASSES = 60;

const clamp = (value, min, max) =>
  Math.min(max, Math.max(min, value));

const subjectName = course =>
  course.name ||
  course.title ||
  course.subject ||
  course.code ||
  'Subject';


// ======================================================
// ATTENDANCE STATUS
// ======================================================

function getStatus(C, attended, total, target) {

  if (!total) {
    return {
      label: 'No records',
      color: C.muted,
      background: C.lavenderSoft,
      skip: 0,
      need: 0,
      icon: 'information-circle-outline',
    };
  }

  const percentage = pct(attended, total);

  const skip = Math.max(
    0,
    canSkip(attended, total, target) || 0
  );

  const need = needed(attended, total, target);

  if (percentage < target) {
    return {
      label: 'Below target',
      color: C.red,
      background: C.redSoft,
      skip: 0,
      need,
      icon: 'alert-circle-outline',
    };
  }

  if (skip === 0) {
    return {
      label: 'No bunk buffer',
      color: C.amber,
      background: C.amberSoft,
      skip,
      need: 0,
      icon: 'shield-outline',
    };
  }

  return {
    label: 'Safe to bunk',
    color: C.green,
    background: C.greenSoft,
    skip,
    need: 0,
    icon: 'shield-checkmark-outline',
  };
}


// ======================================================
// SCREEN HEADER
// ======================================================

function PlannerHeader({ onReset }) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  return (
    <View style={s.header}>

      <View style={{ flex: 1 }}>

        <NovaText
          size={32}
          weight="extraBold"
          style={{ letterSpacing: -1.5 }}
        >
          Planner.
        </NovaText>

        <NovaText
          size={12}
          color={C.muted}
          style={{ marginTop: 5 }}
        >
          Plan ahead. Stay on track.
        </NovaText>

      </View>

      <MotionPressable
        onPress={onReset}
        feedback="medium"
        accessibilityRole="button"
        accessibilityLabel="Reset simulated classes"
      >

        <View style={s.resetButton}>

          <Ionicons
            name="refresh-outline"
            size={18}
            color={C.primary}
          />

          <NovaText
            size={12}
            weight="semibold"
            color={isDark ? C.primary : C.primaryDark}
          >
            Reset
          </NovaText>

        </View>

      </MotionPressable>

    </View>
  );
}


// ======================================================
// SIMULATOR / SUBJECTS SWITCH
// ======================================================

function ModeSwitcher({ mode, setMode }) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const modes = [
    {
      key: 'simulator',
      label: 'Simulator',
      icon: 'calculator-outline',
    },
    {
      key: 'subjects',
      label: 'Subjects',
      icon: 'layers-outline',
    },
  ];

  return (
    <View style={s.segment}>

      {modes.map(item => {

        const active = mode === item.key;

        return (
          <MotionPressable
            key={item.key}
            style={{ flex: 1 }}
            feedback={false}
            scaleTo={0.97}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (active) return;
              haptic.selection();
              setMode(item.key);
            }}
          >

            <View
              style={[
                s.segmentItem,
                active && s.segmentActive,
              ]}
            >

              <Ionicons
                name={item.icon}
                size={17}
                color={active ? C.inverse : C.muted}
              />

              <NovaText
                size={12}
                weight="semibold"
                color={active ? C.inverse : C.muted}
              >
                {item.label}
              </NovaText>

            </View>

          </MotionPressable>
        );
      })}

    </View>
  );
}


// ======================================================
// SUBJECT SELECTOR
// ======================================================

function SubjectSelector({
  courses,
  code,
  onSelect,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const options = [
    { code: 'ALL', name: 'Overall' },
    ...courses,
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.subjectChips}
    >

      {options.map(course => {

        const selected = course.code === code;

        return (
          <MotionPressable
            key={course.code}
            feedback={false}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={subjectName(course)}
            onPress={() => {
              if (selected) return;
              haptic.selection();
              onSelect(course.code);
            }}
          >

            <View
              style={[
                s.chip,
                selected && s.chipActive,
              ]}
            >

              <NovaText
                size={12}
                weight="semibold"
                color={
                  selected
                    ? C.inverse
                    : C.secondary
                }
              >
                {subjectName(course)}
              </NovaText>

            </View>

          </MotionPressable>
        );
      })}

    </ScrollView>
  );
}


// ======================================================
// NATIVE TARGET SLIDER
// ======================================================

function TargetSlider({
  value,
  onChange,
  onComplete,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const lastTick = useRef(0);
  const lastValue = useRef(value);

  useEffect(() => {
    lastValue.current = value;
  }, [value]);

  function handleChange(rawValue) {

    const next = clamp(
      Math.round(rawValue),
      MIN_TARGET,
      MAX_TARGET
    );

    if (next === lastValue.current) return;

    lastValue.current = next;

    const time = Date.now();

    // Limit vibration frequency while dragging.
    if (time - lastTick.current >= 65) {

      haptic.selection();

      lastTick.current = time;

    }

    onChange(next);

  }

  return (
    <View style={s.targetCard}>

      <View style={s.between}>

        <View style={{ flex: 1 }}>

          <NovaText
            size={14}
            weight="bold"
          >
            Attendance target
          </NovaText>

          <NovaText
            size={11}
            color={C.muted}
            style={{ marginTop: 4 }}
          >
            Your minimum attendance goal
          </NovaText>

        </View>

        <View style={s.targetValue}>

          <NovaText
            size={25}
            weight="extraBold"
            color={isDark ? C.primary : C.primaryDark}
          >
            {value}%
          </NovaText>

        </View>

      </View>

      <Slider
        style={s.slider}
        minimumValue={MIN_TARGET}
        maximumValue={MAX_TARGET}
        step={1}
        value={value}
        minimumTrackTintColor={C.primary}
        maximumTrackTintColor={C.lavenderDeep}
        thumbTintColor={C.primary}
        accessibilityLabel="Attendance target"
        onValueChange={handleChange}
        onSlidingComplete={rawValue => {

          const next = Math.round(rawValue);

          onChange(next);
          onComplete(next);

        }}
      />

      <View style={s.sliderLabels}>

        {[50, 65, 75, 85, 95].map(mark => (

          <NovaText
            key={mark}
            size={10}
            weight={mark === 75 ? 'bold' : 'medium'}
            color={mark === 75 ? C.primary : C.muted}
          >
            {mark}%
          </NovaText>

        ))}

      </View>

      <View style={s.targetHint}>

        <Ionicons
          name="information-circle-outline"
          size={15}
          color={C.primary}
        />

        <NovaText
          size={10}
          color={C.secondary}
          style={{ flex: 1 }}
        >
          Drag to adjust. All subject limits update instantly.
        </NovaText>

      </View>

    </View>
  );
}


// ======================================================
// PROJECTED ATTENDANCE HERO
// ======================================================

function ProjectionCard({
  name,
  attended,
  total,
  current,
  projected,
  target,
  simulated,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const hasData = total > 0;
  const safe = hasData && projected >= target;

  const delta = projected - current;

  const status = !hasData
    ? 'No attendance records'
    : safe
      ? 'At or above target'
      : 'Below your target';

  return (
    <GradientCard
      colors={G.primary}
      style={s.hero}
    >

      <View
        pointerEvents="none"
        style={s.heroDecoration}
      />

      <View style={s.between}>

        <NovaText
          color="#E9E5FF"
          size={12}
          weight="semibold"
          style={{ flex: 1 }}
          numberOfLines={2}
        >
          {name}
        </NovaText>

        <View style={s.heroIcon}>

          <Ionicons
            name="analytics-outline"
            size={22}
            color="#FFFFFF"
          />

        </View>

      </View>

      <View style={s.heroBody}>

        <View style={{ flex: 1, minWidth: 0 }}>

          <NovaText
            size={12}
            color="#E9E5FF"
          >
            Projected attendance
          </NovaText>

          {hasData ? (
            <CountUp
              value={projected}
              decimals={1}
              suffix="%"
              size={39}
              color="#FFFFFF"
              duration={280}
              style={{
                letterSpacing: -1.8,
                marginTop: 5,
              }}
            />
          ) : (
            <NovaText
              size={39}
              color="#FFFFFF"
              weight="bold"
            >
              —
            </NovaText>
          )}

          <NovaText
            size={11}
            color="#E9E5FF"
            style={{ marginTop: 6 }}
          >
            Current: {hasData ? current.toFixed(1) + '%' : '—'}
          </NovaText>

          <View
            style={[
              s.heroBadge,
              {
                backgroundColor: !hasData
                  ? C.lavender
                  : safe
                    ? C.lime
                    : isDark ? C.redSoft : '#FFE2E8',
              },
            ]}
          >

            <Ionicons
              name={
                !hasData
                  ? 'information-circle-outline'
                  : safe
                    ? 'checkmark-circle'
                    : 'alert-circle-outline'
              }
              size={14}
              color={
                !hasData
                  ? C.primaryDark
                  : safe
                    ? C.limeDark
                    : C.red
              }
            />

            <NovaText
              size={10}
              weight="bold"
              color={
                !hasData
                  ? C.primaryDark
                  : safe
                    ? C.limeDark
                    : C.red
              }
            >
              {status}
            </NovaText>

          </View>

        </View>

        <AttendanceRing
          value={hasData ? projected : 0}
          size={108}
          thickness={8}
          color={safe ? C.lime : '#FFD1D9'}
        >

          <NovaText
            color="#FFFFFF"
            size={24}
            weight="bold"
          >
            {target}%
          </NovaText>

          <NovaText
            color="#E9E5FF"
            size={10}
          >
            Target
          </NovaText>

        </AttendanceRing>

      </View>

      <View style={s.heroDivider} />

      <View style={s.between}>

        <NovaText
          size={11}
          color="#E9E5FF"
        >
          {attended}/{total} attended
        </NovaText>

        <NovaText
          size={11}
          weight="bold"
          color={delta < 0 ? '#FFD1D9' : C.lime}
        >
          {!simulated || Math.abs(delta) < 0.05
            ? 'No change'
            : `${delta > 0 ? '+' : '−'}${Math.abs(delta).toFixed(1)} pp`}
        </NovaText>

      </View>

    </GradientCard>
  );
}


// ======================================================
// LARGE PLUS / MINUS BUTTON
// ======================================================

function CounterButton({
  icon,
  color,
  background,
  onPress,
  disabled,
  label,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  return (
    <MotionPressable
      feedback={false}
      onPress={onPress}
      disabled={disabled}
      scaleTo={0.85}
      accessibilityRole="button"
      accessibilityLabel={label}
    >

      <View
        style={[
          s.counterButton,
          { backgroundColor: background },
        ]}
      >

        <Ionicons
          name={icon}
          size={25}
          color={color}
        />

      </View>

    </MotionPressable>
  );
}


// ======================================================
// SIMULATION COUNTER
// ======================================================

function Counter({
  label,
  description,
  value,
  onChange,
  variant,
  disabled,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const isMiss = variant === 'miss';

  const color = isMiss
    ? C.red
    : C.primary;

  const background = isMiss
    ? C.redSoft
    : C.lavender;

  return (
    <View style={s.counterCard}>

      <View style={s.counterHeader}>

        <View
          style={[
            s.counterIcon,
            { backgroundColor: background },
          ]}
        >

          <Ionicons
            name={
              isMiss
                ? 'calendar-outline'
                : 'checkmark-circle-outline'
            }
            color={color}
            size={22}
          />

        </View>

        <View style={{ flex: 1 }}>

          <NovaText
            size={14}
            weight="bold"
          >
            {label}
          </NovaText>

          <NovaText
            size={10}
            color={C.muted}
            style={{ marginTop: 3 }}
          >
            {description}
          </NovaText>

        </View>

      </View>

      <View style={s.counterControls}>

        <CounterButton
          icon="remove"
          color={color}
          background={background}
          label={`Decrease ${label}`}
          disabled={disabled || value <= 0}
          onPress={() => onChange(value - 1)}
        />

        <CountUp
          value={value}
          size={34}
          color={color}
          duration={140}
        />

        <CounterButton
          icon="add"
          color={isDark ? C.bg : '#FFFFFF'}
          background={color}
          label={`Increase ${label}`}
          disabled={disabled || value >= MAX_CLASSES}
          onPress={() => onChange(value + 1)}
        />

      </View>

    </View>
  );
}


// ======================================================
// ATTENDANCE BUFFER / RECOVERY PLAN
// ======================================================

function AdviceCard({
  attended,
  total,
  target,
  overall,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const status = getStatus(C, attended,
    total,
    target
  );

  const below =
    total > 0 &&
    pct(attended, total) < target;

  const number = below
    ? status.need
    : status.skip;

  const title = !total
    ? 'No attendance data'
    : below
      ? 'Recovery plan'
      : overall
        ? 'Overall attendance buffer'
        : 'Your bunk allowance';

  const description = !total
    ? 'Refresh Nova to load attendance records.'
    : below
      ? Number.isFinite(number)
        ? `Attend ${number} more consecutive classes to reach ${target}%.`
        : 'This attendance target cannot currently be reached.'
      : number > 0
        ? `You can miss ${number} additional classes and remain at or above ${target}%.`
        : 'You cannot miss another class without falling below your target.';

  return (
    <View
      style={[
        s.advice,
        { backgroundColor: status.background },
      ]}
    >

      <View style={s.adviceHeader}>

        <Ionicons
          name={status.icon}
          size={22}
          color={status.color}
        />

        <NovaText
          size={13}
          weight="bold"
          color={status.color}
          style={{ flex: 1 }}
        >
          {title}
        </NovaText>

      </View>

      {!!total && Number.isFinite(number) && (

        <View style={s.adviceNumber}>

          <CountUp
            value={Math.max(0, number)}
            size={36}
            color={status.color}
            duration={250}
          />

          <NovaText
            size={15}
            weight="semibold"
            color={status.color}
          >
            {number === 1 ? 'class' : 'classes'}
          </NovaText>

        </View>

      )}

      <NovaText
        size={12}
        color={status.color}
        style={{ lineHeight: 19 }}
      >
        {description}
      </NovaText>

      {overall && !!total && (

        <NovaText
          size={10}
          color={C.secondary}
          style={{ marginTop: 7, lineHeight: 17 }}
        >
          Overall limits do not guarantee that each
          individual subject meets its attendance requirement.
        </NovaText>

      )}

    </View>
  );
}


// ======================================================
// INDIVIDUAL SUBJECT BUNK CARD
// ======================================================

function SubjectBunkCard({
  course,
  target,
  onPress,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const a = course.attended || 0;
  const t = course.total || 0;

  const percentage = t ? pct(a, t) : 0;

  const status = getStatus(C, a, t, target);

  const below = t > 0 && percentage < target;

  const description = !t
    ? 'No attendance records'
    : below
      ? Number.isFinite(status.need)
        ? `Attend ${status.need} more`
        : 'Target cannot be reached'
      : status.skip > 0
        ? `Can bunk ${status.skip} ${status.skip === 1 ? 'class' : 'classes'}`
        : 'Cannot bunk';

  return (
    <MotionPressable
      onPress={onPress}
      feedback="selection"
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={`${subjectName(course)}, ${description}`}
    >

      <View style={s.subjectCard}>

        <View style={s.subjectHeader}>

          <View
            style={[
              s.subjectIcon,
              {
                backgroundColor: status.background,
              },
            ]}
          >

            <Ionicons
              name="book-outline"
              size={21}
              color={status.color}
            />

          </View>

          <View style={{ flex: 1, minWidth: 0 }}>

            <NovaText
              size={14}
              weight="bold"
              numberOfLines={2}
            >
              {subjectName(course)}
            </NovaText>

            <NovaText
              size={10}
              color={C.muted}
              style={{ marginTop: 4 }}
            >
              {course.code} · {a}/{t} classes
            </NovaText>

          </View>

          {t ? (

            <CountUp
              value={percentage}
              decimals={1}
              suffix="%"
              size={22}
              color={status.color}
              duration={350}
            />

          ) : (

            <NovaText
              size={22}
              color={C.muted}
            >
              —
            </NovaText>

          )}

        </View>

        <Bar
          value={percentage}
          color={status.color}
          target={target}
        />

        <View
          style={[
            s.subjectAdvice,
            {
              backgroundColor: status.background,
            },
          ]}
        >

          <Ionicons
            name={status.icon}
            size={18}
            color={status.color}
          />

          <NovaText
            size={12}
            weight="semibold"
            color={status.color}
            style={{ flex: 1 }}
          >
            {description}
          </NovaText>

          <Ionicons
            name="chevron-forward"
            size={16}
            color={status.color}
          />

        </View>

      </View>

    </MotionPressable>
  );
}


// ======================================================
// SUBJECT OVERVIEW FILTER
// ======================================================

function SubjectFilters({
  filter,
  setFilter,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const options = [
    ['all', 'All subjects'],
    ['safe', 'Can bunk'],
    ['risk', 'Cannot bunk'],
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.subjectChips}
    >

      {options.map(([key, label]) => {

        const active = filter === key;

        return (
          <MotionPressable
            key={key}
            feedback={false}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => {

              if (active) return;

              haptic.selection();
              setFilter(key);

            }}
          >

            <View
              style={[
                s.chip,
                active && s.chipActive,
              ]}
            >

              <NovaText
                size={11}
                weight="semibold"
                color={active ? C.inverse : C.secondary}
              >
                {label}
              </NovaText>

            </View>

          </MotionPressable>
        );
      })}

    </ScrollView>
  );
}


// ======================================================
// SUBJECT OVERVIEW
// ======================================================

function SubjectOverview({
  courses,
  target,
  onSelect,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const [filter, setFilter] = useState('all');

  const graded = courses.filter(c => c.total > 0);

  const safeCount = graded.filter(course => {

    return getStatus(C, course.attended,
      course.total,
      target
    ).skip > 0;

  }).length;

  const riskCount = graded.length - safeCount;

  const filtered = courses.filter(course => {

    const status = getStatus(C, course.attended || 0,
      course.total || 0,
      target
    );

    if (filter === 'safe') {
      return course.total > 0 && status.skip > 0;
    }

    if (filter === 'risk') {
      return course.total > 0 && status.skip === 0;
    }

    return true;

  });

  // Show subjects requiring attention first.
  const sorted = [...filtered].sort((a, b) => {

    if (!a.total) return b.total ? 1 : 0;
    if (!b.total) return -1;

    return (
      pct(a.attended, a.total) -
      pct(b.attended, b.total)
    );

  });

  return (
    <View style={{ gap: 16 }}>

      <View style={s.overviewStats}>

        <View
          style={[
            s.overviewTile,
            { backgroundColor: C.limeSoft },
          ]}
        >

          <Ionicons
            name="shield-checkmark-outline"
            size={23}
            color={isDark ? C.lime : C.limeDark}
          />

          <CountUp
            value={safeCount}
            size={33}
            color={isDark ? C.lime : C.limeDark}
            duration={300}
          />

          <NovaText
            size={12}
            weight="semibold"
            color={isDark ? C.lime : C.limeDark}
          >
            Can bunk
          </NovaText>

          <NovaText
            size={10}
            color={isDark ? C.lime : C.limeDark}
          >
            Subjects with a buffer
          </NovaText>

        </View>

        <View
          style={[
            s.overviewTile,
            { backgroundColor: C.redSoft },
          ]}
        >

          <Ionicons
            name="alert-circle-outline"
            size={23}
            color={C.red}
          />

          <CountUp
            value={riskCount}
            size={33}
            color={C.red}
            duration={300}
          />

          <NovaText
            size={12}
            weight="semibold"
            color={C.red}
          >
            Cannot bunk
          </NovaText>

          <NovaText
            size={10}
            color={C.red}
          >
            No available buffer
          </NovaText>

        </View>

      </View>

      <View style={s.between}>

        <NovaText
          size={20}
          weight="bold"
          style={{ letterSpacing: -0.6 }}
        >
          Bunk availability
        </NovaText>

        <NovaText
          size={11}
          color={C.muted}
        >
          {courses.length} subjects
        </NovaText>

      </View>

      <SubjectFilters
        filter={filter}
        setFilter={setFilter}
      />

      {!sorted.length && (

        <View style={s.emptyCard}>

          <Ionicons
            name="layers-outline"
            size={32}
            color={C.primary}
          />

          <NovaText
            size={16}
            weight="bold"
          >
            No matching subjects
          </NovaText>

          <NovaText
            size={12}
            color={C.muted}
          >
            Try changing your filter.
          </NovaText>

        </View>

      )}

      {sorted.map(course => (

        <SubjectBunkCard
          key={course.code}
          course={course}
          target={target}
          onPress={() => onSelect(course.code)}
        />

      ))}

      <NovaText
        size={11}
        color={C.muted}
        style={{
          textAlign: 'center',
          lineHeight: 18,
        }}
      >
        Select any subject to simulate its attendance.
      </NovaText>

    </View>
  );
}


// ======================================================
// MAIN BUNK PLANNER
// ======================================================

export default function Bunk({
  data,
  target,
  setTarget,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = usePlannerStyles();



  const courses = Array.isArray(data?.courses)
    ? data.courses
    : [];

  const graded = courses.filter(
    course => course.total > 0
  );

  const [mode, setMode] = useState('simulator');

  const [code, setCode] = useState('ALL');

  const [attend, setAttend] = useState(0);

  const [miss, setMiss] = useState(0);

  const [localTarget, setLocalTarget] = useState(
    clamp(Number(target) || 75, MIN_TARGET, MAX_TARGET)
  );

  const scrollRef = useRef(null);

  useEffect(() => {

    setLocalTarget(
      clamp(
        Number(target) || 75,
        MIN_TARGET,
        MAX_TARGET
      )
    );

  }, [target]);

  const selectedCourse = courses.find(
    course => course.code === code
  );

  const overall =
    code === 'ALL' || !selectedCourse;

  const picked = overall
    ? totals(courses)
    : selectedCourse;

  const a = picked?.attended || 0;
  const t = picked?.total || 0;

  const current = t ? pct(a, t) : 0;

  const projected = t
    ? project(a, t, attend, miss)
    : 0;

  const projectedAttended = a + attend;

  const projectedTotal = t + attend + miss;

  const name = overall
    ? 'Overall attendance'
    : subjectName(selectedCourse);


  // ====================================================
  // COUNTER INTERACTION
  // ====================================================

  function updateCounter(type, value) {

    if (!t) return;

    const next = clamp(value, 0, MAX_CLASSES);

    const nextAttend =
      type === 'attend' ? next : attend;

    const nextMiss =
      type === 'miss' ? next : miss;

    const nextPercentage = project(
      a,
      t,
      nextAttend,
      nextMiss
    );

    const wasSafe = projected >= localTarget;
    const willBeSafe = nextPercentage >= localTarget;

    // One meaningful vibration per interaction.

    if (wasSafe && !willBeSafe) {
      haptic.warning();
    } else if (!wasSafe && willBeSafe) {
      haptic.success();
    } else {
      haptic.light();
    }

    if (type === 'attend') {
      setAttend(next);
    } else {
      setMiss(next);
    }

  }


  // ====================================================
  // RESET
  // ====================================================

  function resetSimulation() {

    setAttend(0);
    setMiss(0);

    // The saved attendance target remains unchanged.

  }


  // ====================================================
  // SUBJECT CHANGE
  // ====================================================

  function selectSubject(nextCode) {

    setCode(nextCode);
    setAttend(0);
    setMiss(0);
    setMode('simulator');

    scrollRef.current?.scrollTo({
      y: 0,
      animated: true,
    });

  }


  // ====================================================
  // TARGET UPDATE
  // ====================================================

  function commitTarget(value) {

    const next = clamp(
      Math.round(value),
      MIN_TARGET,
      MAX_TARGET
    );

    setLocalTarget(next);

    // Save only when the user releases the slider.
    if (next !== target) {
      setTarget(next);
    }

  }


  // ====================================================
  // SCREEN
  // ====================================================

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1 }}
      contentContainerStyle={s.container}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >

      <FadeIn>

        <PlannerHeader
          onReset={resetSimulation}
        />

      </FadeIn>

      <FadeIn delay={40}>

        <ModeSwitcher
          mode={mode}
          setMode={nextMode => {

            setMode(nextMode);

            scrollRef.current?.scrollTo({
              y: 0,
              animated: true,
            });

          }}
        />

      </FadeIn>


      {/* SUBJECT SIMULATOR */}

      {mode === 'simulator' && (

        <FadeIn key={`sim-${code}`}>

          <View style={{ gap: 16 }}>

            <SubjectSelector
              courses={graded}
              code={overall ? 'ALL' : code}
              onSelect={selectSubject}
            />

            <ProjectionCard
              name={name}
              attended={a}
              total={t}
              current={current}
              projected={projected}
              target={localTarget}
              simulated={attend + miss > 0}
            />

            <View style={s.between}>

              <NovaText
                size={19}
                weight="bold"
                style={{ letterSpacing: -0.5 }}
              >
                Simulate classes
              </NovaText>

              <MotionPressable
                feedback="medium"
                onPress={resetSimulation}
                disabled={attend === 0 && miss === 0}
              >

                <NovaText
                  color={C.primary}
                  size={12}
                  weight="semibold"
                >
                  Clear
                </NovaText>

              </MotionPressable>

            </View>

            <Counter
              label="Attend classes"
              description="Improve your attendance"
              value={attend}
              variant="attend"
              disabled={!t}
              onChange={value =>
                updateCounter('attend', value)
              }
            />

            <Counter
              label="Miss classes"
              description="Simulate upcoming absences"
              value={miss}
              variant="miss"
              disabled={!t}
              onChange={value =>
                updateCounter('miss', value)
              }
            />

          </View>

        </FadeIn>

      )}


      {/* SHARED TARGET SLIDER */}

      <TargetSlider
        value={localTarget}
        onChange={setLocalTarget}
        onComplete={commitTarget}
      />


      {/* SIMULATION RESULTS */}

      {mode === 'simulator' && (

        <FadeIn>

          <View style={{ gap: 16 }}>

            <View style={s.between}>

              <NovaText
                size={19}
                weight="bold"
                style={{ letterSpacing: -0.5 }}
              >
                Your outlook
              </NovaText>

              <NovaText
                size={10}
                color={C.muted}
              >
                {attend + miss > 0
                  ? 'After simulation'
                  : 'Current records'}
              </NovaText>

            </View>

            <AdviceCard
              attended={projectedAttended}
              total={projectedTotal}
              target={localTarget}
              overall={overall}
            />

            <MotionPressable
              feedback="selection"
              onPress={() => setMode('subjects')}
            >

              <View style={s.viewSubjects}>

                <View style={s.viewSubjectsIcon}>

                  <Ionicons
                    name="layers-outline"
                    size={22}
                    color={C.primary}
                  />

                </View>

                <View style={{ flex: 1 }}>

                  <NovaText
                    size={14}
                    weight="bold"
                  >
                    Subject-wise availability
                  </NovaText>

                  <NovaText
                    size={11}
                    color={C.muted}
                    style={{ marginTop: 4 }}
                  >
                    Find out which classes you can miss.
                  </NovaText>

                </View>

                <Ionicons
                  name="chevron-forward"
                  size={19}
                  color={C.primary}
                />

              </View>

            </MotionPressable>

          </View>

        </FadeIn>

      )}


      {/* SUBJECT-WISE BUNK AVAILABILITY */}

      {mode === 'subjects' && (

        <FadeIn key="subject-overview">

          <SubjectOverview
            courses={courses}
            target={localTarget}
            onSelect={selectSubject}
          />

        </FadeIn>

      )}


      {/* FOOTER */}

      <View style={s.footer}>

        <Ionicons
          name="information-circle-outline"
          color={C.muted}
          size={15}
        />

        <NovaText
          size={10}
          color={C.muted}
          style={{ flex: 1, lineHeight: 17 }}
        >
          Simulations are estimates based on saved attendance.
          They do not modify your official university records.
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

  container: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 18,
  },

  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },


  // HEADER

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.surface,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },


  // SEGMENTED SWITCH

  segment: {
    flexDirection: 'row',
    backgroundColor: C.lavender,
    borderRadius: 19,
    padding: 5,
    gap: 5,
  },

  segmentItem: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 43,
    gap: 7,
    borderRadius: 15,
  },

  segmentActive: {
    backgroundColor: C.primary,
    ...shadow(1, isDark),
  },


  // SUBJECT SELECTOR

  subjectChips: {
    gap: 8,
    paddingVertical: 3,
  },

  chip: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: R.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  chipActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },


  // PROJECTION HERO

  hero: {
    padding: 19,
    borderRadius: 28,
    minHeight: 220,
  },

  heroDecoration: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    right: -85,
    top: -105,
    backgroundColor: 'rgba(255,255,255,0.09)',
  },

  heroIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 13,
  },

  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: R.pill,
    paddingHorizontal: 9,
    paddingVertical: 7,
    marginTop: 12,
    gap: 5,
  },

  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginTop: 17,
    marginBottom: 12,
  },


  // SIMULATION COUNTERS

  counterCard: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 24,
    padding: 16,
    gap: 15,
    ...shadow(1, isDark),
  },

  counterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  counterIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  counterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },

  counterButton: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },


  // TARGET SLIDER

  targetCard: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 25,
    padding: 18,
    ...shadow(1, isDark),
  },

  targetValue: {
    backgroundColor: C.lavender,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 15,
  },

  slider: {
    width: '100%',
    height: 48,
    marginTop: 15,
  },

  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 9,
  },

  targetHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: C.lavenderSoft,
    borderRadius: 12,
    padding: 10,
    marginTop: 16,
  },


  // ADVICE

  advice: {
    padding: 19,
    borderRadius: 24,
    gap: 10,
  },

  adviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  adviceNumber: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 7,
  },


  // SUBJECT OVERVIEW

  overviewStats: {
    flexDirection: 'row',
    gap: 12,
  },

  overviewTile: {
    flex: 1,
    borderRadius: 24,
    padding: 16,
    gap: 6,
    minHeight: 145,
  },

  subjectCard: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 23,
    padding: 16,
    gap: 16,
    ...shadow(1, isDark),
  },

  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  subjectIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  subjectAdvice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 13,
    paddingHorizontal: 11,
    paddingVertical: 11,
  },

  viewSubjects: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 23,
    padding: 16,
  },

  viewSubjectsIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: C.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },


  // EMPTY STATE

  emptyCard: {
    alignItems: 'center',
    padding: 26,
    gap: 10,
    backgroundColor: C.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.line,
  },


  // FOOTER

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 4,
    paddingVertical: 10,
  },

});

}
