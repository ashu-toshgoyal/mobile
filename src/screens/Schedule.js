import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import * as UI from '../ui';
import { C } from '../theme';
import { classesOn, weekDays } from '../time';
import * as HomeScreen from './Home';

// Fallback Glass component
const Glass = UI.Glass || function GlassFallback({ children }) {
  return (
    <View style={s.glass}>
      {children}
    </View>
  );
};

// Fallback ClassRow component
const ClassRow = HomeScreen.ClassRow || function ClassRowFallback({
  c,
  last,
}) {
  return (
    <View style={[s.classRow, !last && s.separator]}>

      <Text style={s.classTitle}>
        {c.title || c.code || 'Class'}
      </Text>

      <Text style={s.detail}>
        {[c.start, c.end].filter(Boolean).join(' – ')}
      </Text>

      {!!c.faculty && (
        <Text style={s.detail}>
          {c.faculty}
        </Text>
      )}

      {!!c.room && (
        <Text style={s.detail}>
          Room: {c.room}
        </Text>
      )}

    </View>
  );
};

export default function Schedule({ data, now }) {
  const days = weekDays(now);
  const [day, setDay] = useState(days[0].key);

  const list = classesOn(
    data?.timetable || [],
    day
  ) || [];

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 18,
        gap: 16,
      }}
    >
      <Text style={s.title}>
        Schedule
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {days.map((d) => (
          <Pressable
            key={d.key}
            onPress={() => setDay(d.key)}
            style={[
              s.chip,
              day === d.key && {
                backgroundColor: C.violet,
              },
            ]}
          >
            <Text
              style={{
                color: day === d.key
                  ? '#fff'
                  : C.muted,
                fontSize: 12,
                fontWeight: '700',
              }}
            >
              {d.label}
            </Text>

            <Text
              style={{
                color: C.text,
                fontSize: 18,
                fontWeight: '800',
              }}
            >
              {d.day}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Glass>
        {data?.ttError && !data?.timetable?.length ? (

          <Text style={{ color: C.muted }}>
            Timetable unavailable: {data.ttError}
          </Text>

        ) : !list.length ? (

          <Text style={{ color: C.muted }}>
            No classes on this day.
          </Text>

        ) : (

          list.map((c, i) => (
            <ClassRow
              key={i}
              c={c}
              now={now}
              last={i === list.length - 1}
            />
          ))

        )}
      </Glass>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  glass: {
    backgroundColor: C.cardStrong || '#151922',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.line || '#303440',
  },

  classRow: {
    paddingVertical: 12,
    gap: 4,
  },

  separator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line || '#303440',
  },

  classTitle: {
    color: C.text,
    fontSize: 16,
    fontWeight: '700',
  },

  detail: {
    color: C.muted,
    fontSize: 13,
  },

  title: {
    color: C.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
  },

  chip: {
    backgroundColor: C.cardStrong,
    borderRadius: 18,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    minWidth: 62,
  },
});