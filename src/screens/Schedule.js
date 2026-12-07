import { useState } from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { C } from '../theme';

import {
  classesOn,
  weekDays,
  stateOf,
  fmt12,
  markOf,
  dateKey,
} from '../time';

function ClassCard({ course, now }) {
  const state = stateOf(course, now);
  const attendance = markOf(course.color);

  const ongoing = state === 'now';

  const statusColor =
    state === 'now'
      ? C.green
      : state === 'done'
        ? C.muted
        : C.blue;

  return (
    <View
      style={[
        s.classCard,
        ongoing && {
          borderColor: C.green,
        },
      ]}
    >
      <View style={s.cardHeader}>

        <Text style={s.courseCode}>
          {course.code || 'CLASS'}
        </Text>

        <View style={s.statusContainer}>

          <View
            style={[
              s.statusDot,
              { backgroundColor: statusColor },
            ]}
          />

          <Text
            style={[
              s.statusText,
              { color: statusColor },
            ]}
          >
            {state === 'now'
              ? 'ONGOING'
              : state === 'done'
                ? 'COMPLETED'
                : 'UPCOMING'}
          </Text>

        </View>
      </View>

      <Text style={s.classTitle}>
        {course.title || course.code || 'Class'}
      </Text>

      <Text style={s.classTime}>
        {fmt12(course.start)}
        {course.end
          ? ` – ${fmt12(course.end)}`
          : ''}
      </Text>

      {!!course.faculty && (
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>
            Faculty
          </Text>

          <Text style={s.detailValue}>
            {course.faculty}
          </Text>
        </View>
      )}

      {!!course.room && (
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>
            Classroom
          </Text>

          <Text style={s.detailValue}>
            {course.room}
          </Text>
        </View>
      )}

      {state === 'done' && !!attendance && (
        <View
          style={[
            s.attendanceBadge,
            {
              backgroundColor:
                attendance === 'present'
                  ? '#163526'
                  : '#381D25',
            },
          ]}
        >
          <Text
            style={{
              color:
                attendance === 'present'
                  ? C.green
                  : C.red,
              fontWeight: '700',
              fontSize: 12,
            }}
          >
            {attendance === 'present'
              ? 'Present'
              : 'Absent'}
          </Text>
        </View>
      )}

    </View>
  );
}

export default function Schedule({
  data,
  now = new Date(),
}) {
  const days = weekDays(now);

  const [day, setDay] = useState(
    dateKey(now)
  );

  const selectedDay = days.some(
    (d) => d.key === day
  )
    ? day
    : days[0].key;

  const timetable = Array.isArray(data?.timetable)
    ? data.timetable
    : [];

  const list = classesOn(
    timetable,
    selectedDay
  );

  const currentClass = list.find(
    (c) => stateOf(c, now) === 'now'
  );

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={s.container}
    >

      <Text style={s.title}>
        Schedule
      </Text>

      <Text style={s.subtitle}>
        Your Amizone timetable
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.days}
      >
        {days.map((d) => {
          const selected = selectedDay === d.key;

          const count = classesOn(
            timetable,
            d.key
          ).length;

          return (
            <Pressable
              key={d.key}
              onPress={() => setDay(d.key)}
              style={[
                s.chip,
                selected && s.chipActive,
              ]}
            >

              <Text
                style={[
                  s.dayLabel,
                  selected && s.selectedText,
                ]}
              >
                {d.label}
              </Text>

              <Text
                style={[
                  s.dayNumber,
                  selected && s.selectedText,
                ]}
              >
                {d.day}
              </Text>

              <View
                style={[
                  s.dayDot,
                  {
                    opacity: count ? 1 : 0,
                    backgroundColor:
                      selected
                        ? '#FFFFFF'
                        : C.green,
                  },
                ]}
              />

            </Pressable>
          );
        })}
      </ScrollView>

      {!!data?.ttError && (
        <View style={s.warningCard}>
          <Text style={s.warningTitle}>
            Timetable unavailable
          </Text>

          <Text style={s.detail}>
            {data.ttError}
          </Text>

          {!!timetable.length && (
            <Text style={s.detail}>
              Showing previously saved timetable.
            </Text>
          )}

          <Text style={s.detail}>
            Tap the sync button to retry.
          </Text>
        </View>
      )}

      <View style={s.summary}>

        <View>
          <Text style={s.summaryValue}>
            {list.length}
          </Text>

          <Text style={s.detail}>
            Scheduled classes
          </Text>
        </View>

        <View>
          <Text style={s.summaryValue}>
            {
              list.filter(
                (c) => stateOf(c, now) === 'done'
              ).length
            }
          </Text>

          <Text style={s.detail}>
            Completed
          </Text>
        </View>

      </View>

      {!!currentClass && (
        <View style={s.liveCard}>
          <Text style={s.liveLabel}>
            CURRENT CLASS
          </Text>

          <Text style={s.classTitle}>
            {currentClass.title || currentClass.code}
          </Text>

          <Text style={s.classTime}>
            {fmt12(currentClass.start)}
            {currentClass.end
              ? ` – ${fmt12(currentClass.end)}`
              : ''}
          </Text>

          {!!currentClass.room && (
            <Text style={s.detail}>
              Room {currentClass.room}
            </Text>
          )}
        </View>
      )}

      <Text style={s.sectionTitle}>
        Classes
      </Text>

      {!list.length ? (

        <View style={s.emptyCard}>
          <Text style={s.classTitle}>
            {data?.ttError
              ? 'Schedule unavailable'
              : 'No classes on this day'}
          </Text>

          <Text style={s.detail}>
            {data?.ttError
              ? 'Refresh Nova to try again.'
              : 'No classes were returned for this date.'}
          </Text>
        </View>

      ) : (

        list.map((course, i) => (
          <ClassCard
            key={`${course.date}-${course.start}-${course.code}-${i}`}
            course={course}
            now={now}
          />
        ))

      )}

      {!!data?.savedAt && (
        <Text style={s.footer}>
          Last sync: {
            new Date(data.savedAt).toLocaleString()
          }
        </Text>
      )}

    </ScrollView>
  );
}

