import { StyleSheet, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { HELD, useInFront } from './front.tsx';
import { useColor } from '@/theme/look.ts';

const BANDS = [
  { share: 1, light: 0.2 },
  { share: 0.78, light: 0.24 },
  { share: 0.56, light: 0.3 },
] as const;

// Two quick taps and a rest, the way a toktokkie knocks. It starts in the middle
// and each circle further out feels it a moment later and a little less.
const beat = (much: number, wait: number) => ({
  animationName: {
    '0%': { transform: [{ scale: 1 }] },
    '9%': { transform: [{ scale: 1 + much }] },
    '20%': { transform: [{ scale: 1 }] },
    '29%': { transform: [{ scale: 1 + much * 0.8 }] },
    '48%': { transform: [{ scale: 1 }] },
    '100%': { transform: [{ scale: 1 }] },
  },
  animationDuration: '2.2s' as const,
  animationDelay: `${wait}ms` as const,
  animationIterationCount: 'infinite' as const,
  animationTimingFunction: cubicBezier(0.45, 0, 0.55, 1),
});
const BEATS = [beat(0.06, 220), beat(0.09, 110), beat(0.13, 0)] as const;

/** Circles of light behind the one object that matters on a screen. */
export function Rings({ size }: { size: number }) {
  const color = useColor();
  const still = useReducedMotion();
  const front = useInFront();
  return (
    <View aria-hidden pointerEvents="none" style={[styles.box, { width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }]}>
      {BANDS.map(({ share, light }, i) => (
        <Animated.View
          key={share}
          style={[styles.ring, { width: size * share, height: size * share, borderRadius: size, backgroundColor: `rgba(255, 255, 255, ${light * color.glow})` }, !still && BEATS[i], !still && !front && HELD]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', left: '50%', top: '50%', alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute' },
});
