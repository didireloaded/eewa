import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import type { StageSize } from './stage.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, RoundButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Press } from '@/components/press.tsx';
import { Rings } from '@/components/rings.tsx';
import { SpeedSign } from '@/components/speed-sign.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { fitWord } from '@/game/fit.ts';
import type { Verdict } from '@/game/round.ts';
import { space } from '@/theme/tokens.ts';

export const LAST_SECONDS = 10;

type Props = {
  stage: StageSize;
  word: string;
  left: number;
  right: number;
  tapping: boolean;
  onAnswer: (verdict: Verdict) => void;
  onPause: () => void;
};

export function WordView({ stage, word, left, right, tapping, onAnswer, onPause }: Props) {
  const { width, height, wide, insets } = stage;
  const still = useReducedMotion();
  const closing = left <= LAST_SECONDS;
  const tap = useSharedValue(0);

  // Tok taps the ground once for each of the last seconds.
  useEffect(() => {
    if (closing && !still) tap.set(withSequence(withTiming(1, { duration: 70 }), withTiming(0, { duration: 180 })));
  }, [left, closing, still, tap]);
  const thump = useAnimatedStyle(() => ({ transform: [{ scale: 1 + tap.get() * 0.12 }] }));
  const stamp = useAnimatedStyle(() => ({ transform: [{ translateY: tap.get() * 12 }] }));

  const side = Math.max(insets.left, insets.right, space.xxl);
  const sign = Math.min(76, height * 0.17);
  const top = insets.top + space.md + sign + space.lg;
  const bottom = insets.bottom + (tapping ? 56 + space.xl * 2 : space.giant + space.sm);
  const { lines, size } = fitWord(word, width - side * 2, height - top - bottom, 360, wide ? 3 : 4);

  return (
    <View style={styles.fill}>
      <Rings size={Math.max(width, height) * 0.92} />
      <View style={[styles.word, { top, bottom, left: side, right: side }]}>
        <Big lines={lines} size={size} align="center" label={word} />
      </View>
      <View style={[styles.top, { top: insets.top + space.md }]}>
        <Press role="button" aria-label={`Pause. ${left} seconds left`} hitSlop={12} onPress={onPause}>
          <Animated.View style={thump}>
            <SpeedSign value={left} size={sign} />
          </Animated.View>
        </Press>
      </View>
      <View style={[styles.stop, { left: side, top: insets.top + space.md }]}>
        <RoundButton icon="close" label="Stop this round" onPress={onPause} />
      </View>
      {closing ? (
        <Animated.View aria-hidden pointerEvents="none" style={[styles.tok, { right: tapping ? 4 : side - 8, bottom: -height * 0.12 }, stamp]}>
          <Sticker name="tok-wave" height={height * (wide ? (tapping ? 0.36 : 0.42) : 0.2)} lean={-8} />
        </Animated.View>
      ) : null}
      {tapping ? (
        <View style={[styles.answers, { left: side, right: side, bottom: insets.bottom + space.xl }]}>
          <View style={styles.answer}>
            <Pill label="Aaye, pass" onPress={() => onAnswer('pass')} />
          </View>
          <View style={styles.answer}>
            <Pill label="Eewa, right" tone="paper" onPress={() => onAnswer('right')} />
          </View>
        </View>
      ) : (
        <Copy size="lead" weight="heavy" center style={[styles.count, { bottom: insets.bottom + space.md }]}>
          {right} right
        </Copy>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
  stop: { position: 'absolute' },
  word: { position: 'absolute', justifyContent: 'center' },
  top: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  tok: { position: 'absolute' },
  answers: { position: 'absolute', flexDirection: 'row', gap: space.md, maxWidth: 600, marginHorizontal: 'auto' },
  answer: { flex: 1 },
  count: { position: 'absolute', left: 0, right: 0 },
});
