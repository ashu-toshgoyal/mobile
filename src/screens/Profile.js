import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C } from '../theme';

export default function Profile({
  studentName,
  studentId,
  savedAt,
  onForget,
}) {
  const confirmForget = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onForget?.();
  };

  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <Text style={s.title}>Profile</Text>
      <Text style={s.sub}>Manage your Nova account</Text>

      <View style={s.card}>
        <View style={s.avatar}>
          <Ionicons name="person" size={34} color="#000" />
        </View>

        <Text style={s.name}>{studentName || 'Student'}</Text>
        <Text style={s.id}>{studentId || 'No ID available'}</Text>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Account</Text>

        <View style={s.infoRow}>
          <Text style={s.infoLabel}>Student name</Text>
          <Text style={s.infoValue}>{studentName || 'Student'}</Text>
        </View>

        <View style={s.infoRow}>
          <Text style={s.infoLabel}>Amizone ID</Text>
          <Text style={s.infoValue}>{studentId || '--'}</Text>
        </View>

        <View style={s.infoRow}>
          <Text style={s.infoLabel}>Last sync</Text>
          <Text style={s.infoValue}>{savedAt || 'Not available'}</Text>
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Danger zone</Text>

        <Pressable style={s.forgetBtn} onPress={confirmForget}>
          <Ionicons name="trash-outline" size={18} color="#000" />
          <Text style={s.forgetText}>Forget account</Text>
        </Pressable>

        <Text style={s.note}>
          This removes your saved credentials and local data from this device.
        </Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: {
    padding: 18,
    gap: 16,
    paddingBottom: 140,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
  },

  sub: {
    color: '#E5E5E5',
    marginTop: -6,
  },

  card: {
    backgroundColor: '#14213D',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    gap: 10,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FCA311',
    alignItems: 'center',
    justifyContent: 'center',
  },

  name: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },

  id: {
    color: '#E5E5E5',
    fontSize: 13,
  },

  section: {
    backgroundColor: '#14213D',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 14,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },

  infoRow: {
    gap: 5,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(229,229,229,0.15)',
  },

  infoLabel: {
    color: '#E5E5E5',
    fontSize: 12,
  },

  infoValue: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  forgetBtn: {
    backgroundColor: '#FCA311',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  forgetText: {
    color: '#000000',
    fontWeight: '800',
    fontSize: 14,
  },

  note: {
    color: '#E5E5E5',
    fontSize: 12,
    lineHeight: 18,
  },
});