const s = StyleSheet.create({

  container: {
    padding: 18,
    gap: 16,
    paddingBottom: 30,
  },

  title: {
    color: C.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
  },

  subtitle: {
    color: C.muted,
    fontSize: 13,
    marginTop: -10,
  },

  days: {
    gap: 8,
  },

  chip: {
    backgroundColor: C.cardStrong || '#151922',
    borderRadius: 18,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    minWidth: 62,
    gap: 5,
  },

  chipActive: {
    backgroundColor: C.violet || '#7759D9',
  },

  dayLabel: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '600',
  },

  dayNumber: {
    color: C.text,
    fontSize: 20,
    fontWeight: '800',
  },

  selectedText: {
    color: '#FFFFFF',
  },

  dayDot: {
    width: 5,
    height: 5,
    borderRadius: 5,
  },

  summary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: C.cardStrong || '#151922',
    borderRadius: 20,
    padding: 20,
  },

  summaryValue: {
    color: C.text,
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
  },

  sectionTitle: {
    color: C.text,
    fontSize: 21,
    fontWeight: '700',
  },

  classCard: {
    backgroundColor: C.cardStrong || '#151922',
    borderWidth: 1,
    borderColor: C.line || '#303440',
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },

  courseCode: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '700',
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 6,
  },

  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },

  classTitle: {
    color: C.text,
    fontSize: 17,
    fontWeight: '800',
  },

  classTime: {
    color: C.blue,
    fontSize: 14,
    fontWeight: '600',
  },

  detail: {
    color: C.muted,
    fontSize: 13,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },

  detailLabel: {
    color: C.muted,
    fontSize: 12,
  },

  detailValue: {
    color: C.text,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },

  attendanceBadge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },

  liveCard: {
    backgroundColor: '#132A20',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.green,
    padding: 18,
    gap: 8,
  },

  liveLabel: {
    color: C.green,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },

  warningCard: {
    backgroundColor: C.cardStrong || '#151922',
    borderColor: C.amber,
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    gap: 7,
  },

  warningTitle: {
    color: C.amber,
    fontWeight: '700',
    fontSize: 15,
  },

  emptyCard: {
    backgroundColor: C.cardStrong || '#151922',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },

  footer: {
    color: C.muted,
    fontSize: 11,
    textAlign: 'center',
  },

});