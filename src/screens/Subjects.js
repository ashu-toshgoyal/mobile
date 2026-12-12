
import {
  useState,
  useMemo,
  useEffect,
  useRef,
} from 'react';

import {
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  R,
  M,
  shadow,
} from '../theme';

import { useTheme } from '../ThemeContext';

import {
  NovaText,
  MotionPressable,
  CountUp,
  FadeIn,
  haptic,
  useReducedMotion,
} from '../ui';

import {
  pct,
  canSkip,
  needed,
} from '../calc';


// ======================================================
// EDITORIAL SUBJECT PALETTES
// ======================================================

function useSubjectStyles() {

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

  {
    background: '#E5DFFF',
    ink: '#5940B5',
    accent: '#B5A5F1',
  },

  {
    background: '#E8F4CE',
    ink: '#405B16',
    accent: '#B8D58A',
  },

  {
    background: '#DFE9FA',
    ink: '#425D91',
    accent: '#A3BADF',
  },

  {
    background: '#F9E5EC',
    ink: '#A34865',
    accent: '#E3A8BC',
  },

  {
    background: '#F5E9D7',
    ink: '#8A6134',
    accent: '#D9BE96',
  },

  {
    background: '#DFEFEA',
    ink: '#396D60',
    accent: '#A6CEC0',
  },

];


// ======================================================
// HELPERS
// ======================================================

const DARK_PALETTES = [

  {
    background: '#2B2340',
    ink: '#C4B0FF',
    accent: '#625086',
  },

  {
    background: '#29351F',
    ink: '#D4FA78',
    accent: '#526B36',
  },

  {
    background: '#202D43',
    ink: '#AFCBFA',
    accent: '#45618A',
  },

  {
    background: '#392330',
    ink: '#F1ADC4',
    accent: '#80465C',
  },

  {
    background: '#382D20',
    ink: '#EBC794',
    accent: '#80603B',
  },

  {
    background: '#20352F',
    ink: '#A0DFCC',
    accent: '#417568',
  },

];

const subjectName = course =>
  course?.name ||
  course?.title ||
  'Unnamed subject';


const stamp = date => {

  const [dd, mm, yy] =
    String(date || '').split('/').map(Number);

  return yy
    ? new Date(yy, mm - 1, dd).getTime()
    : 0;

};


const getPalette = (index, isDark = false) => {

  const palettes = isDark
    ? DARK_PALETTES
    : PALETTES;

  return palettes[index % palettes.length];

};


function logStatus(log) {

  if (log.absent) return 'absent';

  if (log.present) return 'present';

  return 'unknown';

}


function subjectIcon(course) {

  const name = subjectName(course).toLowerCase();

  if (/math|calculus|algebra/.test(name)) {
    return 'calculator-outline';
  }

  if (/physics|chemistry/.test(name)) {
    return 'flask-outline';
  }

  if (/computer|programming|coding/.test(name)) {
    return 'code-slash-outline';
  }

  if (/electronics|electrical/.test(name)) {
    return 'hardware-chip-outline';
  }

  if (/graphics|drawing/.test(name)) {
    return 'pencil-outline';
  }

  if (/english|communication/.test(name)) {
    return 'chatbubbles-outline';
  }

  return 'book-outline';

}


// ======================================================
// EDITORIAL PAGE HEADER
// ======================================================

function JournalHeader({ count }) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  return (

    <View style={s.header}>

      <View style={s.eyebrow}>

        <View style={s.eyebrowDot} />

        <NovaText
          size={10}
          weight="bold"
          color={isDark ? C.primary : C.primaryDark}
          style={{ letterSpacing: 1.5 }}
        >
          ACADEMIC JOURNAL
        </NovaText>

      </View>

      <NovaText
        size={35}
        weight="extraBold"
        style={s.editorialTitle}
      >
        Small steps.
      </NovaText>

      <NovaText
        size={35}
        weight="extraBold"
        color={C.primary}
        style={s.editorialTitle}
      >
        Big progress.
      </NovaText>

      <NovaText
        size={12}
        color={C.muted}
        style={{ marginTop: 9 }}
      >
        {count} subjects · Your semester journey
      </NovaText>

    </View>

  );

}


// ======================================================
// SUBJECT SELECTOR
// ======================================================

