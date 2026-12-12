
import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { R, shadow } from '../theme';

import { useTheme } from '../ThemeContext';

import {
  NovaText,
  MotionPressable,
  GradientCard,
  CountUp,
  FadeIn,
  haptic,
  useReducedMotion,
} from '../ui';

import {
  classesOn,
  weekDays,
  stateOf,
  fmt12,
  markOf,
  dateKey,
} from '../time';


// ─── CONFIGURATION ─────────────────────

function useScheduleStyles() {

  const {
    colors,
    isDark,
  } = useTheme();

  return useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

}

const PALETTES = [
  { background: '#E9E5FF', ink: '#5940CD' },
  { background: '#EFF9D9', ink: '#405B16' },
  { background: '#DFE9FA', ink: '#425D91' },
  { background: '#F9E5EC', ink: '#A34865' },
  { background: '#F5E9D7', ink: '#8A6134' },
];

const DARK_PALETTES = [

  {
    background: '#2B2340',
    ink: '#C4B0FF',
  },

  {
    background: '#29351F',
    ink: '#D4FA78',
  },

  {
    background: '#202D43',
    ink: '#AFCBFA',
  },

  {
    background: '#392330',
    ink: '#F1ADC4',
  },

  {
    background: '#382D20',
    ink: '#EBC794',
  },

];

const WEEKDAYS = [
  'Mon', 'Tue', 'Wed', 'Thu',
  'Fri', 'Sat', 'Sun',
];

