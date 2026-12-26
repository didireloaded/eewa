import { useIsFocused } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { Big } from '@/components/big.tsx';
import { Pill, TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { LEVEL, pitch, SENSITIVITY, settle, stepTilt, type TiltState } from '@/game/tilt.ts';
import type { Verdict } from '@/game/round.ts';
import { buzz } from '@/lib/buzz.ts';
import { askForMotion, watchGravity, type MotionAccess } from '@/lib/gravity';
import { playSound } from '@/lib/sound.ts';
import { settings } from '@/state/settings.ts';
import { useStore } from '@/state/store.ts';
import { color, motion, radius, space } from '@/theme/tokens.ts';

const EASE = Easing.bezier(0.23, 1, 0.32, 1);
const TIP = 52;

/** A phone you can nod with: by button anywhere, or by moving the real one. */
export function TiltPractice() {
  const { sensitivity, swapTilt } = useStore(settings);
  const still = useReducedMotion();
  const [said, setSaid] = useState<Verdict | null>(null);
  const [live, setLive] = useState<MotionAccess | 'off'>('off');
  const angle = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const say = (hit: 'down' | 'up', back: boolean) => {
    const verdict: Verdict = (hit === 'down') !== swapTilt ? 'right' : 'pass';
    setSaid(verdict);
    playSound(verdict);
    buzz[verdict]();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSaid(null);
      if (back) angle.set(withTiming(0, { duration: motion.slow, easing: EASE }));
    }, 1000);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (hit: 'down' | 'up') => {
    angle.set(withTiming(hit === 'down' ? TIP : -TIP, { duration: motion.base, easing: EASE }));
    say(hit, true);
  };

  // The page stays alive under a round, so it has to stop listening by itself.
  const focused = useIsFocused();
  const onHit = useEffectEvent((hit: 'down' | 'up') => say(hit, false));
  useEffect(() => {
    if (live !== 'ready' || !focused) return;
    const first: number[] = [];
    let state: TiltState = LEVEL;
    return watchGravity((g) => {
      // The first half second is how you are holding it now, and counts as level.
      if (first.length < 10) {
        first.push(pitch(g));
        if (first.length === 10) state = { ...settle(first), neutral: first.reduce((a, b) => a + b, 0) / first.length };
        return;
      }
      const step = stepTilt(state, g, SENSITIVITY[sensitivity]);
      state = step.state;
      angle.set(withTiming(Math.max(-70, Math.min(70, state.angle)), { duration: 60, easing: Easing.linear }));
      if (step.hit) onHit(step.hit);
    });
  }, [live, focused, sensitivity, angle]);

  const tip = useAnimatedStyle(() => ({ transform: [{ perspective: 640 }, { rotateX: `${still ? 0 : -angle.get()}deg` }] }));
  const ground = said === 'right' ? color.go : said === 'pass' ? color.ink : color.sun;
  const word = said === 'right' ? 'Eewa' : said === 'pass' ? 'Aaye' : 'Toktokkie';
  const [nod, look] = swapTilt ? ['pass', 'right'] : ['right', 'pass'];

  return (
    <View style={styles.card}>
      <View style={styles.air}>
        <Animated.View style={[styles.phone, tip]}>
          <View style={[styles.glass, { backgroundColor: ground }]}>
            <Big lines={[word]} size={said ? 72 : 48} align="center" tone={said === 'pass' ? color.paper : color.ink} />
          </View>
        </Animated.View>
      </View>
      <View style={styles.pair}>
        <View style={styles.half}>
          <Pill label="Nod" onPress={() => show('down')} />
          <Copy center>{nod === 'right' ? 'You got it. The screen goes green.' : 'Pass. The screen goes black.'}</Copy>
        </View>
        <View style={styles.half}>
          <Pill label="Look up" onPress={() => show('up')} />
          <Copy center>{look === 'pass' ? 'Pass. The screen goes black.' : 'You got it. The screen goes green.'}</Copy>
        </View>
      </View>
      {live === 'ready' ? (
        <Copy role="status" weight="strong" center>
          Hold the phone upright and tip it. The picture follows you.
        </Copy>
      ) : live === 'missing' || live === 'denied' ? (
        <Copy role="status" center tone={color.inkSoft}>
          {live === 'missing' ? 'This device cannot feel movement, so rounds are played by tapping.' : 'Motion is switched off for this browser, so rounds are played by tapping.'}
        </Copy>
      ) : (
        <TextButton label="Practise with this phone" onPress={() => void askForMotion().then(setLive)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.paper, borderRadius: radius.card, padding: space.lg, gap: space.lg },
  air: { height: 188, alignItems: 'center', justifyContent: 'center' },
  phone: { width: 276, height: 148, borderRadius: 26, padding: 8, backgroundColor: color.ink },
  glass: { flex: 1, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  pair: { flexDirection: 'row', gap: space.md },
  half: { flex: 1, gap: space.sm },
});
