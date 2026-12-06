import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Label } from '../ui';
import { C } from '../theme';

export default function Setup({ onSubmit, error }) {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const ready = id.trim() && password;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.wrap}>
      <Text style={s.brand}>nova<Text style={{ color: C.rose }}>.</Text></Text>
      <Text style={s.tag}>know your margin</Text>
      <View style={{ marginTop: 44, gap: 8 }}>
        <Label>Student ID</Label>
        <TextInput value={id} onChangeText={setId} style={s.input} autoCapitalize="none" autoCorrect={false} selectionColor={C.rose} />
        <Label style={{ marginTop: 14 }}>Password</Label>
        <TextInput value={password} onChangeText={setPassword} style={s.input} secureTextEntry autoCapitalize="none" autoCorrect={false} selectionColor={C.rose} />
        {!!error && <Text style={{ color: C.rose, marginTop: 6 }}>{error}</Text>}
        <Btn title="CONTINUE" disabled={!ready} onPress={() => onSubmit(id.trim(), password)} style={{ marginTop: 22 }} />
      </View>
      <Text style={s.note}>Stored only on this phone, in secure storage. After this, Face ID or your fingerprint opens Nova.</Text>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: 28 },
  brand: { color: C.text, fontSize: 76, fontWeight: '900', letterSpacing: -3 },
  tag: { color: C.blue, fontSize: 13, fontWeight: '800', letterSpacing: 4, textTransform: 'uppercase', marginTop: -4 },
  input: { color: C.text, fontSize: 20, fontWeight: '600', borderBottomWidth: 2, borderBottomColor: C.blue, paddingVertical: 10 },
  note: { color: C.muted, fontSize: 12, marginTop: 28, lineHeight: 18 },
});
