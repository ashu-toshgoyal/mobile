import { useMemo } from 'react';

import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  R,
  tone,
  toneSurface,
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
  Pill,
} from '../ui';

import {
  canSkip,
  pct,
  totals,
} from '../calc';

import {
  classesOn,
  dateKey,
  fmt12,
  greeting,
  minutesUntil,
  stateOf,
  untilText,
} from '../time';


// ======================================================
// SECTION HEADER
// ======================================================

function useHomeStyles() {

  const {
    colors,
    isDark,
  } = useTheme();

  return useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

}

function SectionHeader({
  title,
  action,
  onPress,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  return (

    <View style={s.sectionHeader}>

      <NovaText
        size={20}
        weight="bold"
        style={s.sectionTitle}
      >

        {title}

      </NovaText>

      {!!action && (

        <MotionPressable

          onPress={onPress}

          feedback={false}

          accessibilityRole="button"

        >

          <View style={s.sectionAction}>

            <NovaText
              color={C.primary}
              weight="semibold"
              size={12}
            >

              {action}

            </NovaText>

            <Ionicons
              name="chevron-forward"
              size={14}
              color={C.primary}
            />

          </View>

        </MotionPressable>

      )}

    </View>

  );

}


// ======================================================
// GREETING
// ======================================================

function Greeting({
  now,
  studentName,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  const name = String(
    studentName || ''
  )
    .trim()
    .replace(/^(mr|mrs|ms|miss)\.?\s+/i, '')
    .split(/\s+/)[0];

  const salutation = String(
    greeting(now)
  ).replace(/[.!?,]+$/, '');

  return (

    <View style={s.greeting}>

      <View style={s.greetingTag}>

        <View style={s.greetingDot} />

        <NovaText
          size={11}
          weight="semibold"
          color={isDark ? C.primary : C.primaryDark}
        >

          YOUR ACADEMIC SPACE

        </NovaText>

      </View>

      <NovaText
        size={30}
        weight="extraBold"
        style={s.greetingTitle}
      >

        {salutation}{name ? `, ${name}.` : '.'}

      </NovaText>

      <NovaText
        color={C.muted}
        size={13}
        style={{ marginTop: 6 }}
      >

        {now.toLocaleDateString(undefined, {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        })}

      </NovaText>

    </View>

  );

}


// ======================================================
// MAIN ATTENDANCE CARD
// ======================================================

function AttendanceCard({
  summary,
  target,
  risky,
  compact,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  const hasRecords = summary.total > 0;

  const value = Number(summary.pct) || 0;

  const safe = hasRecords && value >= target;

  const ringColor = !hasRecords
    ? C.lavenderDeep
    : safe
      ? C.lime
      : '#FFD1D9';

  const status = !hasRecords
    ? 'No records yet'
    : safe
      ? 'Above target'
      : 'Below target';

  return (

    <GradientCard

      colors={G.primary}

      style={s.attendanceCard}

    >

      {/* Decorative shapes */}

      <View
        pointerEvents="none"
        style={s.heroCircleOne}
      />

      <View
        pointerEvents="none"
        style={s.heroCircleTwo}
      />

      <View style={s.heroHeader}>

        <NovaText
          size={13}
          color="#F3F0FF"
          weight="semibold"
        >

          Overall attendance

        </NovaText>

        <View style={s.heroIcon}>

          <Ionicons
            name="stats-chart-outline"
            color="#FFFFFF"
            size={19}
          />

        </View>

      </View>


      <View style={s.heroMain}>

        <View style={s.heroNumbers}>

          {hasRecords ? (

            <CountUp

              value={value}

              decimals={1}

              suffix="%"

              size={compact ? 36 : 43}

              color="#FFFFFF"

              duration={850}

              style={{
                letterSpacing: -2,
              }}

            />

          ) : (

            <NovaText
              size={40}
              color="#FFFFFF"
              weight="bold"
            >
              —
            </NovaText>

          )}

          <NovaText
            color="#E9E5FF"
            size={12}
            style={{ marginTop: 5 }}
          >

            {summary.attended || 0} of {summary.total || 0} classes

          </NovaText>

          <View
            style={[
              s.heroBadge,
              {
                backgroundColor: !hasRecords
                  ? C.lavender
                  : safe
                    ? C.lime
                    : isDark ? C.redSoft : '#FFE2E8',
              },
            ]}
          >

            <Ionicons

              name={
                !hasRecords
                  ? 'information-circle-outline'
                  : safe
                    ? 'checkmark-circle'
                    : 'alert-circle-outline'
              }

              size={15}

              color={
                safe
                  ? C.limeDark
                  : !hasRecords
                    ? (isDark ? C.primary : C.primaryDark)
                    : C.red
              }

            />

            <NovaText

              size={11}

              weight="bold"

              color={
                safe
                  ? C.limeDark
                  : !hasRecords
                    ? (isDark ? C.primary : C.primaryDark)
                    : C.red
              }

            >

              {status}

            </NovaText>

          </View>

        </View>


        <AttendanceRing

          value={value}

          size={compact ? 102 : 126}

          thickness={9}

          color={ringColor}

        >

          <NovaText

            size={compact ? 20 : 24}

            weight="bold"

            color="#FFFFFF"

          >

            {target}%

          </NovaText>

          <NovaText
            size={10}
            color="#E9E5FF"
          >

            Target

          </NovaText>

        </AttendanceRing>

      </View>


      <View style={s.heroDivider} />


      <View style={s.heroFooter}>

        <Ionicons

          name={
            risky
              ? 'information-circle-outline'
              : 'shield-checkmark-outline'
          }

          color="#F0EDFF"

          size={17}

        />

        <NovaText

          color="#F0EDFF"

          size={11}

          style={{ flex: 1 }}

        >

          {!hasRecords

            ? 'Attendance will appear after synchronization.'

            : risky

              ? `${risky} ${risky === 1 ? 'subject needs' : 'subjects need'} your attention.`

              : 'All recorded subjects meet your target.'}

        </NovaText>

      </View>

    </GradientCard>

  );

}


// ======================================================
// QUICK STATISTICS
// ======================================================

function MetricCard({
  icon,
  value,
  label,
  description,
  variant = 'lavender',
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  const lime = variant === 'lime';

  return (

    <View
      style={[
        s.metricCard,
        {
          backgroundColor: lime
            ? C.limeSoft
            : C.lavender,
        },
      ]}
    >

      <View
        style={[
          s.metricIcon,
          {
            backgroundColor: lime
              ? (isDark ? '#354626' : '#DFF0B6')
              : (isDark ? C.primarySoft : '#DBD4FF'),
          },
        ]}
      >

        <Ionicons

          name={icon}

          size={21}

          color={
            lime
              ? (isDark ? C.lime : C.limeDark)
              : (isDark ? C.primary : C.primaryDark)
          }

        />

      </View>

      <CountUp

        value={value}

        size={34}

        duration={650}

        style={{ marginTop: 14 }}

      />

      <NovaText

        size={13}

        weight="bold"

        style={{ marginTop: 4 }}

      >

        {label}

      </NovaText>

      <NovaText

        color={C.secondary}

        size={11}

        style={{
          marginTop: 4,
          lineHeight: 17,
        }}

      >

        {description}

      </NovaText>

    </View>

  );

}


// ======================================================
// REUSABLE TIMETABLE ROW
// Used by Home and Schedule
// ======================================================

export function ClassRow({
  c,
  now,
  last,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  const state = stateOf(c, now);

  const live = state === 'now';

  const completed = state === 'done';

  const accent = live

    ? C.green

    : completed

      ? C.muted

      : C.primary;

  return (

    <View
      style={[
        s.classRow,
        !last && s.classDivider,
      ]}
    >

      <View style={s.classTime}>

        <NovaText
          size={12}
          weight="bold"
          color={completed ? C.muted : C.text}
        >

          {fmt12(c.start)}

        </NovaText>

        {!!c.end && (

          <NovaText
            size={10}
            color={C.muted}
            style={{ marginTop: 3 }}
          >

            {fmt12(c.end)}

          </NovaText>

        )}

      </View>


      <View

        style={[
          s.classRail,
          {
            backgroundColor: accent,
          },
        ]}

      />


      <View style={s.classInfo}>

        <NovaText

          size={13}

          weight="bold"

          color={completed ? C.muted : C.text}

          numberOfLines={2}

        >

          {c.title || c.code || 'Class'}

        </NovaText>

        <NovaText

          color={C.muted}

          size={10}

          numberOfLines={1}

          style={{ marginTop: 5 }}

        >

          {[
            c.code,
            c.room && `Room ${c.room}`,
            c.faculty,
          ].filter(Boolean).join(' · ')}

        </NovaText>

      </View>


      {live && (

        <View style={s.liveBadge}>

          <View style={s.liveDot} />

          <NovaText

            size={9}

            weight="bold"

            color={C.green}

          >

            LIVE

          </NovaText>

        </View>

      )}


      {state === 'upcoming' && (

        <NovaText

          size={10}

          color={isDark ? C.primary : C.primaryDark}

          weight="medium"

          style={s.classCountdown}

        >

          {untilText(minutesUntil(c, now))}

        </NovaText>

      )}


      {completed && (

        <Ionicons

          name="checkmark-circle-outline"

          size={17}

          color={C.muted}

        />

      )}

    </View>

  );

}


// ======================================================
// NEXT CLASS CARD
// ======================================================

function NextClassCard({
  course,
  now,
  onPress,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  const live =
    stateOf(course, now) === 'now';

  return (

    <MotionPressable

      onPress={onPress}

      feedback={false}

      scaleTo={0.98}

      accessibilityRole="button"

      accessibilityLabel="View class schedule"

    >

      <View style={s.nextClassCard}>

        <View style={s.nextClassIcon}>

          <Ionicons

            name="book-outline"

            size={26}

            color={C.primary}

          />

        </View>


        <View style={{ flex: 1 }}>

          <NovaText

            size={10}

            color={
              live
                ? C.green
                : C.primary
            }

            weight="bold"

            style={{
              marginBottom: 5,
              letterSpacing: 0.6,
            }}

          >

            {live ? 'IN PROGRESS' : 'UP NEXT'}

          </NovaText>

          <NovaText

            size={15}

            weight="bold"

            numberOfLines={2}

          >

            {course.title || course.code || 'Class'}

          </NovaText>

          <View style={s.nextClassMeta}>

            <Ionicons

              name="time-outline"

              size={13}

              color={C.muted}

            />

            <NovaText

              color={C.muted}

              size={11}

            >

              {fmt12(course.start)}

            </NovaText>

          </View>

          {!!course.room && (

            <View style={s.nextClassMeta}>

              <Ionicons

                name="location-outline"

                size={13}

                color={C.muted}

              />

              <NovaText

                color={C.muted}

                size={11}

                numberOfLines={1}

                style={{ flex: 1 }}

              >

                {course.room}

              </NovaText>

            </View>

          )}

        </View>


        <View style={s.nextArrow}>

          <Ionicons

            name="arrow-forward"

            color={C.primary}

            size={18}

          />

        </View>

      </View>

    </MotionPressable>

  );

}


// ======================================================
// EMPTY TIMETABLE STATE
// ======================================================

function EmptySchedule({
  unavailable,
  completed,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  return (

    <View style={s.emptyCard}>

      <View style={s.emptyIcon}>

        <Ionicons

          name={

            unavailable

              ? 'cloud-offline-outline'

              : completed

                ? 'checkmark-done-outline'

                : 'cafe-outline'

          }

          size={28}

          color={C.primary}

        />

      </View>

      <View style={{ flex: 1 }}>

        <NovaText
          weight="bold"
          size={15}
        >

          {unavailable

            ? 'Timetable unavailable'

            : completed

              ? 'Done for today!'

              : 'A little breathing room.'}

        </NovaText>

        <NovaText

          size={12}

          color={C.muted}

          style={{
            marginTop: 5,
            lineHeight: 19,
          }}

        >

          {unavailable

            ? 'Refresh to check for schedule updates.'

            : completed

              ? 'All your classes for today are complete.'

              : 'You have no scheduled classes today.'}

        </NovaText>

      </View>

    </View>

  );

}


// ======================================================
// SUBJECT CARD
// ======================================================

function SubjectCard({
  course,
  target,
  onPress,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  const value = pct(
    course.attended,
    course.total
  );

  const color = tone(value, target, course.total, C);

  const background = toneSurface(value, target, course.total, C);

  const status = value < target

    ? 'Below target'

    : value < target + 7

      ? 'Near target'

      : 'On track';

  return (

    <MotionPressable

      onPress={onPress}

      feedback={false}

      scaleTo={0.96}

      style={s.subjectWrapper}

      accessibilityRole="button"

      accessibilityLabel={
        `${course.name || course.code}, ${value.toFixed(1)} percent attendance`
      }

    >

      <View style={s.subjectCard}>

        <View style={s.subjectTop}>

          <View
            style={[
              s.subjectIcon,
              {
                backgroundColor: background,
              },
            ]}
          >

            <Ionicons

              name="layers-outline"

              size={17}

              color={color}

            />

          </View>

          <Ionicons

            name="arrow-up-right"

            size={15}

            color={C.muted}

          />

        </View>


        <NovaText

          size={13}

          weight="bold"

          numberOfLines={2}

          style={s.subjectName}

        >

          {course.name || course.code}

        </NovaText>


        <CountUp

          value={value}

          decimals={1}

          suffix="%"

          size={27}

          color={color}

          duration={700}

          style={{
            marginTop: 9,
            marginBottom: 10,
          }}

        />


        <Bar

          value={value}

          color={color}

          target={target}

        />


        <View style={s.subjectFooter}>

          <NovaText
            size={10}
            color={C.muted}
          >

            {course.attended}/{course.total}

          </NovaText>

          <NovaText

            size={10}

            weight="semibold"

            color={color}

          >

            {status}

          </NovaText>

        </View>

      </View>

    </MotionPressable>

  );

}


// ======================================================
// ATTENDANCE CHANGES
// ======================================================

function AttendanceChanges({
  changes,
}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  if (!changes?.length) return null;

  return (

    <View style={s.changesSection}>

      <SectionHeader title="Recent updates" />

      <View style={s.changesList}>

        {changes.map((item, index) => (

          <Pill

            key={`${item.code}-${index}`}

            color={
              item.delta < 0
                ? C.red
                : C.green
            }

            text={
              `${item.code} ${item.delta < 0 ? '↓' : '↑'} ${Math.abs(item.delta).toFixed(1)}%`
            }

            style={{
              backgroundColor:
                item.delta < 0
                  ? C.redSoft
                  : C.greenSoft,
            }}

          />

        ))}

      </View>

    </View>

  );

}


// ======================================================
// HOME DASHBOARD
// ======================================================

export default function Home({

  data,

  target,

  now,

  onOpen,

  goSchedule,

}) {

  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const s = useHomeStyles();



  const { width } = useWindowDimensions();

  const compact = width < 380;

  const courses = Array.isArray(data?.courses)
    ? data.courses
    : [];

  const summary = totals(courses);

  const graded = courses.filter(
    course => course.total > 0
  );

  const risky = graded.filter(

    course =>

      pct(
        course.attended,
        course.total
      ) < target

  ).length;

  const skips = graded.reduce(

    (total, course) =>

      total + Math.max(
        0,
        canSkip(
          course.attended,
          course.total,
          target
        ) || 0
      ),

    0

  );

  const focus = [...graded]

    .sort(

      (a, b) =>

        pct(a.attended, a.total) -

        pct(b.attended, b.total)

    )

    .slice(0, 4);


  const today = classesOn(

    data?.timetable || [],

    dateKey(now)

  );


  const upcoming = today.filter(

    course =>

      stateOf(course, now) !== 'done'

  );


  const next =

    upcoming.find(
      course => stateOf(course, now) === 'now'
    ) ||

    upcoming[0] ||

    null;


  const remainingClasses = upcoming

    .filter(course => course !== next)

    .slice(0, 3);


  return (

    <ScrollView

      style={{ flex: 1 }}

      contentContainerStyle={s.content}

      showsVerticalScrollIndicator={false}

    >


      {/* GREETING */}

      <FadeIn delay={0}>

        <Greeting

          now={now}

          studentName={data?.studentName}

        />

      </FadeIn>


      {/* ATTENDANCE OVERVIEW */}

      <FadeIn delay={50}>

        <AttendanceCard

          summary={summary}

          target={target}

          risky={risky}

          compact={compact}

        />

      </FadeIn>


      {/* QUICK STATISTICS */}

      <FadeIn delay={100}>

        <View style={s.metricsRow}>

          <MetricCard

            icon="calendar-outline"

            value={today.length}

            label="Classes today"

            description={

              data?.ttError && !today.length

                ? 'Schedule unavailable'

                : today.length

                  ? `${upcoming.length} remaining`

                  : 'No classes scheduled'

            }

          />


          <MetricCard

            icon="cafe-outline"

            value={skips}

            label="Safe bunks"

            description={`At ${target}% attendance target`}

            variant="lime"

          />

        </View>

      </FadeIn>


      {/* NEXT CLASS */}

      <FadeIn delay={150}>

        <SectionHeader

          title="Up next"

          action="Schedule"

          onPress={goSchedule}

        />

        {next ? (

          <NextClassCard

            course={next}

            now={now}

            onPress={goSchedule}

          />

        ) : (

          <EmptySchedule

            unavailable={

              !!data?.ttError && !today.length

            }

            completed={today.length > 0}

          />

        )}

      </FadeIn>


      {/* REMAINING CLASSES */}

      {!!remainingClasses.length && (

        <FadeIn delay={180}>

          <View style={s.timelineCard}>

            <NovaText

              size={13}

              weight="bold"

              style={{ marginBottom: 6 }}

            >

              Later today

            </NovaText>

            {remainingClasses.map((course, index) => (

              <ClassRow

                key={`${course.code}-${course.start}-${index}`}

                c={course}

                now={now}

                last={index === remainingClasses.length - 1}

              />

            ))}

          </View>

        </FadeIn>

      )}


      {/* SUBJECT ATTENDANCE */}

      <FadeIn delay={220}>

        <SectionHeader

          title="Subject overview"

        />

        <NovaText

          color={C.muted}

          size={12}

          style={s.subjectDescription}

        >

          {risky

            ? `${risky} ${risky === 1 ? 'subject is' : 'subjects are'} below your target.`

            : graded.length

              ? 'A closer look at your attendance.'

              : 'Your subjects will appear after synchronization.'}

        </NovaText>

        <View style={s.subjectGrid}>

          {focus.map(course => (

            <SubjectCard

              key={course.code}

              course={course}

              target={target}

              onPress={() => onOpen(course.code)}

            />

          ))}

        </View>

      </FadeIn>


      {/* RECENT ATTENDANCE CHANGES */}

      <FadeIn delay={260}>

        <AttendanceChanges

          changes={data?.changes}

        />

      </FadeIn>


      {/* FOOTER */}

      <View style={s.footer}>

        <NovaText

          size={13}

          weight="bold"

          color={C.primary}

        >

          Nova.

        </NovaText>

        <NovaText

          size={10}

          color={C.muted}

        >

          A little more organized, every day.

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

  content: {

    paddingHorizontal: 20,

    paddingTop: 8,

    paddingBottom: 30,

    gap: 22,

  },


  // GREETING

  greeting: {

    paddingTop: 2,

    paddingBottom: 2,

  },

  greetingTag: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 6,

    marginBottom: 10,

  },

  greetingDot: {

    width: 6,

    height: 6,

    borderRadius: 3,

    backgroundColor: C.primary,

  },

  greetingTitle: {

    letterSpacing: -1.5,

    lineHeight: 39,

  },


  // SECTION HEADER

  sectionHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: 8,

    marginBottom: 13,

  },

  sectionTitle: {

    flex: 1,

    letterSpacing: -0.6,

  },

  sectionAction: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 3,

    paddingVertical: 5,

  },


  // ATTENDANCE HERO

  attendanceCard: {

    borderRadius: 30,

    padding: 20,

    minHeight: 224,

  },

  heroCircleOne: {

    position: 'absolute',

    width: 220,

    height: 220,

    borderRadius: 110,

    backgroundColor: 'rgba(255,255,255,0.07)',

    top: -115,

    right: -70,

  },

  heroCircleTwo: {

    position: 'absolute',

    width: 220,

    height: 220,

    borderRadius: 110,

    backgroundColor: 'rgba(255,255,255,0.05)',

    bottom: -155,

    left: -45,

  },

  heroHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginBottom: 13,

  },

  heroIcon: {

    width: 36,

    height: 36,

    borderRadius: 18,

    backgroundColor: 'rgba(255,255,255,0.15)',

    alignItems: 'center',

    justifyContent: 'center',

  },

  heroMain: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 8,

  },

  heroNumbers: {

    flex: 1,

    minWidth: 0,

  },

  heroBadge: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 5,

    alignSelf: 'flex-start',

    borderRadius: R.pill,

    paddingHorizontal: 10,

    paddingVertical: 7,

    marginTop: 14,

  },

  heroDivider: {

    height: 1,

    backgroundColor: 'rgba(255,255,255,0.18)',

    marginTop: 20,

    marginBottom: 12,

  },

  heroFooter: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 7,

  },


  // QUICK STATISTICS

  metricsRow: {

    flexDirection: 'row',

    gap: 12,

  },

  metricCard: {

    flex: 1,

    borderRadius: 26,

    padding: 16,

    minHeight: 158,

  },

  metricIcon: {

    width: 42,

    height: 42,

    borderRadius: 15,

    alignItems: 'center',

    justifyContent: 'center',

  },


  // NEXT CLASS

  nextClassCard: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: C.surface,

    borderColor: C.line,

    borderWidth: 1,

    borderRadius: 24,

    padding: 16,

    gap: 13,

    ...shadow(1, isDark),

  },

  nextClassIcon: {

    width: 52,

    height: 62,

    borderRadius: 18,

    backgroundColor: C.lavenderSoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  nextClassMeta: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 5,

    marginTop: 5,

  },

  nextArrow: {

    width: 32,

    height: 32,

    borderRadius: 16,

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: C.lavenderSoft,

  },


  // TIMELINE

  timelineCard: {

    backgroundColor: C.surface,

    borderColor: C.line,

    borderWidth: 1,

    borderRadius: 24,

    padding: 16,

  },

  classRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 9,

    paddingVertical: 14,

  },

  classDivider: {

    borderBottomWidth: 1,

    borderBottomColor: C.divider,

  },

  classTime: {

    width: 66,

  },

  classRail: {

    width: 3,

    borderRadius: 3,

    alignSelf: 'stretch',

  },

  classInfo: {

    flex: 1,

    minWidth: 0,

  },

  classCountdown: {

    maxWidth: 65,

    textAlign: 'right',

  },

  liveBadge: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 4,

    backgroundColor: C.greenSoft,

    borderRadius: R.pill,

    paddingHorizontal: 7,

    paddingVertical: 5,

  },

  liveDot: {

    width: 5,

    height: 5,

    borderRadius: 3,

    backgroundColor: C.green,

  },


  // EMPTY SCHEDULE

  emptyCard: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 15,

    padding: 18,

    backgroundColor: C.surface,

    borderRadius: 24,

    borderColor: C.line,

    borderWidth: 1,

  },

  emptyIcon: {

    width: 56,

    height: 56,

    borderRadius: 20,

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: C.lavenderSoft,

  },


  // SUBJECTS

  subjectDescription: {

    marginTop: -5,

    marginBottom: 15,

  },

  subjectGrid: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    justifyContent: 'space-between',

    rowGap: 12,

  },

  subjectWrapper: {

    width: '48%',

  },

  subjectCard: {

    minHeight: 180,

    backgroundColor: C.surface,

    borderColor: C.line,

    borderWidth: 1,

    borderRadius: 23,

    padding: 15,

    ...shadow(1, isDark),

  },

  subjectTop: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginBottom: 12,

  },

  subjectIcon: {

    width: 34,

    height: 34,

    borderRadius: 12,

    alignItems: 'center',

    justifyContent: 'center',

  },

  subjectName: {

    minHeight: 36,

    lineHeight: 18,

  },

  subjectFooter: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    justifyContent: 'space-between',

    alignItems: 'center',

    gap: 3,

    marginTop: 12,

  },


  // ATTENDANCE CHANGES

  changesSection: {

    gap: 3,

  },

  changesList: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: 8,

  },


  // FOOTER

  footer: {

    alignItems: 'center',

    gap: 5,

    paddingTop: 8,

    paddingBottom: 6,

    opacity: 0.8,

  },

});

}
