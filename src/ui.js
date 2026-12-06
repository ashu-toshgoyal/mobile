import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { C, glow } from './theme';

export function Background({ children }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient colors={['rgba(31,162,255,0.28)', 'transparent']} start={{ x: 1, y: 0 }} end={{ x: 0.3, y: 0.5 }} style={s.glowTop} />
      <LinearGradient colors={['transparent', 'rgba(255,46,136,0.22)']} start={{ x: 0.7, y: 0.5 }} end={{ x: 0, y: 1 }} style={s.glowBottom} />
      {children}
    </View>
  );
}

export const Panel = ({ children, style, color }) => (
  <View style={[s.panel, color && { borderColor: color, ...glow(color, 10) }, style]}>{children}</View>
);

export const Label = ({ children, color = C.muted, style }) => (
  <Text style={[{ color, fontSize: 11, fontWeight: '800', letterSpacing: 2 }, style]}>{String(children).toUpperCase()}</Text>
);

export function Btn({ title, onPress, soft, disabled, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.btn, soft && s.btnSoft, !soft && glow(C.blue, 12), (pressed || disabled) && { opacity: 0.55 }, style]}
    >
      <Text style={[s.btnText, soft && { color: C.text }]}>{title}</Text>
    </Pressable>
  );
}

// Thin glowing line with a tick at the target
export function Bar({ value, color, target }) {
  return (
    <View style={s.track}>
      <View style={[s.fill, { width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }, glow(color, 8)]} />
      <View style={[s.tick, { left: `${target}%` }]} />
    </View>
  );
}

// First-run loading: two counter-rotating rings, cerulean and rose
export function Awakening({ text }) {
  const a = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(a, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true })).start();
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1300, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 1300, useNativeDriver: true }),
    ])).start();
  }, []);
  const cw = a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const ccw = a.interpolate({ inputRange: [0, 1], outputRange: ['360deg', '0deg'] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.05] });
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Animated.View style={{ width: 170, height: 170, transform: [{ scale }] }}>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: cw }] }]}>
          <Svg width={170} height={170}>
            <Defs>
              <SvgGradient id="b" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={C.blue} /><Stop offset="1" stopColor={C.ice} /></SvgGradient>
            </Defs>
            <Circle cx={85} cy={85} r={74} stroke="url(#b)" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="230 240" />
          </Svg>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: ccw }] }]}>
          <Svg width={170} height={170}>
            <Circle cx={85} cy={85} r={54} stroke={C.rose} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="120 220" />
          </Svg>
        </Animated.View>
      </Animated.View>
      <Label color={C.muted}>{text}</Label>
    </View>
  );
}

const s = StyleSheet.create({
  glowTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 380 },
  glowBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 380 },
  panel: { backgroundColor: C.panel, borderColor: C.line, borderWidth: 1, borderRadius: 20, padding: 16 },
  btn: { backgroundColor: C.blue, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center' },
  btnSoft: { backgroundColor: '#101820' },
  btnText: { color: '#000', fontWeight: '900', fontSize: 14, letterSpacing: 1 },
  track: { height: 6, borderRadius: 3, backgroundColor: '#131C26', overflow: 'visible' },
  fill: { height: 6, borderRadius: 3 },
  tick: { position: 'absolute', top: -4, width: 2, height: 14, backgroundColor: C.text, opacity: 0.8 },
});

export const Pill = ({ text, color = C.muted, style }) => (
  <View style={[{ backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, alignSelf: 'flex-start' }, style]}>
    <Text style={{ color, fontSize: 12, fontWeight: '700' }}>{text}</Text>
  </View>
);

export const Stat = ({ label, value, color = C.text }) => (
  <View style={{ flex: 1 }}>
    <Text style={{ color, fontSize: 30, fontWeight: '800', letterSpacing: -0.5 }}>{value}</Text>
    <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{label}</Text>
  </View>
);
