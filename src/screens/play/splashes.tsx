import { StyleSheet, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import type { StageSize } from './stage.tsx';
import { Big } from '@/components/big.tsx';
import { Rings } from '@/components/rings.tsx';
import { useSpoken } from '@/components/status.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { fitWord } from '@/game/fit.ts';
import { CAP_HEIGHT } from '@/theme/anton-metrics.ts';
import type { ArtName } from '@/theme/art.ts';
import { useColor } from '@/theme/look.ts';
import { motion, space } from '@/theme/tokens.ts';

type Props = { stage: StageSize; word: string; label: string; art: ArtName; dark?: boolean };

// Keyframes and not an `entering` animation: in a browser that one pins the size
// it measures, which is the wrong way round on a stage that has been turned.
const POP = {
  animationName: { from: { transform: [{ scale: 0.92 }] }, to: { transform: [{ scale: 1 }] } },
  animationDuration: motion.quick,
  animationTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
};

/** One word that fills the screen, with whoever is saying it: Eewa, Aaye, Time up. */
export function Splash({ stage, word, label, art, dark }: Props) {
  const color = useColor();
  useSpoken(label);
  const still = useReducedMotion();
  const { width, height, wide, insets } = stage;
  const side = Math.max(insets.left, insets.right, space.xxl);
  // One big word can have somebody standing in front of it. In front of a line, or
  // of a small word, they would hide a whole letter, so then they stand below it.
  const line = wide && word.includes(' ');
  const { lines, size } = fitWord(word, width - side * 2, height * (wide && !line ? 0.7 : 0.5), 460, wide ? 1 : 2);
  const above = line || (wide && size * CAP_HEIGHT < height * 0.5);
  const tall = Math.min(height * (above ? 0.56 : wide ? 0.72 : 0.42), width * 0.9);

  return (
    <View role="alert" aria-label={label} style={styles.fill}>
      {dark ? null : <Rings size={Math.min(width, height) * 1.3} />}
      <Animated.View style={[styles.fill, !still && POP]}>
        {/* The word sits high enough for the feet to end up just past the edge. */}
        <View style={{ marginBottom: above ? height * 0.42 : wide ? height * 0.1 : tall * 0.6 }}>
          <Big lines={lines} size={size} align="center" tone={dark ? color.onPass : color.ink} hidden />
        </View>
        <View style={[styles.stand, { bottom: wide ? -tall * 0.05 : height * 0.5 - tall * 1.02 }]}>
          <Sticker name={art} alive height={tall} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  stand: { position: 'absolute' },
});
