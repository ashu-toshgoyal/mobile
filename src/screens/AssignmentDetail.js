
import {
  View,
  Modal,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';

import { SafeAreaView } from
  'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import { C } from '../theme';
import { NovaText } from '../ui';

// ======================================================
// DETAIL ROW
// ======================================================

function DetailRow({
  icon,
  label,
  value,
  color,
}) {
  if (!value) return null;

  return (
    <View style={s.detailRow}>

      <Ionicons
        name={icon}
        size={21}
        color={C.muted}
      />

      <View style={{ flex: 1, gap: 6 }}>

        <NovaText
          size={11}
          color={C.muted}
        >
          {label}
        </NovaText>

        <NovaText
          size={14}
          weight="medium"
          color={color || C.text}
        >
          {value}
        </NovaText>

      </View>

    </View>
  );
}

// ======================================================
// ASSIGNMENT DETAIL SCREEN
// ======================================================

export default function AssignmentDetail({
  assignment,
  visible,
  onClose,
}) {
  if (!assignment) return null;

  const submitted =
    assignment.status === 'submitted';

  const files = Array.isArray(assignment.files)
    ? assignment.files
    : [];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >

      <SafeAreaView style={s.container}>

        {/* HEADER */}

        <View style={s.header}>

          <NovaText
            color={C.muted}
            size={10}
            weight="semibold"
            style={{ letterSpacing: 1.5 }}
          >
            ASSIGNMENT DETAILS
          </NovaText>

          <Pressable
            onPress={onClose}
            accessibilityLabel="Close assignment"
            style={s.close}
          >
            <Ionicons
              name="close"
              size={23}
              color={C.text}
            />
          </Pressable>

        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.content}
        >

          <NovaText
            color={C.muted}
            size={12}
          >
            {assignment.courseName}
          </NovaText>

          <NovaText
            size={35}
            weight="extraBold"
            style={s.title}
          >
            {assignment.name || 'Assignment'}
          </NovaText>

          {/* STATUS */}

          <View
            style={[
              s.statusPanel,
              {
                backgroundColor: submitted
                  ? '#E5EBE0'
                  : C.surface,
              },
            ]}
          >

            <Ionicons
              name={
                submitted
                  ? 'checkmark-circle-outline'
                  : 'time-outline'
              }
              size={29}
              color={
                submitted
                  ? '#54745D'
                  : C.primary
              }
            />

            <View style={{ flex: 1, gap: 5 }}>

              <NovaText
                size={16}
                weight="bold"
                color={
                  submitted
                    ? '#344C38'
                    : C.text
                }
              >
                {assignment.submissionStatus ||
                  'Submission status unavailable'}
              </NovaText>

              {!!assignment.gradingStatus && (
                <NovaText
                  color={
                    submitted
                      ? '#697D68'
                      : C.muted
                  }
                  size={12}
                >
                  {assignment.gradingStatus}
                </NovaText>
              )}

            </View>

          </View>

          {!assignment.detailsLoaded && (
            <NovaText
              size={12}
              color={C.muted}
              style={{ marginBottom: 18 }}
            >
              Full assignment details were not loaded.
              Return to LMS and synchronise again.
            </NovaText>
          )}

          {/* IMPORTANT DATES */}

          <NovaText
            size={10}
            color={C.muted}
            weight="semibold"
            style={s.sectionTitle}
          >
            IMPORTANT DATES
          </NovaText>

          <DetailRow
            icon="calendar-outline"
            label="Opened"
            value={assignment.openedText}
          />

          <DetailRow
            icon="alarm-outline"
            label="Due date"
            value={assignment.dueText}
          />

          <DetailRow
            icon="time-outline"
            label="Submission timing"
            value={assignment.timeRemaining}
          />

          <DetailRow
            icon="create-outline"
            label="Last modified"
            value={assignment.lastModified}
          />

          {!assignment.openedText &&
            !assignment.dueText &&
            !assignment.lastModified && (
              <NovaText
                color={C.muted}
                size={12}
              >
                No date information available.
              </NovaText>
            )}

          {/* DESCRIPTION */}

          <NovaText
            size={10}
            color={C.muted}
            weight="semibold"
            style={s.sectionTitle}
          >
            INSTRUCTIONS
          </NovaText>

          <NovaText
            size={14}
            style={{ lineHeight: 23 }}
            color={C.text}
          >
            {assignment.description ||
              'No instructions retrieved.'}
          </NovaText>

          {/* ATTACHMENTS */}

          <NovaText
            size={10}
            color={C.muted}
            weight="semibold"
            style={s.sectionTitle}
          >
            ATTACHMENTS
          </NovaText>

          {files.map((file, index) => (
            <View
              key={`${file.name}-${index}`}
              style={s.file}
            >

              <View style={s.fileIcon}>
                <Ionicons
                  name="document-text-outline"
                  size={24}
                  color={C.primary}
                />
              </View>

              <View style={{ flex: 1, gap: 4 }}>
                <NovaText
                  size={13}
                  weight="semibold"
                >
                  {file.name || 'Attachment'}
                </NovaText>

                <NovaText
                  size={11}
                  color={C.muted}
                >
                  Available on LMS
                </NovaText>
              </View>

            </View>
          ))}

          {!files.length && (
            <NovaText
              color={C.muted}
              size={12}
            >
              No attachments retrieved.
            </NovaText>
          )}

          {/* FUTURE AUTOMATION */}

          <NovaText
            size={10}
            color={C.muted}
            weight="semibold"
            style={s.sectionTitle}
          >
            WORKSPACE TOOLS
          </NovaText>

          {[
            [
              'calendar-outline',
              'Calendar integration',
            ],
            [
              'notifications-outline',
              'Deadline reminders',
            ],
            [
              'scan-outline',
              'Scan assignment',
            ],
            [
              'documents-outline',
              'PDF Studio',
            ],
          ].map(([icon, label]) => (
            <View
              key={label}
              style={s.tool}
            >
              <Ionicons
                name={icon}
                size={21}
                color={C.muted}
              />

              <View style={{ flex: 1 }}>
                <NovaText
                  size={13}
                  color={C.muted}
                >
                  {label}
                </NovaText>
              </View>

              <NovaText
                size={10}
                color={C.muted}
              >
                Soon
              </NovaText>

            </View>
          ))}

        </ScrollView>

      </SafeAreaView>

    </Modal>
  );
}

// ======================================================
// STYLES
// ======================================================

const s = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 15,
  },

  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 14,
  },

  title: {
    letterSpacing: -1.7,
    marginTop: 8,
    marginBottom: 25,
  },

  statusPanel: {
    padding: 19,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },

  sectionTitle: {
    letterSpacing: 1.5,
    marginTop: 24,
    marginBottom: 16,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },

  file: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 14,
    borderRadius: 15,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 10,
  },

  fileIcon: {
    width: 43,
    height: 48,
    borderRadius: 10,
    backgroundColor: C.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },

  tool: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },

});
