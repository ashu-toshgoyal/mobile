
import { useMemo, useState } from 'react';

import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  TextInput,
  RefreshControl,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { shadow } from '../theme';
import { useTheme } from '../ThemeContext';
import { NovaText, haptic } from '../ui';

import AssignmentDetail from './AssignmentDetail';

// ======================================================
// COLOUR CONFIGURATION
// ======================================================

const LIGHT_LMS_COLORS = {
  purple: '#7950E8',
  lavender: '#ECE6FC',
  lime: '#D9FA79',

  heroText: '#FFFFFF',
  heroMuted: '#E8DFFF',
  heroDivider: 'rgba(255,255,255,0.22)',

  submitted: '#39805A',
  submittedSoft: '#E8F6ED',

  pending: '#B57B25',
  pendingSoft: '#FFF2D9',

  draft: '#7950E8',
  draftSoft: '#EEE7FF',

  unknown: '#898398',
  unknownSoft: '#F1EFF5',
};

// ======================================================
// CONFIGURATION
// ======================================================


const DARK_LMS_COLORS = {
  ...LIGHT_LMS_COLORS,
  purple: '#B39AF8',
  lavender: '#30263F',
  submitted: '#8BD9AA',
  submittedSoft: '#1B3428',
  pending: '#F2C477',
  pendingSoft: '#382C1D',
  draft: '#B39AF8',
  draftSoft: '#30263F',
  unknown: '#AAA3B9',
  unknownSoft: '#292733',
};

function useLMSTheme() {
  const {
    colors: C,
    gradients: G,
    isDark,
  } = useTheme();

  const LMS_COLORS = isDark
    ? DARK_LMS_COLORS
    : LIGHT_LMS_COLORS;

  const s = useMemo(
    () => createStyles(C, LMS_COLORS, isDark),
    [C, LMS_COLORS, isDark]
  );

  return { C, G, isDark, LMS_COLORS, s };
}

const SECTIONS = [
  {
    key: 'Assignments',
    icon: 'document-text-outline',
  },
  {
    key: 'Subjects',
    icon: 'layers-outline',
  },
  {
    key: 'Tools',
    icon: 'grid-outline',
  },
];

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'submitted', label: 'Submitted' },
  { key: 'draft', label: 'Drafts' },
  { key: 'unknown', label: 'Unknown' },
];

const TOOLS = [
  {
    icon: 'calendar-outline',
    title: 'Calendar',
    description: 'Academic deadlines',
    color: '#7950E8',
    background: '#EEE7FF',
  },
  {
    icon: 'notifications-outline',
    title: 'Reminders',
    description: 'Never miss a deadline',
    color: '#CB8B27',
    background: '#FFF1D8',
  },
  {
    icon: 'scan-outline',
    title: 'Scanner',
    description: 'Digitise assignments',
    color: '#407ACB',
    background: '#E5EFFF',
  },
  {
    icon: 'documents-outline',
    title: 'PDF Studio',
    description: 'Prepare submissions',
    color: '#D15C69',
    background: '#FCE7EB',
  },
  {
    icon: 'timer-outline',
    title: 'Focus Mode',
    description: 'Study without distractions',
    color: '#548657',
    background: '#E6F3E4',
  },
  {
    icon: 'calculator-outline',
    title: 'Calculator',
    description: 'Scientific tools',
    color: '#7950E8',
    background: '#EEE7FF',
  },
];

const EMPTY = [];

// ======================================================
// ASSIGNMENT STATUS
// ======================================================

function getStatus(assignment, LMS_COLORS) {
  switch (assignment.status) {

    case 'submitted':
      return {
        label: 'Submitted',
        color: LMS_COLORS.submitted,
        background: LMS_COLORS.submittedSoft,
        icon: 'checkmark-circle-outline',
      };

    case 'pending':
      return {
        label: 'Pending',
        color: LMS_COLORS.pending,
        background: LMS_COLORS.pendingSoft,
        icon: 'time-outline',
      };

    case 'draft':
      return {
        label: 'Draft',
        color: LMS_COLORS.draft,
        background: LMS_COLORS.draftSoft,
        icon: 'document-outline',
      };

    default:
      return {
        label: 'Unknown',
        color: LMS_COLORS.unknown,
        background: LMS_COLORS.unknownSoft,
        icon: 'help-circle-outline',
      };
  }
}

