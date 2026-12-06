import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { C } from './theme';

export function Background({ children }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient colors={['rgba(139,92,246,0.35)', 'transparent']} style={s.blobTop} />
      <LinearGradient colors={['transparent', 'rgba(52,211,153,0.18)']} style={s.blobBottom} />
      {children}
    </View>
  );
}

export const Glass = ({ children, style }) => <View style={[s.glass, style]}>{children}</View>;

export function Btn({ title, onPress, soft, disabled, style }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [s.btn, soft && s.btnSoft, (pressed || disabled) && { opacity: 0.6 }, style]}>
      <Text style={[s.btnText, soft && { color: C.text }]}>{title}</Text>
    </Pressable>
  );
}

export function Bar({ value, color, target }) {
  return (
    <View style={s.track}>
      <View style={[s.fill, { width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }]} />
      <View style={[s.mark, { left: `${target}%` }]} />
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function Ring({ value, color, size = 190, label, sub }) {
  const r = (size - 24) / 2;
  const circ = 2 * Math.PI * r;
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: Math.min(100, value) / 100, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [value]);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={C.violet} />
            <Stop offset="1" stopColor={color} />
          </SvgGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={14} fill="none" />
        <AnimatedCircle
          cx={size / 2} cy={size / 2} r={r} stroke="url(#g)" strokeWidth={14} fill="none" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={progress.interpolate({ inputRange: [0, 1], outputRange: [circ, 0] })}
          rotation="-90" origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <Text style={{ color: C.text, fontSize: 38, fontWeight: '800' }}>{label}</Text>
      <Text style={{ color: C.muted }}>{sub}</Text>
    </View>
  );
}

// First-run loading: a ring of light that breathes, so waiting feels alive
export function Awakening({ text }) {
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(spin, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: true })).start();
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 1400, useNativeDriver: true }),
    ])).start();
  }, []);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.06] });
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      <Animated.View style={{ transform: [{ rotate }, { scale }] }}>
        <Svg width={160} height={160}>
          <Defs>
            <SvgGradient id="a" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={C.violet} />
              <Stop offset="1" stopColor={C.green} />
            </SvgGradient>
          </Defs>
          <Circle cx={80} cy={80} r={64} stroke="url(#a)" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="260 150" />
          <Circle cx={80} cy={80} r={42} stroke={C.violet} strokeOpacity={0.4} strokeWidth={4} fill="none" strokeDasharray="40 30" />
        </Svg>
      </Animated.View>
      <Text style={{ color: C.muted, fontSize: 15 }}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  blobTop: { position: 'absolute', top: -120, left: -80, right: -80, height: 420, borderRadius: 300 },
  blobBottom: { position: 'absolute', bottom: -140, left: -60, right: -60, height: 380, borderRadius: 300 },
  glass: { backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 22, padding: 16 },
  btn: { backgroundColor: C.violet, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18, alignItems: 'center' },
  btnSoft: { backgroundColor: C.cardStrong },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  mark: { position: 'absolute', top: 0, width: 2, height: 8, backgroundColor: C.text, opacity: 0.7 },
});