function parseDate(key) {
  const date = new Date(`${key}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? new Date()
    : date;
}

function getWeek(date, now) {
  const monday = new Date(date);
  const offset = (monday.getDay() + 6) % 7;

  monday.setDate(monday.getDate() - offset);

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);

    return {
      key: dateKey(day),
      day: day.getDate(),
      label: dateKey(day) === dateKey(now)
        ? 'Today'
        : WEEKDAYS[index],
    };
  });
}


// ─── CALENDAR MODAL ─────────────────────

function CalendarModal({
  visible,
  selected,
  now,
  timetable,
  onSelect,
  onClose,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useScheduleStyles();


  const initial = parseDate(selected);

  const [month, setMonth] = useState(
    initial.getMonth()
  );

  const [year, setYear] = useState(
    initial.getFullYear()
  );

  const reduced = useReducedMotion();

  useEffect(() => {
    if (!visible) return;

    const date = parseDate(selected);

    setMonth(date.getMonth());
    setYear(date.getFullYear());
  }, [visible, selected]);

  const firstDay =
    (new Date(year, month, 1).getDay() + 6) % 7;

  const totalDays =
    new Date(year, month + 1, 0).getDate();

  const cells = Math.ceil(
    (firstDay + totalDays) / 7
  ) * 7;

  const today = dateKey(now);

  const monthLabel = new Date(
    year, month, 1
  ).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  function navigateMonth(direction) {
    const next = new Date(
      year,
      month + direction,
      1
    );

    haptic.soft();

    setYear(next.getFullYear());
    setMonth(next.getMonth());
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduced ? 'none' : 'slide'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={s.backdrop}>

        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Dismiss calendar"
        />

        <SafeAreaView
          edges={['bottom']}
          style={s.calendarSheet}
        >
          <View style={s.handle} />

          <View style={s.between}>
            <View style={{ flex: 1 }}>
              <NovaText
                size={24}
                weight="bold"
                style={{ letterSpacing: -0.8 }}
              >
                Pick a date.
              </NovaText>

              <NovaText
                size={12}
                color={C.muted}
                style={{ marginTop: 4 }}
              >
                Explore your timetable.
              </NovaText>
            </View>

            <MotionPressable
              feedback={false}
              onPress={onClose}
            >
              <View style={s.closeButton}>
                <Ionicons
                  name="close"
                  size={23}
                  color={C.text}
                />
              </View>
            </MotionPressable>
          </View>

          {/* Month navigation */}

          <View style={s.monthNavigation}>
            <MotionPressable
              feedback={false}
              onPress={() => navigateMonth(-1)}
              accessibilityLabel="Previous month"
            >
              <View style={s.monthArrow}>
                <Ionicons
                  name="chevron-back"
                  size={22}
                  color={C.primary}
                />
              </View>
            </MotionPressable>

            <NovaText
              size={17}
              weight="bold"
            >
              {monthLabel}
            </NovaText>

            <MotionPressable
              feedback={false}
              onPress={() => navigateMonth(1)}
              accessibilityLabel="Next month"
            >
              <View style={s.monthArrow}>
                <Ionicons
                  name="chevron-forward"
                  size={22}
                  color={C.primary}
                />
              </View>
            </MotionPressable>
          </View>

          {/* Weekday labels */}

          <View style={s.calendarWeek}>
            {WEEKDAYS.map(label => (
              <View
                key={label}
                style={s.weekLabel}
              >
                <NovaText
                  size={11}
                  weight="semibold"
                  color={C.muted}
                >
                  {label}
                </NovaText>
              </View>
            ))}
          </View>

          {/* Calendar grid */}

          <FadeIn key={`${year}-${month}`}>
            <View style={s.calendarGrid}>
              {Array.from(
                { length: cells },
                (_, index) => {
                  const day = index - firstDay + 1;

                  if (day < 1 || day > totalDays) {
                    return (
                      <View
                        key={index}
                        style={s.calendarCell}
                      />
                    );
                  }

                  const date = new Date(
                    year, month, day, 12
                  );

                  const key = dateKey(date);

                  const active = key === selected;
                  const isToday = key === today;

                  const hasClasses =
                    classesOn(timetable, key).length > 0;

                  return (
                    <View
                      key={key}
                      style={s.calendarCell}
                    >
                      <MotionPressable
                        feedback={false}
                        scaleTo={0.88}
                        accessibilityRole="button"
                        accessibilityState={{
                          selected: active,
                        }}
                        accessibilityLabel={
                          date.toDateString()
                        }
                        onPress={() => {
                          haptic.selection();
                          onSelect(key);
                        }}
                      >
                        <View
                          style={[
                            s.calendarDay,
                            isToday && s.calendarToday,
                            active && s.calendarActive,
                          ]}
                        >
                          <NovaText
                            size={15}
                            weight={
                              active || isToday
                                ? 'bold'
                                : 'medium'
                            }
                            color={
                              active
                                ? (isDark ? C.bg : '#FFFFFF')
                                : C.text
                            }
                          >
                            {day}
                          </NovaText>

                          <View
                            style={[
                              s.calendarDot,
                              {
                                opacity: hasClasses ? 1 : 0,
                                backgroundColor: active
                                  ? (isDark ? C.bg : C.lime)
                                  : C.primary,
                              },
                            ]}
                          />
                        </View>
                      </MotionPressable>
                    </View>
                  );
                }
              )}
            </View>
          </FadeIn>

          {/* Calendar legend */}

          <View style={s.calendarLegend}>
            <View style={s.legendDot} />

            <NovaText
              size={11}
              color={C.muted}
            >
              Dates with saved classes
            </NovaText>
          </View>

          <MotionPressable
            feedback={false}
            onPress={() => {
              haptic.light();
              onSelect(today);
            }}
          >
            <View style={s.todayAction}>
              <Ionicons
                name="today-outline"
                size={20}
                color={C.inverse}
              />

              <NovaText
                color={C.inverse}
                size={14}
                weight="bold"
              >
                Back to today
              </NovaText>
            </View>
          </MotionPressable>

        </SafeAreaView>
      </View>
    </Modal>
  );
}


// ─── HORIZONTAL DATE SELECTOR ──────────

function DaySelector({
  days,
  selected,
  timetable,
  onSelect,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useScheduleStyles();


  const ref = useRef(null);
  const reduced = useReducedMotion();

  const activeIndex = days.findIndex(
    day => day.key === selected
  );

  useEffect(() => {
    ref.current?.scrollTo({
      x: Math.max(0, activeIndex * 70 - 100),
      animated: !reduced,
    });
  }, [activeIndex, reduced]);

  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.days}
    >
      {days.map(day => {
        const active = day.key === selected;

        const count = classesOn(
          timetable,
          day.key
        ).length;

        return (
          <MotionPressable
            key={day.key}
            feedback={false}
            scaleTo={0.92}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (active) return;

              haptic.soft();
              onSelect(day.key);
            }}
          >
            <View
              style={[
                s.dayCard,
                active && s.dayCardActive,
              ]}
            >
              <NovaText
                size={11}
                color={
                  active
                    ? (isDark ? C.bg : '#E9E5FF')
                    : C.muted
                }
                weight="semibold"
              >
                {day.label}
              </NovaText>

              <NovaText
                size={23}
                weight="extraBold"
                color={
                  active
                    ? (isDark ? C.bg : '#FFFFFF')
                    : C.text
                }
              >
                {day.day}
              </NovaText>

              <View
                style={[
                  s.dayDot,
                  {
                    opacity: count ? 1 : 0,
                    backgroundColor: active
                      ? (isDark ? C.bg : C.lime)
                      : C.primary,
                  },
                ]}
              />
            </View>
          </MotionPressable>
        );
      })}
    </ScrollView>
  );
}


// ─── DAILY OUTLOOK ─────────────────────

function DailyOutlook({
  date,
  count,
  completed,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useScheduleStyles();


  return (
    <View style={s.outlookCard}>
      <NovaText
        size={10}
        weight="bold"
        color={isDark ? C.primary : C.primaryDark}
        style={{ letterSpacing: 1.1 }}
      >
        {date.toLocaleDateString(undefined, {
          weekday: 'long',
        }).toUpperCase()} / YOUR OUTLOOK
      </NovaText>

      <View style={s.outlookMain}>
        <View style={{ flex: 1 }}>
          <CountUp
            value={count}
            size={53}
            color={isDark ? C.primary : C.primaryDark}
            duration={450}
            style={{ letterSpacing: -2.5 }}
          />

          <NovaText
            size={13}
            color={isDark ? C.primary : C.primaryDark}
          >
            Scheduled classes
          </NovaText>
        </View>

        <View style={s.outlookIcon}>
          <Ionicons
            name="calendar-outline"
            size={40}
            color={C.primary}
          />
        </View>
      </View>

      <View style={s.outlookDivider} />

      <View style={s.outlookStats}>
        <View style={{ flex: 1 }}>
          <CountUp
            value={completed}
            size={24}
            color={isDark ? C.primary : C.primaryDark}
          />

          <NovaText
            size={11}
            color={C.secondary}
          >
            Completed
          </NovaText>
        </View>

        <View style={s.statDivider} />

        <View style={{ flex: 1 }}>
          <CountUp
            value={Math.max(0, count - completed)}
            size={24}
            color={isDark ? C.primary : C.primaryDark}
          />

          <NovaText
            size={11}
            color={C.secondary}
          >
            Remaining
          </NovaText>
        </View>
      </View>
    </View>
  );
}


// ─── CLASS STATUS ──────────────────────

function classStatus(course, now, C, isDark) {
  const state = stateOf(course, now);
  const attendance = markOf(course.color);

  if (state === 'now') {
    return {
      text: 'In progress',
      color: isDark ? C.primary : C.primaryDark,
      background: C.lavender,
    };
  }

  if (state === 'done') {
    if (attendance === 'present') {
      return {
        text: 'Present',
        color: C.green,
        background: C.greenSoft,
      };
    }

    if (attendance === 'absent') {
      return {
        text: 'Absent',
        color: C.red,
        background: C.redSoft,
      };
    }

    return {
      text: 'Completed',
      color: C.muted,
      background: C.surface,
    };
  }

  return {
    text: 'Upcoming',
    color: isDark ? C.primary : C.primaryDark,
    background: C.surface,
  };
}


// ─── CURRENT LECTURE ───────────────────

function CurrentLecture({ course }) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useScheduleStyles();


  return (
    <GradientCard
      colors={G.primary}
      style={s.liveCard}
    >
      <View style={s.between}>
        <View style={s.liveBadge}>
          <View style={s.liveDot} />

          <NovaText
            color={C.limeDark}
            size={10}
            weight="bold"
          >
            IN PROGRESS
          </NovaText>
        </View>

        <Ionicons
          name="time-outline"
          color="#FFFFFF"
          size={25}
        />
      </View>

      <NovaText
        size={23}
        weight="bold"
        color="#FFFFFF"
        style={{ marginTop: 15 }}
      >
        {course.title || course.code || 'Class'}
      </NovaText>

      <NovaText
        size={12}
        color="#E9E5FF"
        style={{ marginTop: 8 }}
      >
        {fmt12(course.start)}
        {course.end
          ? ` – ${fmt12(course.end)}`
          : ''}
      </NovaText>

      {!!course.room && (
        <View style={s.liveRoom}>
          <Ionicons
            name="location-outline"
            color="#E9E5FF"
            size={15}
          />

          <NovaText
            size={12}
            color="#E9E5FF"
          >
            {course.room}
          </NovaText>
        </View>
      )}
    </GradientCard>
  );
}


// ─── TIMELINE CLASS CARD ───────────────

function ClassCard({
  course,
  index,
  now,
  last,
  expanded,
  onToggle,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useScheduleStyles();


  const palettes = isDark
    ? DARK_PALETTES
    : PALETTES;

  const palette =
    palettes[index % palettes.length];

  const status = classStatus(course, now, C, isDark);

  return (
    <View style={s.timelineRow}>

      {/* Time */}

      <View style={s.timeColumn}>
        <NovaText
          size={11}
          weight="bold"
        >
          {fmt12(course.start)}
        </NovaText>

        {!!course.end && (
          <NovaText
            size={10}
            color={C.muted}
            style={{ marginTop: 5 }}
          >
            {fmt12(course.end)}
          </NovaText>
        )}
      </View>

      {/* Timeline connector */}

      <View style={s.timelineRail}>
        <View
          style={[
            s.timelineDot,
            { backgroundColor: palette.ink },
          ]}
        />

        {!last && <View style={s.timelineLine} />}
      </View>

      {/* Class information */}

      <View style={s.timelineContent}>
        <MotionPressable
          onPress={onToggle}
          feedback="soft"
          scaleTo={0.98}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
        >
          <View
            style={[
              s.classCard,
              { backgroundColor: palette.background },
            ]}
          >
            <View style={s.between}>
              <NovaText
                color={palette.ink}
                size={10}
                weight="semibold"
                style={{ flex: 1 }}
              >
                LECTURE {
                  String(index + 1).padStart(2, '0')
                }
              </NovaText>

              <Ionicons
                name={
                  expanded
                    ? 'chevron-up'
                    : 'chevron-down'
                }
                color={palette.ink}
                size={18}
              />
            </View>

            <NovaText
              size={16}
              weight="bold"
              style={{
                lineHeight: 23,
                marginTop: 8,
              }}
            >
              {course.title || course.code || 'Class'}
            </NovaText>

            {!!course.room && (
              <View style={s.detailRow}>
                <Ionicons
                  name="location-outline"
                  color={palette.ink}
                  size={15}
                />

                <NovaText
                  color={palette.ink}
                  size={11}
                  style={{ flex: 1 }}
                >
                  {course.room}
                </NovaText>
              </View>
            )}

            <View
              style={[
                s.statusBadge,
                {
                  backgroundColor: status.background,
                },
              ]}
            >
              <View
                style={[
                  s.statusDot,
                  { backgroundColor: status.color },
                ]}
              />

              <NovaText
                size={10}
                weight="semibold"
                color={status.color}
              >
                {status.text}
              </NovaText>
            </View>

            {expanded && (
              <FadeIn>
                <View style={s.expandedDetails}>
                  <NovaText
                    size={10}
                    color={palette.ink}
                    weight="semibold"
                  >
                    SUBJECT CODE
                  </NovaText>

                  <NovaText size={13} weight="bold">
                    {course.code || 'Not available'}
                  </NovaText>

                  <NovaText
                    size={10}
                    color={palette.ink}
                    weight="semibold"
                    style={{ marginTop: 9 }}
                  >
                    FACULTY
                  </NovaText>

                  <NovaText size={13} weight="medium">
                    {course.faculty || 'Not available'}
                  </NovaText>

                  <NovaText
                    size={10}
                    color={palette.ink}
                    weight="semibold"
                    style={{ marginTop: 9 }}
                  >
                    CLASS TIMING
                  </NovaText>

                  <NovaText size={13} weight="medium">
                    {fmt12(course.start)}
                    {course.end
                      ? ` – ${fmt12(course.end)}`
                      : ''}
                  </NovaText>
                </View>
              </FadeIn>
            )}
          </View>
        </MotionPressable>
      </View>
    </View>
  );
}


// ─── EMPTY TIMETABLE ───────────────────

function EmptySchedule({
  unavailable,
  outsideSavedRange,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useScheduleStyles();


  const missing =
    unavailable || outsideSavedRange;

  return (
    <View style={s.emptyCard}>
      <View style={s.emptyArtwork}>

        <View style={s.emptyOrbit} />

        <View style={s.emptyCalendar}>
          <View style={s.emptyCalendarHeader} />

          <View style={s.emptyCalendarGrid}>
            {Array.from(
              { length: 9 },
              (_, index) => (
                <View
                  key={index}
                  style={[
                    s.emptyCalendarCell,
                    index === 4 && {
                      backgroundColor: C.lime,
                    },
                  ]}
                />
              )
            )}
          </View>
        </View>

        <View style={s.emptySparkle}>
          <Ionicons
            name={
              missing
                ? 'cloud-offline-outline'
                : 'sparkles'
            }
            size={29}
            color={isDark ? C.limeDark : C.primary}
          />
        </View>
      </View>

      <NovaText
        size={22}
        weight="bold"
        style={{
          textAlign: 'center',
          letterSpacing: -0.7,
        }}
      >
        {missing
          ? 'Timetable unavailable.'
          : 'A little breathing room.'}
      </NovaText>

      <NovaText
        size={12}
        color={C.muted}
        style={s.emptyText}
      >
        {missing
          ? 'No saved timetable is available for this date. Try refreshing Nova or selecting another day.'
          : 'No classes are listed in your saved timetable for this day.'}
      </NovaText>
    </View>
  );
}


// ─── SYNC ERROR ────────────────────────

function SyncWarning({ error, hasSavedData }) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useScheduleStyles();


  if (!error) return null;

  return (
    <View style={s.warningCard}>
      <Ionicons
        name="cloud-offline-outline"
        size={25}
        color={C.amber}
      />

      <View style={{ flex: 1 }}>
        <NovaText
          size={13}
          color={C.amber}
          weight="bold"
        >
          Timetable sync failed
        </NovaText>

        <NovaText
          size={11}
          color={C.secondary}
          style={{ marginTop: 5 }}
        >
          {String(error)}
        </NovaText>

        <NovaText
          size={11}
          color={C.secondary}
          style={{ marginTop: 6 }}
        >
          {hasSavedData
            ? 'Showing previously saved classes. Refresh to retry.'
            : 'Refresh Nova to load your timetable.'}
        </NovaText>
      </View>
    </View>
  );
}


// ─── MAIN SCHEDULE SCREEN ──────────────

export default function Schedule({
  data,
  now = new Date(),
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useScheduleStyles();


  const today = dateKey(now);

  const [selected, setSelected] = useState(today);
  const [calendarVisible, setCalendarVisible] =
    useState(false);

  const [expanded, setExpanded] = useState(null);

  const selectedDate = parseDate(selected);

  const timetable = Array.isArray(data?.timetable)
    ? data.timetable
    : [];

  // Preserve the original upcoming-date selector.
  const defaultDays = weekDays(now) || [];

  // Allow calendar-selected dates outside the
  // original date selector to remain selected.
  const days = defaultDays.some(
    day => day.key === selected
  )
    ? defaultDays
    : getWeek(selectedDate, now);

  const list = classesOn(
    timetable,
    selected
  );

  const completed = list.filter(
    course => stateOf(course, now) === 'done'
  ).length;

  const currentClass = list.find(
    course => stateOf(course, now) === 'now'
  );

  const savedDates = timetable
    .map(course => course.date)
    .filter(date =>
      typeof date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(date)
    )
    .sort();

  const outsideSavedRange =
    savedDates.length > 0 &&
    (
      selected < savedDates[0] ||
      selected > savedDates[savedDates.length - 1]
    );

  function selectDate(key) {
    setSelected(key);
    setExpanded(null);
    setCalendarVisible(false);
  }

  function openCalendar() {
    haptic.soft();
    setCalendarVisible(true);
  }

  function closeCalendar() {
    haptic.soft();
    setCalendarVisible(false);
  }

  const monthLabel = selectedDate.toLocaleDateString(
    undefined,
    {
      month: 'long',
      year: 'numeric',
    }
  );

  const fullDateLabel = selectedDate.toLocaleDateString(
    undefined,
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }
  );

  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.container}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {/* Header and calendar button */}

        <FadeIn>
          <View style={s.between}>
            <View style={{ flex: 1 }}>
              <NovaText
                size={35}
                weight="extraBold"
                style={{ letterSpacing: -1.7 }}
              >
                Your day.
              </NovaText>

              <NovaText
                size={12}
                color={C.muted}
                style={{ marginTop: 5 }}
              >
                Everything in its own time.
              </NovaText>
            </View>

            <MotionPressable
              feedback={false}
              scaleTo={0.90}
              onPress={openCalendar}
              accessibilityRole="button"
              accessibilityLabel="Choose calendar date"
            >
              <View style={s.calendarButton}>
                <Ionicons
                  name="calendar-outline"
                  size={26}
                  color={C.primary}
                />
              </View>
            </MotionPressable>
          </View>
        </FadeIn>

        {/* Selected date */}

        <View style={s.between}>
          <View style={{ flex: 1 }}>
            <NovaText
              size={19}
              weight="bold"
              style={{ letterSpacing: -0.5 }}
            >
              {monthLabel}
            </NovaText>

            <NovaText
              size={11}
              color={C.muted}
              style={{ marginTop: 5 }}
            >
              {fullDateLabel}
            </NovaText>
          </View>

          <MotionPressable
            feedback={false}
            disabled={selected === today}
            onPress={() => {
              haptic.light();
              selectDate(today);
            }}
          >
            <View style={s.todayPill}>
              <Ionicons
                name="today-outline"
                size={15}
                color={C.primary}
              />

              <NovaText
                size={11}
                weight="semibold"
                color={isDark ? C.primary : C.primaryDark}
              >
                Today
              </NovaText>
            </View>
          </MotionPressable>
        </View>

        {/* Date selector */}

        <DaySelector
          days={days}
          selected={selected}
          timetable={timetable}
          onSelect={selectDate}
        />

        <SyncWarning
          error={data?.ttError}
          hasSavedData={timetable.length > 0}
        />

        {/* Selected-day content */}

        <FadeIn key={selected}>
          <View style={{ gap: 20 }}>

            <DailyOutlook
              date={selectedDate}
              count={list.length}
              completed={completed}
            />

            {!!currentClass && (
              <CurrentLecture course={currentClass} />
            )}

            <View style={s.between}>
              <NovaText
                size={21}
                weight="bold"
                style={{ letterSpacing: -0.6 }}
              >
                Your timeline
              </NovaText>

              <NovaText
                size={11}
                color={C.muted}
              >
                {list.length} {
                  list.length === 1
                    ? 'class'
                    : 'classes'
                }
              </NovaText>
            </View>

            {!list.length ? (
              <EmptySchedule
                unavailable={
                  !!data?.ttError ||
                  !timetable.length
                }
                outsideSavedRange={outsideSavedRange}
              />
            ) : (
              <View>
                {list.map((course, index) => {
                  const key =
                    `${selected}-${course.start}-${course.code}-${index}`;

                  return (
                    <ClassCard
                      key={key}
                      course={course}
                      index={index}
                      now={now}
                      last={index === list.length - 1}
                      expanded={expanded === key}
                      onToggle={() => {
                        setExpanded(previous =>
                          previous === key
                            ? null
                            : key
                        );
                      }}
                    />
                  );
                })}
              </View>
            )}

          </View>
        </FadeIn>

        {/* Footer */}

        {!!data?.savedAt && (
          <View style={s.footer}>
            <Ionicons
              name="cloud-done-outline"
              size={15}
              color={C.muted}
            />

            <NovaText
              size={10}
              color={C.muted}
              style={{ flexShrink: 1 }}
            >
              Last sync: {
                new Date(data.savedAt).toLocaleString()
              }
            </NovaText>
          </View>
        )}

      </ScrollView>

      <CalendarModal
        visible={calendarVisible}
        selected={selected}
        now={now}
        timetable={timetable}
        onSelect={selectDate}
        onClose={closeCalendar}
      />
    </>
  );
}


// ─── STYLES ────────────────────────────

function createStyles(C, isDark) {

  return StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 35,
    gap: 20,
  },

  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  // Header

  calendarButton: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: C.lavender,
    borderWidth: 1,
    borderColor: C.lavenderDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },

  todayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: R.pill,
    backgroundColor: C.lavender,
  },

  // Date selector

  days: {
    gap: 9,
    paddingVertical: 4,
  },

  dayCard: {
    width: 61,
    minHeight: 92,
    borderRadius: 21,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
  },

  dayCardActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
    ...shadow(1, isDark),
  },

  dayDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },

  // Daily outlook

  outlookCard: {
    backgroundColor: C.lavender,
    borderRadius: 28,
    padding: 21,
    gap: 12,
  },

  outlookMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  outlookIcon: {
    width: 79,
    height: 79,
    borderRadius: 26,
    backgroundColor: isDark
      ? C.primarySoft
      : 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-8deg' }],
  },

  outlookDivider: {
    height: 1,
    backgroundColor: C.lavenderDeep,
    marginVertical: 4,
  },

  outlookStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },

  statDivider: {
    height: 38,
    width: 1,
    backgroundColor: C.lavenderDeep,
  },

  // Current class

  liveCard: {
    borderRadius: 27,
    padding: 20,
  },

  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.lime,
    borderRadius: R.pill,
    paddingHorizontal: 11,
    paddingVertical: 7,
    gap: 6,
  },

  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.limeDark,
  },

  liveRoom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },

  // Timeline

  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },

  timeColumn: {
    width: 58,
    paddingTop: 17,
  },

  timelineRail: {
    width: 11,
    alignItems: 'center',
    paddingTop: 19,
  },

  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  timelineLine: {
    width: 2,
    backgroundColor: C.lavenderDeep,
    flex: 1,
    marginTop: 4,
  },

  timelineContent: {
    flex: 1,
    minWidth: 0,
    paddingBottom: 13,
  },

  classCard: {
    padding: 16,
    borderRadius: 23,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 9,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: R.pill,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 5,
    marginTop: 12,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  expandedDetails: {
    borderTopWidth: 1,
    borderTopColor: isDark
      ? 'rgba(255,255,255,0.12)'
      : 'rgba(0,0,0,0.08)',
    paddingTop: 15,
    marginTop: 15,
    gap: 4,
  },

  // Empty state

  emptyCard: {
    backgroundColor: C.surface,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    padding: 24,
    gap: 14,
  },

  emptyArtwork: {
    width: 150,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyOrbit: {
    position: 'absolute',
    width: 125,
    height: 125,
    borderRadius: 65,
    borderWidth: 1,
    borderColor: C.lavenderDeep,
    backgroundColor: C.lavenderSoft,
  },

  emptyCalendar: {
    width: 89,
    height: 99,
    backgroundColor: C.lavender,
    borderRadius: 17,
    overflow: 'hidden',
    transform: [{ rotate: '-9deg' }],
  },

  emptyCalendarHeader: {
    height: 24,
    backgroundColor: C.primary,
  },

  emptyCalendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 11,
    gap: 6,
  },

  emptyCalendarCell: {
    width: 17,
    height: 13,
    borderRadius: 4,
    backgroundColor: C.lavenderDeep,
  },

  emptySparkle: {
    position: 'absolute',
    right: 5,
    top: 12,
    backgroundColor: C.lime,
    padding: 8,
    borderRadius: 18,
  },

  emptyText: {
    textAlign: 'center',
    lineHeight: 20,
  },

  // Calendar modal

  backdrop: {
    flex: 1,
    backgroundColor: isDark
      ? 'rgba(0,0,0,0.65)'
      : 'rgba(22,21,45,0.4)',
    justifyContent: 'flex-end',
  },

  calendarSheet: {
    backgroundColor: isDark ? C.panel : C.bg,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 18,
  },

  handle: {
    width: 38,
    height: 5,
    backgroundColor: C.lavenderDeep,
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 12,
  },

  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 6,
  },

  monthArrow: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: C.lavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  calendarWeek: {
    flexDirection: 'row',
  },

  weekLabel: {
    flex: 1,
    alignItems: 'center',
  },

  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  calendarCell: {
    width: `${100 / 7}%`,
    padding: 3,
  },

  calendarDay: {
    minHeight: 44,
    borderRadius: 13,
    backgroundColor: C.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 4,
  },

  calendarToday: {
    borderColor: C.primary,
  },

  calendarActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },

  calendarDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },

  calendarLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.primary,
  },

  todayAction: {
    backgroundColor: C.primary,
    borderRadius: 19,
    minHeight: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
  },

  // Warning and footer

  warningCard: {
    flexDirection: 'row',
    backgroundColor: C.amberSoft,
    borderRadius: 21,
    padding: 15,
    gap: 12,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
});

}