// ======================================================
// ASSIGNMENT ROW
// ======================================================

function AssignmentRow({
  item,
  onPress,
}) {

  const {
    C,
    G,
    isDark,
    LMS_COLORS,
    s,
  } = useLMSTheme();


  const status = getStatus(item, LMS_COLORS);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        `${item.name || 'Assignment'}, ${status.label}`
      }
      onPress={onPress}
      style={({ pressed }) => [
        s.assignmentRow,
        pressed && {
          opacity: 0.75,
          transform: [{ scale: 0.985 }],
        },
      ]}
    >

      <View style={s.assignmentMain}>

        <View
          style={[
            s.assignmentIcon,
            {
              backgroundColor: status.background,
            },
          ]}
        >
          <Ionicons
            name="document-text-outline"
            size={23}
            color={status.color}
          />
        </View>

        <View style={s.assignmentInfo}>

          <NovaText
            size={15}
            weight="bold"
          >
            {item.name || 'Assignment'}
          </NovaText>

          <NovaText
            size={12}
            color={C.muted}
            numberOfLines={2}
          >
            {item.courseName || 'Unknown subject'}
          </NovaText>

        </View>

        <Ionicons
          name="chevron-forward"
          size={17}
          color={C.muted}
        />

      </View>

      {!!item.dueText && (
        <View style={s.assignmentDate}>

          <Ionicons
            name="calendar-outline"
            size={13}
            color={C.muted}
          />

          <NovaText
            size={11}
            color={C.muted}
            style={{ flex: 1 }}
          >
            Due: {item.dueText}
          </NovaText>

        </View>
      )}

      <View style={s.assignmentDivider} />

      <View style={s.between}>

        <View
          style={[
            s.statusBadge,
            {
              backgroundColor: status.background,
            },
          ]}
        >

          <Ionicons
            name={status.icon}
            color={status.color}
            size={13}
          />

          <NovaText
            size={10}
            color={status.color}
            weight="semibold"
          >
            {status.label}
          </NovaText>

        </View>

        <NovaText
          size={11}
          weight="semibold"
          color={C.primary}
        >
          View details
        </NovaText>

      </View>

    </Pressable>
  );
}

// ======================================================
// SUBJECT ROW
// ======================================================

function SubjectRow({
  course,
  assignments,
  onPress,
}) {

  const {
    C,
    G,
    isDark,
    LMS_COLORS,
    s,
  } = useLMSTheme();



  const list = assignments.filter(
    item =>
      String(item.courseId) === String(course.id)
  );

  const submitted = list.filter(
    item => item.status === 'submitted'
  ).length;

  const progress =
    course.progress == null
      ? null
      : Math.max(
          0,
          Math.min(
            100,
            Number(course.progress) || 0
          )
        );

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.subjectRow,
        pressed && { opacity: 0.75 },
      ]}
    >

      <View style={s.subjectIcon}>

        <Ionicons
          name="book-outline"
          size={24}
          color={C.primary}
        />

      </View>

      <View style={{ flex: 1, gap: 8 }}>

        <NovaText
          size={15}
          weight="bold"
        >
          {course.name || 'Subject'}
        </NovaText>

        <NovaText
          size={11}
          color={C.muted}
        >
          {list.length} discovered assignments
          {' · '}
          {submitted} submitted
        </NovaText>

        {progress !== null && (
          <>

            <View style={s.progressTrack}>

              <LinearGradient
                colors={G.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  s.progressFill,
                  {
                    width: `${progress}%`,
                  },
                ]}
              />

            </View>

            <NovaText
              size={10}
              color={C.muted}
            >
              {progress}% activity completion
            </NovaText>

          </>
        )}

      </View>

      <Ionicons
        name="chevron-forward"
        color={C.muted}
        size={17}
      />

    </Pressable>
  );
}

// ======================================================
// WORKSPACE OVERVIEW CARD
// ======================================================