function SubjectSelector({

  courses,
  selected,
  onSelect,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  return (

    <ScrollView

      horizontal

      showsHorizontalScrollIndicator={false}

      contentContainerStyle={s.subjectSelector}

    >

      {courses.map((course, index) => {

        const palette = getPalette(index, isDark);

        const active = selected === index;

        return (

          <MotionPressable

            key={course.code}

            feedback={false}

            scaleTo={0.94}

            accessibilityRole="button"

            accessibilityState={{
              selected: active,
            }}

            accessibilityLabel={subjectName(course)}

            onPress={() => onSelect(index)}

          >

            <View

              style={[

                s.subjectChip,

                {
                  backgroundColor: active
                    ? C.text
                    : palette.background,
                },

              ]}

            >

              <Ionicons

                name={subjectIcon(course)}

                size={22}

                color={
                  active
                    ? C.inverse
                    : palette.ink
                }

              />

              <NovaText

                size={11}

                weight="semibold"

                color={
                  active
                    ? C.inverse
                    : palette.ink
                }

                numberOfLines={2}

                style={{ lineHeight: 16 }}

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
// EDITORIAL ATTENDANCE CARD
// ======================================================

function EditorialCard({

  course,
  index,
  count,
  width,
  onPress,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  const palette = getPalette(index, isDark);

  const a = course.attended || 0;

  const t = course.total || 0;

  const value = t ? pct(a, t) : 0;

  return (

    <View style={{ width }}>

      <MotionPressable

        onPress={onPress}

        feedback="light"

        scaleTo={0.985}

        accessibilityRole="button"

        accessibilityLabel={
          `Open ${subjectName(course)} details`
        }

      >

        <View

          style={[
            s.editorialCard,
            {
              backgroundColor: palette.background,
            },
          ]}

        >

          {/* Decorative concentric circles */}

          <View
            pointerEvents="none"
            style={[
              s.orbitLarge,
              {
                borderColor: palette.accent,
              },
            ]}
          />

          <View
            pointerEvents="none"
            style={[
              s.orbitMedium,
              {
                borderColor: palette.accent,
              },
            ]}
          />

          <View
            pointerEvents="none"
            style={[
              s.orbitSmall,
              {
                backgroundColor: palette.accent,
              },
            ]}
          />


          {/* Subject number and action */}

          <View style={s.between}>

            <NovaText

              size={11}

              weight="bold"

              color={palette.ink}

              style={{ letterSpacing: 1.2 }}

            >

              SUBJECT {
                String(index + 1).padStart(2, '0')
              } / {
                String(count).padStart(2, '0')
              }

            </NovaText>

            <View
              style={[
                s.editorialArrow,
                {
                  backgroundColor:
                    isDark
                      ? 'rgba(255,255,255,0.08)'
                      : 'rgba(255,255,255,0.45)',
                },
              ]}
            >

              <Ionicons

                name="arrow-forward-outline"

                size={22}

                color={palette.ink}

              />

            </View>

          </View>


          {/* Full subject name */}

          <NovaText

            size={23}

            weight="bold"

            color={C.text}

            style={s.editorialSubjectName}

          >

            {subjectName(course)}

          </NovaText>


          {/* Main attendance number */}

          <View style={s.scoreArea}>

            {t ? (

              <View style={s.scoreRow}>

                <CountUp

                  value={value}

                  decimals={1}

                  size={width < 340 ? 63 : 76}

                  color={palette.ink}

                  duration={600}

                  style={{
                    letterSpacing: -4.5,
                    flexShrink: 1,
                  }}

                />

                <NovaText

                  size={30}

                  weight="semibold"

                  color={palette.ink}

                  style={{ marginBottom: 8 }}

                >

                  %

                </NovaText>

              </View>

            ) : (

              <NovaText
                size={70}
                color={palette.ink}
                weight="bold"
              >
                —
              </NovaText>

            )}

            <NovaText

              size={10}

              weight="bold"

              color={palette.ink}

              style={{
                letterSpacing: 1.4,
              }}

            >

              ATTENDANCE SCORE

            </NovaText>

          </View>


          <View
            style={[
              s.editorialDivider,
              {
                backgroundColor: palette.accent,
              },
            ]}
          />


          {/* Attendance statistics */}

          <View style={s.editorialStats}>

            <EditorialStat

              label="Attended"

              value={a}

              color={palette.ink}

            />

            <EditorialStat

              label="Not attended"

              value={Math.max(0, t - a)}

              color={palette.ink}

            />

            <EditorialStat

              label="Total"

              value={t}

              color={palette.ink}

            />

          </View>

        </View>

      </MotionPressable>

    </View>

  );

}


function EditorialStat({

  label,
  value,
  color,

}) {

  return (

    <View style={{ flex: 1 }}>

      <CountUp

        value={value}

        size={26}

        color={color}

        duration={400}

      />

      <NovaText

        color={color}

        size={10}

        weight="medium"

        style={{ marginTop: 5 }}

      >

        {label}

      </NovaText>

    </View>

  );

}


// ======================================================
// CAROUSEL PAGINATION
// ======================================================

function Pagination({

  count,
  selected,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  return (

    <View style={s.pagination}>

      {Array.from({ length: count }).map((_, index) => (

        <View

          key={index}

          style={[

            s.paginationDot,

            selected === index &&

              s.paginationActive,

          ]}

        />

      ))}

    </View>

  );

}


// ======================================================
// PRECISION ATTENDANCE RULER
// ======================================================

function AttendanceRuler({

  value,
  target,
  color,
  hasRecords,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  const progress = useRef(
    new Animated.Value(value)
  ).current;

  const reduced = useReducedMotion();

  useEffect(() => {

    if (reduced) {

      progress.setValue(value);

      return;

    }

    const animation = Animated.spring(

      progress,

      {

        toValue: value,

        ...M.softSpring,

        useNativeDriver: false,

      }

    );

    animation.start();

    return () => animation.stop();

  }, [value, progress, reduced]);


  const fillWidth = progress.interpolate({

    inputRange: [0, 100],

    outputRange: ['0%', '100%'],

    extrapolate: 'clamp',

  });


  return (

    <View style={s.rulerCard}>

      <View style={s.between}>

        <NovaText
          size={15}
          weight="bold"
        >
          Your position
        </NovaText>

        <View style={s.targetBadge}>

          <NovaText

            size={11}

            weight="semibold"

            color={isDark ? C.primary : C.primaryDark}

          >

            {target}% target

          </NovaText>

        </View>

      </View>


      {/* Precision ruler */}

      <View style={s.ruler}>

        {Array.from({ length: 41 }).map((_, index) => {

          const mark = index * 2.5;

          const active = hasRecords && mark <= value;

          const major = index % 10 === 0;

          return (

            <View

              key={index}

              style={{

                width: 3,

                height: major ? 32 : 20,

                borderRadius: 2,

                backgroundColor: active
                  ? color
                  : C.track,

              }}

            />

          );

        })}

        {/* Target marker */}

        <View

          pointerEvents="none"

          style={[
            s.rulerTarget,
            {
              left: `${Math.min(100, Math.max(0, target))}%`,
            },
          ]}

        />

      </View>


      {/* Animated baseline */}

      <View style={s.rulerTrack}>

        <Animated.View

          style={[
            s.rulerFill,
            {
              width: fillWidth,
              backgroundColor: color,
            },
          ]}

        />

      </View>


      <View style={s.rulerLabels}>

        <NovaText size={10} color={C.muted}>
          0%
        </NovaText>

        <NovaText size={10} color={C.muted}>
          25%
        </NovaText>

        <NovaText size={10} color={C.muted}>
          50%
        </NovaText>

        <NovaText size={10} color={C.muted}>
          75%
        </NovaText>

        <NovaText size={10} color={C.muted}>
          100%
        </NovaText>

      </View>

      <NovaText

        size={11}

        color={C.muted}

        style={{ marginTop: 14 }}

      >

        {!hasRecords
          ? 'Attendance records are not available.'
          : value >= target
            ? `${(value - target).toFixed(1)} percentage points above your target.`
            : `${(target - value).toFixed(1)} percentage points below your target.`}

      </NovaText>

    </View>

  );

}


// ======================================================
// ATTENDANCE BUFFER
// ======================================================

function AttendancePosition({

  course,
  target,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  const a = course.attended || 0;

  const t = course.total || 0;

  if (!t) {

    return (

      <View style={s.positionCard}>

        <NovaText
          size={14}
          weight="bold"
        >
          No attendance records
        </NovaText>

        <NovaText
          size={11}
          color={C.muted}
        >
          Refresh Nova to load your records.
        </NovaText>

      </View>

    );

  }

  const value = pct(a, t);

  const below = value < target;

  const skip = Math.max(
    0,
    canSkip(a, t, target) || 0
  );

  const need = needed(a, t, target);

  const number = below ? need : skip;

  const color = below

    ? C.red

    : skip > 0

      ? (isDark ? C.lime : C.limeDark)

      : C.amber;


  const background = below

    ? C.redSoft

    : skip > 0

      ? C.limeSoft

      : C.amberSoft;


  return (

    <View
      style={[
        s.positionCard,
        {
          backgroundColor: background,
        },
      ]}
    >

      <View style={s.positionHeader}>

        <View style={s.positionIcon}>

          <Ionicons

            name={
              below
                ? 'trending-up-outline'
                : 'shield-checkmark-outline'
            }

            size={25}

            color={color}

          />

        </View>

        <View style={{ flex: 1 }}>

          <NovaText

            size={12}

            color={color}

            weight="semibold"

          >

            {below
              ? 'Your recovery plan'
              : 'Available attendance buffer'}

          </NovaText>

          <View style={s.positionNumber}>

            {Number.isFinite(number) ? (

              <>

                <CountUp

                  value={number}

                  size={34}

                  color={color}

                  duration={350}

                />

                <NovaText

                  size={15}

                  weight="semibold"

                  color={color}

                >

                  {number === 1 ? 'class' : 'classes'}

                </NovaText>

              </>

            ) : (

              <NovaText
                size={18}
                color={color}
                weight="bold"
              >
                Target unavailable
              </NovaText>

            )}

          </View>

        </View>

      </View>

      <NovaText

        size={12}

        color={color}

        style={{ lineHeight: 20 }}

      >

        {below

          ? Number.isFinite(need)

            ? `Attend the next ${need} consecutive classes to reach ${target}%.`

            : 'This target cannot currently be reached.'

          : skip > 0

            ? `You can miss ${skip} more classes while remaining at or above ${target}%.`

            : 'You cannot miss another class without falling below your target.'}

      </NovaText>

    </View>

  );

}


// ======================================================
// LECTURE JOURNEY
// ======================================================

function LectureJourney({

  logs,
  onRecordPress,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  const ordered = [...logs].sort(

    (a, b) => stamp(a.date) - stamp(b.date)

  );

  const present = logs.filter(

    log => logStatus(log) === 'present'

  ).length;

  const absent = logs.filter(

    log => logStatus(log) === 'absent'

  ).length;


  return (

    <View style={{ gap: 13 }}>

      <View style={s.between}>

        <NovaText

          size={20}

          weight="bold"

          style={{ letterSpacing: -0.6 }}

        >

          Lecture journey

        </NovaText>

        <NovaText

          size={11}

          color={C.muted}

        >

          {logs.length} records

        </NovaText>

      </View>


      <View style={s.journeyCard}>

        {ordered.length ? (

          <>

            <View style={s.heatmap}>

              {ordered.map((log, index) => {

                const status = logStatus(log);

                const backgroundColor =

                  status === 'present'

                    ? (isDark ? '#548B66' : '#A7C6AC')

                    : status === 'absent'

                      ? (isDark ? '#AC5872' : '#EDB3C3')

                      : C.lavenderDeep;

                return (

                  <MotionPressable

                    key={`${log.date}-${index}`}

                    feedback="light"

                    scaleTo={0.8}

                    accessibilityRole="button"

                    accessibilityLabel={
                      `${log.date}, ${status}`
                    }

                    onPress={() =>
                      onRecordPress(log)
                    }

                  >

                    <View
                      style={[
                        s.heatCell,
                        { backgroundColor },
                      ]}
                    />

                  </MotionPressable>

                );

              })}

            </View>


            <View style={s.journeyLegend}>

              <Legend

                color={isDark ? "#548B66" : "#A7C6AC"}

                label={`Present (${present})`}

              />

              <Legend

                color={isDark ? "#AC5872" : "#EDB3C3"}

                label={`Absent (${absent})`}

              />

              <Legend

                color={C.lavenderDeep}

                label="Unknown"

              />

            </View>

            <NovaText

              size={10}

              color={C.muted}

              style={{ marginTop: 12 }}

            >

              Oldest to newest · Tap a cell to view its record.

            </NovaText>

          </>

        ) : (

          <View style={s.emptyHistory}>

            <Ionicons

              name="calendar-clear-outline"

              size={30}

              color={C.primary}

            />

            <NovaText

              color={C.muted}

              size={12}

            >

              No lecture records available.

            </NovaText>

          </View>

        )}

      </View>

    </View>

  );

}


function Legend({ color, label }) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  return (

    <View style={s.legendItem}>

      <View
        style={[
          s.legendDot,
          { backgroundColor: color },
        ]}
      />

      <NovaText
        size={10}
        color={C.muted}
      >

        {label}

      </NovaText>

    </View>

  );

}


// ======================================================
// SELECTED LECTURE RECORD
// ======================================================

function SelectedRecord({

  record,
  onClose,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  if (!record) return null;

  const status = logStatus(record);

  const color =

    status === 'present'

      ? C.green

      : status === 'absent'

        ? C.red

        : C.muted;

  const background =

    status === 'present'

      ? C.greenSoft

      : status === 'absent'

        ? C.redSoft

        : C.lavenderSoft;


  return (

    <FadeIn>

      <View
        style={[
          s.recordPreview,
          { backgroundColor: background },
        ]}
      >

        <Ionicons

          name={
            status === 'present'

              ? 'checkmark-circle-outline'

              : status === 'absent'

                ? 'close-circle-outline'

                : 'help-circle-outline'
          }

          size={28}

          color={color}

        />

        <View style={{ flex: 1 }}>

          <NovaText

            size={14}

            weight="bold"

            color={color}

          >

            {record.date}

          </NovaText>

          <NovaText

            size={11}

            color={color}

            style={{ marginTop: 4 }}

          >

            {record.day ? `${record.day} · ` : ''}

            {status.charAt(0).toUpperCase() + status.slice(1)}

          </NovaText>

        </View>

        <MotionPressable

          feedback="light"

          onPress={onClose}

          accessibilityLabel="Close record preview"

        >

          <Ionicons

            name="close"

            size={22}

            color={color}

          />

        </MotionPressable>

      </View>

    </FadeIn>

  );

}


// ======================================================
// FULL-SCREEN JOURNAL BUTTON
// ======================================================

function ExploreButton({ onPress }) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  return (

    <MotionPressable

      feedback="selection"

      scaleTo={0.97}

      onPress={onPress}

      accessibilityRole="button"

    >

      <View style={s.exploreButton}>

        <View style={{ flex: 1 }}>

          <NovaText

            size={14}

            color={isDark ? C.text : C.inverse}

            weight="semibold"

          >

            Explore lecture records

          </NovaText>

          <NovaText

            size={10}

            color={isDark ? C.muted : "#C7C3DB"}

            style={{ marginTop: 4 }}

          >

            View your complete attendance journal

          </NovaText>

        </View>

        <View style={s.exploreArrow}>

          <Ionicons

            name="arrow-forward"

            size={23}

            color={C.limeDark}

          />

        </View>

      </View>

    </MotionPressable>

  );

}


// ======================================================
// JOURNAL FILTER
// ======================================================

function JournalFilters({

  filter,
  setFilter,
  logs,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  const options = [

    {
      key: 'all',
      label: 'All',
      count: logs.length,
    },

    {
      key: 'present',
      label: 'Present',
      count: logs.filter(
        log => logStatus(log) === 'present'
      ).length,
    },

    {
      key: 'absent',
      label: 'Absent',
      count: logs.filter(
        log => logStatus(log) === 'absent'
      ).length,
    },

    {
      key: 'unknown',
      label: 'Unknown',
      count: logs.filter(
        log => logStatus(log) === 'unknown'
      ).length,
    },

  ];

  return (

    <ScrollView

      horizontal

      showsHorizontalScrollIndicator={false}

      contentContainerStyle={{
        gap: 8,
        paddingVertical: 5,
      }}

    >

      {options.map(item => {

        const active = item.key === filter;

        return (

          <MotionPressable

            key={item.key}

            feedback={false}

            accessibilityRole="button"

            accessibilityState={{
              selected: active,
            }}

            onPress={() => {

              if (active) return;

              haptic.selection();

              setFilter(item.key);

            }}

          >

            <View

              style={[
                s.journalFilter,
                active && {
                  backgroundColor: C.text,
                },
              ]}

            >

              <NovaText

                size={11}

                weight="semibold"

                color={
                  active
                    ? C.inverse
                    : C.secondary
                }

              >

                {item.label} ({item.count})

              </NovaText>

            </View>

          </MotionPressable>

        );

      })}

    </ScrollView>

  );

}


// ======================================================
// JOURNAL RECORD ROW
// ======================================================

function JournalRecord({ log, last }) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  const status = logStatus(log);

  const color =

    status === 'present'

      ? C.green

      : status === 'absent'

        ? C.red

        : C.muted;


  const background =

    status === 'present'

      ? C.greenSoft

      : status === 'absent'

        ? C.redSoft

        : C.lavenderSoft;


  return (

    <View

      style={[
        s.journalRecord,
        !last && s.recordDivider,
      ]}

    >

      <View
        style={[
          s.journalRecordIcon,
          { backgroundColor: background },
        ]}
      >

        <Ionicons

          name={

            status === 'present'

              ? 'checkmark'

              : status === 'absent'

                ? 'close'

                : 'help-outline'

          }

          size={21}

          color={color}

        />

      </View>

      <View style={{ flex: 1 }}>

        <NovaText

          size={14}

          weight="bold"

        >

          {log.date || 'Unknown date'}

        </NovaText>

        <NovaText

          size={11}

          color={C.muted}

          style={{ marginTop: 4 }}

        >

          {log.day || ''}

        </NovaText>

      </View>

      <NovaText

        size={11}

        weight="semibold"

        color={color}

      >

        {status.charAt(0).toUpperCase() + status.slice(1)}

      </NovaText>

    </View>

  );

}


// ======================================================
// FULL-SCREEN LECTURE JOURNAL
// ======================================================

function FullJournal({

  course,
  palette,
  target,
  onClose,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  const [filter, setFilter] = useState('all');

  const logs = Array.isArray(course.logs)
    ? course.logs
    : [];

  const a = course.attended || 0;

  const t = course.total || 0;

  const value = t ? pct(a, t) : 0;

  const filtered = [...logs]

    .filter(log =>

      filter === 'all' ||

      logStatus(log) === filter

    )

    .sort(

      (a, b) => stamp(b.date) - stamp(a.date)

    );


  return (

    <SafeAreaView style={s.fullJournal}>

      {/* Journal navigation */}

      <View style={s.journalHeader}>

        <MotionPressable

          feedback="light"

          onPress={onClose}

          accessibilityRole="button"

          accessibilityLabel="Return to subjects"

        >

          <View style={s.backButton}>

            <Ionicons

              name="arrow-back"

              size={24}

              color={C.text}

            />

          </View>

        </MotionPressable>

        <NovaText

          size={15}

          weight="bold"

        >

          Lecture journal

        </NovaText>

        <View style={{ width: 44 }} />

      </View>


      <ScrollView

        showsVerticalScrollIndicator={false}

        contentContainerStyle={s.journalContent}

      >

        <FadeIn>

          <View

            style={[
              s.journalHero,
              {
                backgroundColor: palette.background,
              },
            ]}

          >

            <Ionicons

              name={subjectIcon(course)}

              size={32}

              color={palette.ink}

            />

            <NovaText

              size={26}

              weight="bold"

              style={{
                marginTop: 15,
                letterSpacing: -0.8,
              }}

            >

              {subjectName(course)}

            </NovaText>


            {/* Course code appears only here */}

            <NovaText

              size={12}

              color={palette.ink}

              weight="semibold"

              style={{ marginTop: 7 }}

            >

              {course.code}

            </NovaText>

            {t ? (

              <CountUp

                value={value}

                decimals={1}

                suffix="%"

                size={62}

                duration={650}

                color={palette.ink}

                style={{
                  marginTop: 15,
                  letterSpacing: -3,
                }}

              />

            ) : (

              <NovaText
                size={55}
                color={palette.ink}
              >
                —
              </NovaText>

            )}

            <NovaText

              size={12}

              color={palette.ink}

            >

              {a}/{t} attended · Target {target}%

            </NovaText>

          </View>

        </FadeIn>


        <AttendancePosition

          course={course}

          target={target}

        />


        <View style={s.between}>

          <NovaText

            size={21}

            weight="bold"

            style={{ letterSpacing: -0.6 }}

          >

            Lecture records

          </NovaText>

          <NovaText

            size={11}

            color={C.muted}

          >

            {logs.length} entries

          </NovaText>

        </View>


        <JournalFilters

          filter={filter}

          setFilter={setFilter}

          logs={logs}

        />


        <FadeIn key={filter}>

          <View style={s.recordsCard}>

            {filtered.length ? (

              filtered.map((log, index) => (

                <JournalRecord

                  key={`${log.date}-${index}`}

                  log={log}

                  last={index === filtered.length - 1}

                />

              ))

            ) : (

              <View style={s.emptyHistory}>

                <Ionicons

                  name="document-text-outline"

                  size={34}

                  color={C.primary}

                />

                <NovaText

                  size={12}

                  color={C.muted}

                >

                  {logs.length

                    ? 'No matching records.'

                    : 'No daily records available.'}

                </NovaText>

              </View>

            )}

          </View>

        </FadeIn>

      </ScrollView>

    </SafeAreaView>

  );

}


// ======================================================
// MAIN SUBJECTS SCREEN
// ======================================================

export default function Subjects({

  data,
  target,
  open,
  setOpen,

}) {

  const {
    colors: C,
    isDark,
  } = useTheme();

  const s = useSubjectStyles();



  const { width } = useWindowDimensions();

  const reduced = useReducedMotion();

  const cardWidth = Math.max(1, width - 40);

  const carousel = useRef(null);

  const lastIndex = useRef(0);

  const [selected, setSelected] = useState(0);

  const [record, setRecord] = useState(null);

  const courses = Array.isArray(data?.courses)

    ? data.courses

    : [];


  const index = Math.min(

    selected,

    Math.max(0, courses.length - 1)

  );


  const course = courses[index];

  const palette = getPalette(index, isDark);

  const logs = Array.isArray(course?.logs)

    ? course.logs

    : [];


  const value = course?.total

    ? pct(course.attended, course.total)

    : 0;


  const openedCourse = courses.find(

    item => item.code === open

  );

  const openedIndex = courses.findIndex(

    item => item.code === open

  );


  // Preserve navigation from the Home screen.

  useEffect(() => {

    if (openedIndex < 0) return;

    setSelected(openedIndex);

    lastIndex.current = openedIndex;

    setRecord(null);

  }, [openedIndex]);


  useEffect(() => {

    lastIndex.current = index;

    carousel.current?.scrollTo({

      x: index * cardWidth,

      animated: false,

    });

  }, [cardWidth, openedIndex, courses.length]);


  function selectSubject(nextIndex) {

    if (nextIndex === lastIndex.current) return;

    lastIndex.current = nextIndex;

    setSelected(nextIndex);

    setRecord(null);

    haptic.selection();

    carousel.current?.scrollTo({

      x: nextIndex * cardWidth,

      animated: !reduced,

    });

  }


  function onCarouselEnd(event) {

    const nextIndex = Math.max(

      0,

      Math.min(

        courses.length - 1,

        Math.round(

          event.nativeEvent.contentOffset.x / cardWidth

        )

      )

    );

    if (nextIndex === lastIndex.current) return;

    lastIndex.current = nextIndex;

    setSelected(nextIndex);

    setRecord(null);

    haptic.selection();

  }


  // Empty state.

  if (!courses.length) {

    return (

      <View style={s.emptyScreen}>

        <Ionicons

          name="library-outline"

          size={52}

          color={C.primary}

        />

        <NovaText

          size={22}

          weight="bold"

        >

          Your journal is empty.

        </NovaText>

        <NovaText

          size={12}

          color={C.muted}

        >

          Refresh Nova to load your subjects.

        </NovaText>

      </View>

    );

  }


  return (

    <>

      <ScrollView

        style={{ flex: 1 }}

        contentContainerStyle={s.container}

        showsVerticalScrollIndicator={false}

      >

        <FadeIn>

          <JournalHeader count={courses.length} />

        </FadeIn>


        {/* SUBJECT COLLECTION */}

        <View style={{ gap: 14 }}>

          <View style={s.between}>

            <NovaText

              size={15}

              weight="bold"

            >

              Your subjects

            </NovaText>

            <NovaText

              size={11}

              color={C.muted}

            >

              {String(index + 1).padStart(2, '0')}

              {' / '}

              {String(courses.length).padStart(2, '0')}

            </NovaText>

          </View>

          <SubjectSelector

            courses={courses}

            selected={index}

            onSelect={selectSubject}

          />

        </View>


        {/* SWIPEABLE EDITORIAL CAROUSEL */}

        <ScrollView

          ref={carousel}

          horizontal

          pagingEnabled

          decelerationRate="fast"

          snapToInterval={cardWidth}

          showsHorizontalScrollIndicator={false}

          onMomentumScrollEnd={onCarouselEnd}

          onContentSizeChange={() => {

            carousel.current?.scrollTo({

              x: lastIndex.current * cardWidth,

              animated: false,

            });

          }}

          style={{ width: cardWidth }}

        >

          {courses.map((item, i) => (

            <EditorialCard

              key={item.code}

              course={item}

              index={i}

              count={courses.length}

              width={cardWidth}

              onPress={() => {

                setSelected(i);

                lastIndex.current = i;

                setOpen(item.code);

              }}

            />

          ))}

        </ScrollView>


        <Pagination

          count={courses.length}

          selected={index}

        />


        {/* SELECTED SUBJECT INFORMATION */}

        <FadeIn key={course.code}>

          <View style={{ gap: 19 }}>

            <AttendanceRuler

              value={value}

              target={target}

              color={palette.ink}

              hasRecords={!!course.total}

            />


            <AttendancePosition

              course={course}

              target={target}

            />


            <LectureJourney

              logs={logs}

              onRecordPress={setRecord}

            />


            <SelectedRecord

              record={record}

              onClose={() => setRecord(null)}

            />


            <ExploreButton

              onPress={() => setOpen(course.code)}

            />

          </View>

        </FadeIn>


        <NovaText

          size={10}

          color={C.muted}

          style={s.footer}

        >

          Every class is a small step forward.

        </NovaText>

      </ScrollView>


      {/* FULL-SCREEN SUBJECT JOURNAL */}

      <Modal

        visible={!!openedCourse}

        animationType={reduced ? 'none' : 'slide'}

        presentationStyle="fullScreen"

        onRequestClose={() => setOpen(null)}

      >

        {!!openedCourse && (

          <FullJournal

            key={openedCourse.code}

            course={openedCourse}

            palette={getPalette(Math.max(0, openedIndex), isDark)}

            target={target}

            onClose={() => setOpen(null)}

          />

        )}

      </Modal>

    </>

  );

}


// ======================================================
// STYLES
// ======================================================

function createStyles(C, isDark) {

  return StyleSheet.create({

  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
    gap: 20,
  },

  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },


  // EDITORIAL HEADER

  header: {
    paddingBottom: 5,
  },

  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 16,
  },

  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.primary,
  },

  editorialTitle: {
    letterSpacing: -1.9,
    lineHeight: 44,
  },


  // SUBJECT SELECTOR

  subjectSelector: {
    gap: 9,
    paddingVertical: 4,
  },

  subjectChip: {
    width: 135,
    minHeight: 100,
    borderRadius: 21,
    padding: 13,
    gap: 10,
    justifyContent: 'space-between',
  },


  // EDITORIAL ATTENDANCE CARD

  editorialCard: {
    borderRadius: 32,
    padding: 22,
    minHeight: 325,
    overflow: 'hidden',
  },

  editorialArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  editorialSubjectName: {
    marginTop: 18,
    letterSpacing: -0.7,
    lineHeight: 31,
  },

  scoreArea: {
    marginTop: 17,
    marginBottom: 22,
  },

  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },

  editorialDivider: {
    height: 1,
    opacity: 0.7,
    marginBottom: 18,
  },

  editorialStats: {
    flexDirection: 'row',
    gap: 8,
  },


  // DECORATIVE ORBITS

  orbitLarge: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 1,
    right: -100,
    top: 45,
    opacity: 0.65,
  },

  orbitMedium: {
    position: 'absolute',
    width: 195,
    height: 195,
    borderRadius: 100,
    borderWidth: 1,
    right: -73,
    top: 72,
    opacity: 0.65,
  },

  orbitSmall: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    right: -45,
    top: 100,
    opacity: 0.18,
  },


  // PAGINATION

  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: -7,
  },

  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.lavenderDeep,
  },

  paginationActive: {
    width: 23,
    backgroundColor: C.primary,
  },


  // ATTENDANCE RULER

  rulerCard: {
    backgroundColor: C.surface,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 26,
    padding: 19,
    ...shadow(1, isDark),
  },

  targetBadge: {
    backgroundColor: C.lavenderSoft,
    borderRadius: R.pill,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  ruler: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
    height: 45,
    marginTop: 20,
  },

  rulerTarget: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    borderRadius: 2,
    backgroundColor: C.text,
  },

  rulerTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: C.track,
    overflow: 'hidden',
    marginTop: 5,
  },

  rulerFill: {
    height: 4,
    borderRadius: 2,
  },

  rulerLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },


  // ATTENDANCE POSITION

  positionCard: {
    borderRadius: 25,
    padding: 19,
    gap: 12,
    backgroundColor: C.surface,
  },

  positionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  positionIcon: {
    width: 51,
    height: 51,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isDark
      ? 'rgba(255,255,255,0.07)'
      : 'rgba(255,255,255,0.5)',
  },

  positionNumber: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 7,
    marginTop: 3,
  },


  // LECTURE JOURNEY

  journeyCard: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 26,
    padding: 18,
  },

  heatmap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingVertical: 5,
  },

  heatCell: {
    width: 22,
    height: 18,
    borderRadius: 5,
  },

  journeyLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 17,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 3,
  },

  recordPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 21,
    padding: 16,
    gap: 12,
  },


  // EXPLORE BUTTON

  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? C.elevated : C.text,
    borderRadius: 25,
    padding: 17,
    gap: 12,
  },

  exploreArrow: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: C.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },


  // FULL-SCREEN JOURNAL

  fullJournal: {
    flex: 1,
    backgroundColor: C.bg,
  },

  journalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.line,
  },

  journalContent: {
    padding: 20,
    gap: 20,
    paddingBottom: 35,
  },

  journalHero: {
    padding: 25,
    borderRadius: 32,
    overflow: 'hidden',
  },

  journalFilter: {
    borderRadius: R.pill,
    backgroundColor: C.surface,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },


  // LECTURE RECORDS

  recordsCard: {
    backgroundColor: C.surface,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 25,
    paddingHorizontal: 15,
  },

  journalRecord: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 12,
  },

  journalRecordIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  recordDivider: {
    borderBottomWidth: 1,
    borderBottomColor: C.divider,
  },


  // EMPTY STATES

  emptyHistory: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },

  emptyScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
    gap: 16,
  },

  footer: {
    textAlign: 'center',
    paddingVertical: 12,
  },

});

}
