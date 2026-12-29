import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue, withTiming } from 'react-native-reanimated';

import { EASE, PracticePhone, TIP, useNods } from './practice-phone.tsx';
import { Pill, TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Status } from '@/components/status.tsx';
import type { Verdict } from '@/game/round.ts';
import { buzz } from '@/lib/buzz.ts';
import { askForMotion, type MotionAccess } from '@/lib/gravity';
import { playSound } from '@/lib/sound.ts';
import { settings } from '@/state/settings.ts';
import { useStore } from '@/state/store.ts';
import { useColor, themed } from '@/theme/look.ts';
import { motion, radius, space } from '@/theme/tokens.ts';

/** A phone you can nod with: by button anywhere, or by moving the real one. */
export function TiltPractice() {
  const styles = useStyles();
  const color = useColor();
  const { swapTilt } = useStore(settings);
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

  useNods(live === 'ready', angle, (hit) => say(hit, false));

  const [nod, look] = swapTilt ? ['pass', 'right'] : ['right', 'pass'];

  return (
    <View style={styles.card}>
      <PracticePhone angle={angle} said={said} word="Toktokkie" />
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
        <Status weight="strong" center>
          Hold the phone upright and tip it. The picture follows you.
        </Status>
      ) : live === 'missing' || live === 'denied' ? (
        <Status center tone={color.inkSoft}>
          {live === 'missing' ? 'This device cannot feel movement, so rounds are played by tapping.' : 'Motion is switched off for this browser, so rounds are played by tapping.'}
        </Status>
      ) : (
        <TextButton label="Practise with this phone" onPress={() => void askForMotion().then(setLive)} />
      )}
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  card: { backgroundColor: color.paper, borderRadius: radius.card, padding: space.lg, gap: space.lg },
  pair: { flexDirection: 'row', gap: space.md },
  half: { flex: 1, gap: space.sm },
}));