function WorkspaceCard({
  pending,
  submitted,
  unknown,
  total,
}) {

  const {
    C,
    G,
    isDark,
    LMS_COLORS,
    s,
  } = useLMSTheme();



  const completion =
    total > 0
      ? Math.round((submitted / total) * 100)
      : 0;

  return (
    <LinearGradient
      colors={G.primary}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
      style={s.hero}
    >

      {/* BACKGROUND DECORATION */}

      <View
        pointerEvents="none"
        style={s.heroOrb}
      />

      <View
        pointerEvents="none"
        style={s.heroOrbInner}
      />

      {/* HEADER */}

      <View style={s.between}>

        <NovaText
          size={11}
          color={LMS_COLORS.heroMuted}
          weight="semibold"
          style={s.eyebrow}
        >
          YOUR WORKSPACE
        </NovaText>

        <View style={s.heroArrow}>

          <Ionicons
            name="trending-up-outline"
            size={21}
            color="#FFFFFF"
          />

        </View>

      </View>

      <NovaText
        size={32}
        color="#FFFFFF"
        weight="extraBold"
        style={{ letterSpacing: -1.3 }}
      >
        Stay ahead.
      </NovaText>

      <NovaText
        size={12}
        color={LMS_COLORS.heroMuted}
        style={{ lineHeight: 19 }}
      >
        Every assignment, every deadline. Together.
      </NovaText>

      {/* COMPLETION BADGE */}

      {total > 0 && (

        <View style={s.completionBadge}>

          <Ionicons
            name="checkmark-circle"
            size={15}
            color="#354617"
          />

          <NovaText
            size={10}
            color="#354617"
            weight="bold"
          >
            {completion}% of discovered assignments submitted
          </NovaText>

        </View>

      )}

      {/* PROGRESS BAR */}

      {total > 0 && (

        <View style={s.heroProgress}>

          <View
            style={[
              s.heroProgressFill,
              {
                width: `${completion}%`,
              },
            ]}
          />

        </View>

      )}

      <View style={s.heroDivider} />

      {/* STATISTICS */}

      <View style={s.metrics}>

        {[
          [pending, 'Pending'],
          [submitted, 'Submitted'],
          [unknown, 'Unknown'],
        ].map(([value, label]) => (

          <View
            key={label}
            style={s.metric}
          >

            <NovaText
              size={29}
              color="#FFFFFF"
              weight="extraBold"
            >
              {String(value).padStart(2, '0')}
            </NovaText>

            <NovaText
              size={11}
              color={LMS_COLORS.heroMuted}
            >
              {label}
            </NovaText>

          </View>

        ))}

      </View>

    </LinearGradient>
  );
}

// ======================================================
// MAIN LMS SCREEN
// ======================================================

