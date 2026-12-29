import { useIsFocused } from 'expo-router';
import { useEffect, useEffectEvent } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, withTiming, type SharedValue } from 'react-native-reanimated';

import { Big } from '@/components/big.tsx';
import type { Verdict } from '@/game/round.ts';
import { LEVEL, pitch, SENSITIVITY, settle, stepTilt, type TiltState } from '@/game/tilt.ts';
import { watchGravity } from '@/lib/gravity';
import { settings } from '@/state/settings.ts';
import { useStore } from '@/state/store.ts';
import { useColor, themed } from '@/theme/look.ts';

export const EASE = Easing.bezier(0.23, 1, 0.32, 1);
export const TIP = 52;
/** How long the phone is felt before a nod can count, in readings. */
const FIRST = 10;

/** Follows the real phone while it is held upright in the hand, and tells every nod. */
export function useNods(on: boolean, angle: SharedValue<number>, tell: (hit: 'down' | 'up') => void) {
  const { sensitivity } = useStore(settings);
  // The page stays alive under a round, so it has to stop listening by itself.
  const focused = useIsFocused();
  const onHit = useEffectEvent(tell);
  useEffect(() => {
    if (!on || !focused) return;
    const first: number[] = [];
    let state: TiltState = LEVEL;
    return watchGravity((g) => {
      // The first half second is how you are holding it now, and counts as level.
      if (first.length < FIRST) {
        first.push(pitch(g));
        if (first.length === FIRST) state = { ...settle(first), neutral: first.reduce((a, b) => a + b, 0) / first.length };
        return;
      }
      const step = stepTilt(state, g, SENSITIVITY[sensitivity]);
      state = step.state;
      angle.set(withTiming(Math.max(-70, Math.min(70, state.angle)), { duration: 60, easing: Easing.linear }));
      if (step.hit) onHit(step.hit);
    });
  }, [on, focused, sensitivity, angle]);
}

/** A drawn phone that tips over with the angle, green for right and black for a pass. */
export function PracticePhone({ angle, said, word }: { angle: SharedValue<number>; said: Verdict | null; word: string }) {
  const styles = useStyles();
  const color = useColor();
  const still = useReducedMotion();
  const tip = useAnimatedStyle(() => ({ transform: [{ perspective: 640 }, { rotateX: `${still ? 0 : -angle.get()}deg` }] }));
  const ground = said === 'right' ? color.go : said === 'pass' ? color.pass : color.sun;
  return (
    <View style={styles.air}>
      <Animated.View style={[styles.phone, tip]}>
        <View style={[styles.glass, { backgroundColor: ground }]}>
          <Big lines={[said === 'right' ? 'Eewa' : said === 'pass' ? 'Aaye' : word]} size={said ? 72 : 48} align="center" tone={said === 'pass' ? color.onPass : color.ink} />
        </View>
      </Animated.View>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  air: { height: 188, alignItems: 'center', justifyContent: 'center' },
  phone: { width: 276, height: 148, borderRadius: 26, padding: 8, backgroundColor: color.ink },
  glass: { flex: 1, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
}));
