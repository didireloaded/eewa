import { StyleSheet, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { HELD, useInFront } from '@/components/front.tsx';

/** Where the stars are: part of the width, height on the page, size. */
const STARS = [
  [0.06, 96, 3], [0.17, 178, 2], [0.31, 84, 2], [0.44, 120, 3], [0.62, 78, 2], [0.71, 132, 3], [0.9, 172, 2], [0.95, 268, 3],
  [0.04, 312, 2], [0.12, 402, 3], [0.88, 372, 2], [0.8, 446, 3], [0.2, 486, 2], [0.94, 512, 2],
] as const;

const twinkle = (i: number) => ({
  animationName: { '0%': { opacity: 0.9 }, '50%': { opacity: 0.25 }, '100%': { opacity: 0.9 } },
  animationDuration: `${2.4 + (i % 4) * 0.7}s` as const,
  animationDelay: `${i * 210}ms` as const,
  animationIterationCount: 'infinite' as const,
  animationTimingFunction: cubicBezier(0.45, 0, 0.55, 1),
});
const TWINKLES = STARS.map((_, i) => twinkle(i));

/** The sky above the north, for After dark. */
export function Stars({ width }: { width: number }) {
  const still = useReducedMotion();
  const front = useInFront();
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      {STARS.map(([x, top, size], i) => (
        <Animated.View key={top} style={[styles.star, { left: x * width, top, width: size, height: size }, !still && TWINKLES[i], !still && !front && HELD]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ star: { position: 'absolute', borderRadius: 2, backgroundColor: '#F6F1FF', opacity: 0.8 } });