export default function LMS({
  data,
  syncing = false,
  status,
  error,
  disabled = false,
  onSync,
}) {

  const {
    C,
    G,
    isDark,
    LMS_COLORS,
    s,
  } = useLMSTheme();



  // ====================================================
  // LOCAL STATE
  // ====================================================

  const [section, setSection] =
    useState('Assignments');

  const [filter, setFilter] =
    useState('all');

  const [query, setQuery] =
    useState('');

  const [selectedCourse, setSelectedCourse] =
    useState(null);

  const [
    selectedAssignment,
    setSelectedAssignment,
  ] = useState(null);

  const [
    showSyncDetails,
    setShowSyncDetails,
  ] = useState(false);

  // ====================================================
  // DATA
  // ====================================================

  const courses =
    Array.isArray(data?.courses)
      ? data.courses
      : EMPTY;

  const assignments =
    Array.isArray(data?.assignments)
      ? data.assignments
      : EMPTY;

  const connected =
    data?.authenticated === true;

  const busy = syncing || disabled;

  // ====================================================
  // STATISTICS
  // ====================================================

  const submitted = assignments.filter(
    item => item.status === 'submitted'
  ).length;

  const pending = assignments.filter(
    item => item.status === 'pending'
  ).length;

  const unknown = assignments.filter(
    item =>
      !item.detailsLoaded ||
      !item.status ||
      item.status === 'unknown'
  ).length;

  // ====================================================
  // FILTER ASSIGNMENTS
  // ====================================================

  const visibleAssignments = useMemo(() => {

    const search =
      query.trim().toLowerCase();

    return assignments.filter(item => {

      if (
        selectedCourse !== null &&
        String(item.courseId) !==
          String(selectedCourse)
      ) {
        return false;
      }

      if (
        filter !== 'all' &&
        (item.status || 'unknown') !== filter
      ) {
        return false;
      }

      if (
        search &&
        ![
          item.name,
          item.courseName,
          item.description,
        ]
          .join(' ')
          .toLowerCase()
          .includes(search)
      ) {
        return false;
      }

      return true;

    });

  }, [
    assignments,
    query,
    filter,
    selectedCourse,
  ]);

  const activeCourse = courses.find(
    course =>
      String(course.id) === String(selectedCourse)
  );

  // ====================================================
  // ACTIONS
  // ====================================================

  function refresh() {

    if (busy) return;

    haptic.selection();

    onSync?.();

  }

  function selectSubject(course) {

    haptic.selection();

    setSelectedCourse(course.id);

    setFilter('all');

    setQuery('');

    setSection('Assignments');

  }

  function changeSection(value) {

    if (value === section) return;

    haptic.selection();

    setSection(value);

  }

  function changeFilter(value) {

    if (filter === value) return;

    haptic.selection();

    setFilter(value);

  }

  // ====================================================
  // INTERFACE
  // ====================================================

  return (
    <View style={s.container}>

      <ScrollView

        showsVerticalScrollIndicator={false}

        keyboardShouldPersistTaps="handled"

        contentContainerStyle={s.content}

        refreshControl={
          <RefreshControl
            refreshing={syncing}
            onRefresh={refresh}
            tintColor={C.primary}
            colors={[C.primary]}
          />
        }

      >

        {/* ============================================
            HEADER
        ============================================ */}

        <View style={s.header}>

          <View style={{ flex: 1 }}>

            <NovaText
              size={10}
              color={C.muted}
              weight="semibold"
              style={s.eyebrow}
            >
              ACADEMIC WORKSPACE
            </NovaText>

            <NovaText
              size={38}
              weight="extraBold"
              style={s.heading}
            >
              Academics.
            </NovaText>

            <NovaText
              size={12}
              color={C.muted}
            >
              2026 — 2027 / Odd semester
            </NovaText>

          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Synchronise LMS"
            disabled={busy}
            onPress={refresh}
            style={[
              s.refresh,
              busy && { opacity: 0.55 },
            ]}
          >

            {syncing ? (

              <ActivityIndicator
                size="small"
                color={C.primary}
              />

            ) : (

              <Ionicons
                name="refresh-outline"
                color={C.primary}
                size={24}
              />

            )}

          </Pressable>

        </View>

        {/* ============================================
            CONNECTION STATUS
        ============================================ */}

        <View style={s.connection}>

          <View
            style={[
              s.dot,
              {
                backgroundColor: syncing
                  ? C.primary
                  : connected
                    ? LMS_COLORS.submitted
                    : C.muted,
              },
            ]}
          />

          <NovaText
            size={11}
            color={C.muted}
            style={{ flex: 1 }}
          >
            {syncing
              ? status || 'Synchronising LMS…'
              : connected
                ? 'Synced with LMS'
                : 'Not connected to LMS'}
          </NovaText>

          {connected && data?.partial && (

            <Pressable

              accessibilityRole="button"

              accessibilityLabel="View synchronisation information"

              hitSlop={10}

              onPress={() => {

                haptic.selection();

                setShowSyncDetails(
                  old => !old
                );

              }}

            >

              <Ionicons
                name="information-circle-outline"
                size={19}
                color={LMS_COLORS.pending}
              />

            </Pressable>

          )}

        </View>

        {/* ============================================
            ERROR
        ============================================ */}

        {!!error && (

          <View style={s.errorBox}>

            <Ionicons
              name="alert-circle-outline"
              size={21}
              color={C.red}
            />

            <NovaText
              size={12}
              color={C.red}
              style={{ flex: 1 }}
            >
              {error}
            </NovaText>

          </View>

        )}

        {/* ============================================
            INITIAL CONNECTION
        ============================================ */}

        {!connected && (

          <View style={s.connectPanel}>

            <LinearGradient
              colors={G.primary}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={s.connectIcon}
            >

              <Ionicons
                name="book-outline"
                size={35}
                color="#FFFFFF"
              />

            </LinearGradient>

            <NovaText
              size={27}
              weight="extraBold"
              style={{ letterSpacing: -1 }}
            >
              {syncing
                ? 'Setting things up.'
                : 'Connect your LMS.'}
            </NovaText>

            <NovaText
              size={14}
              color={C.muted}
              style={{ lineHeight: 22 }}
            >
              {syncing
                ? 'Nova is organising your subjects and assignments.'
                : 'Bring your subjects, assignments and deadlines together using your existing Amizone account.'}
            </NovaText>

            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={refresh}
              style={[
                busy && { opacity: 0.65 },
              ]}
            >

              <LinearGradient
                colors={G.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={s.primaryButton}
              >

                {syncing ? (

                  <NovaText
                    size={13}
                    color="#FFFFFF"
                    weight="semibold"
                  >
                    Synchronising…
                  </NovaText>

                ) : (

                  <>

                    <NovaText
                      size={14}
                      color="#FFFFFF"
                      weight="semibold"
                    >
                      Connect LMS
                    </NovaText>

                    <Ionicons
                      name="arrow-forward"
                      size={19}
                      color="#FFFFFF"
                    />

                  </>

                )}

              </LinearGradient>

            </Pressable>

            {disabled && !syncing && (

              <NovaText
                size={12}
                color={C.muted}
              >
                Attendance synchronisation is running.
              </NovaText>

            )}

          </View>

        )}

        {/* ============================================
            ACADEMIC WORKSPACE
        ============================================ */}

        {connected && (

          <>

            <WorkspaceCard
              pending={pending}
              submitted={submitted}
              unknown={unknown}
              total={assignments.length}
            />

            {/* PARTIAL SYNC INFORMATION */}

            {data.partial && (

              <Pressable

                onPress={() => {

                  haptic.selection();

                  setShowSyncDetails(
                    old => !old
                  );

                }}

                style={s.partialNotice}

              >

                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color={LMS_COLORS.pending}
                />

                <NovaText
                  size={11}
                  color={LMS_COLORS.pending}
                  style={{ flex: 1 }}
                >
                  Some records could not be loaded.
                </NovaText>

                <Ionicons

                  name={
                    showSyncDetails
                      ? 'chevron-up'
                      : 'chevron-down'
                  }

                  size={14}

                  color={LMS_COLORS.pending}

                />

              </Pressable>

            )}

            {data.partial && showSyncDetails && (

              <View style={s.syncDetails}>

                <NovaText
                  size={12}
                  color={C.muted}
                  style={{ lineHeight: 19 }}
                >
                  Assignment counts may be incomplete.
                  Refresh to retrieve missing records.
                </NovaText>

                {Array.isArray(data.errors) &&
                  data.errors.slice(0, 5).map(
                    (message, index) => (

                      <NovaText
                        key={index}
                        size={11}
                        color={C.muted}
                      >
                        {'• '}{String(message)}
                      </NovaText>

                    )
                  )}

              </View>

            )}

            {/* ========================================
                SEGMENTED NAVIGATION
            ======================================== */}

            <View style={s.sections}>

              {SECTIONS.map(item => {

                const selected =
                  section === item.key;

                return (

                  <Pressable

                    key={item.key}

                    accessibilityRole="tab"

                    accessibilityState={{
                      selected,
                    }}

                    onPress={() =>
                      changeSection(item.key)
                    }

                    style={s.section}

                  >

                    {selected ? (

                      <LinearGradient

                        colors={G.primary}

                        start={{ x: 0, y: 0 }}

                        end={{ x: 1, y: 1 }}

                        style={s.sectionInner}

                      >

                        <Ionicons
                          name={item.icon}
                          size={15}
                          color="#FFFFFF"
                        />

                        <NovaText
                          size={11}
                          weight="semibold"
                          color="#FFFFFF"
                        >
                          {item.key}
                        </NovaText>

                      </LinearGradient>

                    ) : (

                      <View
                        style={s.sectionInner}
                      >

                        <Ionicons
                          name={item.icon}
                          size={15}
                          color={C.muted}
                        />

                        <NovaText
                          size={11}
                          weight="medium"
                          color={C.muted}
                        >
                          {item.key}
                        </NovaText>

                      </View>

                    )}

                  </Pressable>

                );

              })}

            </View>

            {/* ========================================
                ASSIGNMENTS SECTION
            ======================================== */}

            {section === 'Assignments' && (

              <>

                {!!activeCourse && (

                  <View style={s.courseFilter}>

                    <Ionicons
                      name="layers-outline"
                      color={C.primary}
                      size={17}
                    />

                    <NovaText
                      size={12}
                      weight="semibold"
                      color={C.primary}
                      style={{ flex: 1 }}
                    >
                      {activeCourse.name}
                    </NovaText>

                    <Pressable
                      hitSlop={10}
                      onPress={() =>
                        setSelectedCourse(null)
                      }
                    >

                      <Ionicons
                        name="close-circle"
                        size={20}
                        color={C.primary}
                      />

                    </Pressable>

                  </View>

                )}

                {/* SEARCH */}

                <View style={s.search}>

                  <Ionicons
                    name="search-outline"
                    size={19}
                    color={C.muted}
                  />

                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search assignments"
                    placeholderTextColor={C.muted}
                    keyboardAppearance={isDark ? 'dark' : 'light'}
                    selectionColor={C.primary}
                    style={s.searchInput}
                    autoCorrect={false}
                    returnKeyType="search"
                  />

                  {!!query && (

                    <Pressable
                      hitSlop={8}
                      onPress={() => setQuery('')}
                    >

                      <Ionicons
                        name="close-circle"
                        size={18}
                        color={C.muted}
                      />

                    </Pressable>

                  )}

                </View>

                {/* FILTERS */}

                <ScrollView

                  horizontal

                  showsHorizontalScrollIndicator={false}

                  contentContainerStyle={s.filters}

                >

                  {FILTERS.map(item => {

                    const selected =
                      filter === item.key;

                    return (

                      <Pressable

                        key={item.key}

                        onPress={() =>
                          changeFilter(item.key)
                        }

                        style={[
                          s.filter,
                          selected &&
                            s.filterActive,
                        ]}

                      >

                        <NovaText

                          size={11}

                          weight="semibold"

                          color={
                            selected ? C.inverse : C.muted
                          }

                        >
                          {item.label}
                        </NovaText>

                      </Pressable>

                    );

                  })}

                </ScrollView>

                {/* ASSIGNMENT HEADING */}

                <View style={s.listHeading}>

                  <NovaText
                    size={19}
                    weight="extraBold"
                    style={{ letterSpacing: -0.5 }}
                  >
                    Assignments
                  </NovaText>

                  <View style={s.recordBadge}>

                    <NovaText
                      size={11}
                      color={C.primary}
                      weight="semibold"
                    >
                      {visibleAssignments.length} records
                    </NovaText>

                  </View>

                </View>

                {/* ASSIGNMENT CARDS */}

                {visibleAssignments.map(item => (

                  <AssignmentRow

                    key={String(item.id)}

                    item={item}

                    onPress={() => {

                      haptic.selection();

                      setSelectedAssignment(item);

                    }}

                  />

                ))}

                {/* EMPTY STATE */}

                {!visibleAssignments.length && (

                  <View style={s.empty}>

                    <View style={s.emptyIcon}>

                      <Ionicons
                        name="document-text-outline"
                        size={32}
                        color={C.primary}
                      />

                    </View>

                    <NovaText
                      size={18}
                      weight="bold"
                    >
                      No assignments found.
                    </NovaText>

                    <NovaText
                      size={12}
                      color={C.muted}
                      style={s.emptyDescription}
                    >
                      {data.partial
                        ? 'Some records are unavailable. Try refreshing.'
                        : 'No records match the selected filters.'}
                    </NovaText>

                    {(filter !== 'all' ||
                      !!query ||
                      selectedCourse !== null) && (

                      <Pressable

                        onPress={() => {

                          haptic.selection();

                          setFilter('all');

                          setQuery('');

                          setSelectedCourse(null);

                        }}

                      >

                        <NovaText
                          size={13}
                          color={C.primary}
                          weight="semibold"
                        >
                          Clear filters
                        </NovaText>

                      </Pressable>

                    )}

                  </View>

                )}

              </>

            )}

            {/* ========================================
                SUBJECTS SECTION
            ======================================== */}

            {section === 'Subjects' && (

              <>

                <View style={s.listHeading}>

                  <NovaText
                    size={19}
                    weight="extraBold"
                    style={{ letterSpacing: -0.5 }}
                  >
                    Enrolled subjects
                  </NovaText>

                  <View style={s.recordBadge}>

                    <NovaText
                      size={11}
                      weight="semibold"
                      color={C.primary}
                    >
                      {courses.length} courses
                    </NovaText>

                  </View>

                </View>

                {courses.map(course => (

                  <SubjectRow

                    key={String(course.id)}

                    course={course}

                    assignments={assignments}

                    onPress={() =>
                      selectSubject(course)
                    }

                  />

                ))}

                {!courses.length && (

                  <View style={s.empty}>

                    <Ionicons
                      name="book-outline"
                      color={C.primary}
                      size={35}
                    />

                    <NovaText
                      size={14}
                      color={C.muted}
                    >
                      No course records available.
                    </NovaText>

                  </View>

                )}

              </>

            )}

            {/* ========================================
                TOOLS SECTION
            ======================================== */}

            {section === 'Tools' && (

              <>

                <NovaText
                  size={22}
                  weight="extraBold"
                  style={{ letterSpacing: -0.7 }}
                >
                  Your toolkit.
                </NovaText>

                <NovaText
                  size={12}
                  color={C.muted}
                  style={{ marginTop: 6 }}
                >
                  Everything you need to study smarter.
                </NovaText>

                <View style={s.toolGrid}>

                  {TOOLS.map(tool => (

                    <View

                      key={tool.title}

                      style={s.toolCard}

                    >

                      <View

                        style={[
                          s.toolIcon,
                          {
                            backgroundColor:
                              isDark ? C.primarySoft : tool.background,
                          },
                        ]}

                      >

                        <Ionicons
                          name={tool.icon}
                          size={25}
                          color={isDark ? C.primary : tool.color}
                        />

                      </View>

                      <NovaText
                        size={15}
                        weight="bold"
                      >
                        {tool.title}
                      </NovaText>

                      <NovaText
                        size={11}
                        color={C.muted}
                        style={{ lineHeight: 17 }}
                      >
                        {tool.description}
                      </NovaText>

                      <View style={s.soonBadge}>

                        <NovaText
                          size={9}
                          color={C.primary}
                          weight="semibold"
                        >
                          COMING SOON
                        </NovaText>

                      </View>

                    </View>

                  ))}

                </View>

              </>

            )}

            {/* ========================================
                LAST SYNCHRONISED
            ======================================== */}

            {!!data?.syncedAt && (

              <View style={s.footer}>

                <Ionicons
                  name="shield-checkmark-outline"
                  size={14}
                  color={C.muted}
                />

                <NovaText
                  size={10}
                  color={C.muted}
                  style={{ textAlign: 'center' }}
                >
                  Last synced{' '}
                  {new Date(
                    data.syncedAt
                  ).toLocaleString()}
                </NovaText>

              </View>

            )}

          </>

        )}

      </ScrollView>

      {/* ============================================
          ASSIGNMENT DETAILS
      ============================================ */}

      <AssignmentDetail

        assignment={selectedAssignment}

        visible={!!selectedAssignment}

        onClose={() =>
          setSelectedAssignment(null)
        }

      />

    </View>
  );
}

// ======================================================
// STYLES
// ======================================================

function createStyles(C, LMS_COLORS, isDark) {
  return StyleSheet.create({

  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 35,
  },

  // ====================================================
  // HEADER
  // ====================================================

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  eyebrow: {
    letterSpacing: 1.4,
  },

  heading: {
    letterSpacing: -2,
    marginTop: 7,
    marginBottom: 4,
  },

  refresh: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow(1, isDark),
  },

  connection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 14,
    marginBottom: 19,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // ====================================================
  // INITIAL CONNECTION
  // ====================================================

  connectPanel: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 25,
    padding: 24,
    gap: 18,
    ...shadow(1, isDark),
  },

  connectIcon: {
    width: 70,
    height: 70,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryButton: {
    minHeight: 53,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  // ====================================================
  // PURPLE HERO CARD
  // ====================================================

  hero: {
    borderRadius: 25,
    padding: 22,
    gap: 12,
    overflow: 'hidden',
    position: 'relative',
  },

  heroOrb: {
    position: 'absolute',
    width: 245,
    height: 245,
    borderRadius: 123,
    top: -135,
    right: -65,
    backgroundColor:
      'rgba(255,255,255,0.10)',
  },

  heroOrbInner: {
    position: 'absolute',
    width: 175,
    height: 175,
    borderRadius: 88,
    top: -95,
    right: -30,
    backgroundColor:
      'rgba(255,255,255,0.07)',
  },

  heroArrow: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor:
      'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  completionBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: LMS_COLORS.lime,
    gap: 5,
  },

  heroProgress: {
    height: 5,
    borderRadius: 3,
    backgroundColor:
      'rgba(255,255,255,0.23)',
    overflow: 'hidden',
    marginTop: 2,
  },

  heroProgressFill: {
    height: 5,
    borderRadius: 3,
    backgroundColor: LMS_COLORS.lime,
  },

  heroDivider: {
    height: 1,
    backgroundColor:
      LMS_COLORS.heroDivider,
    marginVertical: 3,
  },

  metrics: {
    flexDirection: 'row',
    gap: 10,
  },

  metric: {
    flex: 1,
    gap: 4,
  },

  // ====================================================
  // SYNC WARNINGS
  // ====================================================

  partialNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 3,
    marginTop: 12,
  },

  syncDetails: {
    backgroundColor: C.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.line,
    marginTop: 10,
    gap: 6,
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    marginBottom: 16,
    borderRadius: 13,
    backgroundColor: C.redSoft,
  },

  // ====================================================
  // PLANNER STYLE SEGMENTED CONTROL
  // ====================================================

  sections: {
    flexDirection: 'row',
    marginTop: 20,
    marginBottom: 20,
    padding: 4,
    gap: 3,
    backgroundColor: C.primarySoft,
    borderRadius: 16,
  },

  section: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },

  sectionInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 40,
    paddingHorizontal: 4,
  },

  // ====================================================
  // SEARCH AND FILTERS
  // ====================================================

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    minHeight: 48,
    borderRadius: 15,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    gap: 9,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 12,
    color: C.text,
  },

  filters: {
    gap: 8,
    paddingVertical: 17,
    paddingRight: 10,
  },

  filter: {
    minHeight: 34,
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: C.surface,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: C.line,
  },

  filterActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },

  courseFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.primarySoft,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    gap: 9,
  },

  // ====================================================
  // LIST HEADINGS
  // ====================================================

  listHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 3,
    marginBottom: 15,
  },

  recordBadge: {
    borderRadius: 12,
    backgroundColor: C.primarySoft,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },

  // ====================================================
  // ASSIGNMENT CARDS
  // ====================================================

  assignmentRow: {
    borderRadius: 19,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    padding: 15,
    gap: 12,
    marginBottom: 11,
    ...shadow(1, isDark),
  },

  assignmentMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  assignmentInfo: {
    flex: 1,
    gap: 5,
  },

  assignmentIcon: {
    width: 46,
    height: 48,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  assignmentDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  assignmentDivider: {
    height: 1,
    backgroundColor: C.line,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingVertical: 5,
    paddingHorizontal: 8,
    gap: 4,
  },

  // ====================================================
  // SUBJECTS
  // ====================================================

  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 13,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 18,
    marginBottom: 10,
    ...shadow(1, isDark),
  },

  subjectIcon: {
    width: 46,
    height: 48,
    borderRadius: 13,
    backgroundColor: C.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: C.primarySoft,
    overflow: 'hidden',
  },

  progressFill: {
    height: 5,
    borderRadius: 3,
  },

  // ====================================================
  // EMPTY STATES
  // ====================================================

  empty: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 15,
    gap: 13,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 21,
    backgroundColor: C.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyDescription: {
    textAlign: 'center',
    lineHeight: 20,
  },

  // ====================================================
  // TOOLKIT
  // ====================================================

  toolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginTop: 18,
  },

  toolCard: {
    width: '48%',
    padding: 17,
    borderRadius: 20,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    gap: 10,
    ...shadow(1, isDark),
  },

  toolIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  soonBadge: {
    alignSelf: 'flex-start',
    backgroundColor: C.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },

  // ====================================================
  // FOOTER
  // ====================================================

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 27,
  },

});
}
