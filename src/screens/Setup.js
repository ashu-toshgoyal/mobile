import { useMemo, useState } from 'react';

import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Btn, Label } from '../ui';
import { useTheme } from '../ThemeContext';

export default function Setup({ onSubmit, error }) {

  const { colors: C, isDark } = useTheme();

  const s = useMemo(
    () => createStyles(C),
    [C]
  );

  const [id, setId] = useState('');
  const [password, setPassword] = useState('');

  const ready = Boolean(id.trim() && password);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={s.wrap}
    >

      <Text style={s.brand}>
        nova<Text style={{ color: C.rose }}>.</Text>
      </Text>

      <Text style={s.tag}>
        know your margin
      </Text>

      <View style={{ marginTop: 44, gap: 8 }}>

        <Label>Student ID</Label>

        <TextInput
          value={id}
          onChangeText={setId}
          style={s.input}
          autoCapitalize="none"
          autoCorrect={false}
          selectionColor={C.primary}
          keyboardAppearance={isDark ? 'dark' : 'light'}
          placeholderTextColor={C.muted}
          accessibilityLabel="Student ID"
        />

        <Label style={{ marginTop: 14 }}>
          Password
        </Label>

        <TextInput
          value={password}
          onChangeText={setPassword}
          style={s.input}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          selectionColor={C.primary}
          keyboardAppearance={isDark ? 'dark' : 'light'}
          placeholderTextColor={C.muted}
          accessibilityLabel="Password"
        />

        {!!error && (
          <Text style={s.error}>
            {error}
          </Text>
        )}

        <Btn
          title="CONTINUE"
          disabled={!ready}
          onPress={() => onSubmit(id.trim(), password)}
          style={{ marginTop: 22 }}
        />

      </View>

      <Text style={s.note}>
        Stored only on this phone, in secure storage.
        After this, Face ID or your fingerprint opens Nova.
      </Text>

    </KeyboardAvoidingView>
  );
}

function createStyles(C) {

  return StyleSheet.create({

    wrap: {
      flex: 1,
      justifyContent: 'center',
      padding: 28,
    },

    brand: {
      color: C.text,
      fontSize: 76,
      fontWeight: '900',
      letterSpacing: -3,
    },

    tag: {
      color: C.primary,
      fontSize: 13,
      fontWeight: '800',
      letterSpacing: 4,
      textTransform: 'uppercase',
      marginTop: -4,
    },

    input: {
      color: C.text,
      fontSize: 20,
      fontWeight: '600',
      borderBottomWidth: 2,
      borderBottomColor: C.primary,
      paddingVertical: 10,
    },

    error: {
      color: C.red,
      fontSize: 13,
      marginTop: 6,
    },

    note: {
      color: C.muted,
      fontSize: 12,
      marginTop: 28,
      lineHeight: 18,
    },

  });

}