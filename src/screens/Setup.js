import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Glass } from '../ui';
import { C } from '../theme';

export default function Setup({ onSubmit, error }) {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const ready = id.trim() && password;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.wrap}>
      <Text style={s.brand}>nova</Text>
      <Text style={s.tag}>Know your margin.</Text>
      <Glass style={{ gap: 12, marginTop: 28 }}>
        <Text style={s.label}>Student ID</Text>
        <TextInput value={id} onChangeText={setId} style={s.input} autoCapitalize="none" autoCorrect={false} keyboardType="default" placeholderTextColor={C.muted} />
        <Text style={s.label}>Password</Text>
        <TextInput value={password} onChangeText={setPassword} style={s.input} secureTextEntry autoCapitalize="none" autoCorrect={false} placeholderTextColor={C.muted} />
        {!!error && <Text style={{ color: C.red }}>{error}</Text>}
        <Btn title="Save and continue" disabled={!ready} onPress={() => onSubmit(id.trim(), password)} />
      </Glass>
      <Text style={s.note}>Your ID and password are stored only on this phone, in its secure storage. After this, Face ID or your fingerprint opens Nova.</Text>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: 24 },
  brand: { color: C.text, fontSize: 52, fontWeight: '800', letterSpacing: -1 },
  tag: { color: C.muted, fontSize: 16 },
  label: { color: C.muted, fontSize: 12, fontWeight: '700' },
  input: { backgroundColor: 'rgba(255,255,255,0.07)', color: C.text, borderRadius: 12, padding: 14, fontSize: 16 },
  note: { color: C.muted, fontSize: 12, marginTop: 16, lineHeight: 18 },
});
