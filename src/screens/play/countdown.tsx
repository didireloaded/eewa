import { useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { StageSize } from './stage.tsx';
import { RoundButton } from '@/components/buttons.tsx';
import { Rings } from '@/components/rings.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { pitch, settle, type TiltState } from '@/game/tilt.ts';
import { buzz } from '@/lib/buzz.ts';
import { space } from '@/theme/tokens.ts';
import { watchGravity } from '@/lib/gravity';
import { playSound } from '@/lib/sound.ts';

const LIGHTS = ['robot-red', 'robot-amber', 'robot-green'] as const;
const BEAT_MS = 800;

type Props = { stage: StageSize; tilting: boolean; onGo: (rest: TiltState) => void; onStop: () => void };

/** Red, amber, green. Meanwhile it learns how this forehead slopes. */
export function Countdown({ stage, tilting, onGo, onStop }: Props) {
  const [light, setLight] = useState(0);
  const go = useEffectEvent(onGo);

  useEffect(() => {
    const angles: number[] = [];
    const stop = tilting ? watchGravity((g) => angles.push(pitch(g))) : undefined;
    const timers = LIGHTS.map((_, i) =>
      setTimeout(() => {
        setLight(i);
        playSound(i === LIGHTS.length - 1 ? 'go' : 'wait');
        buzz.second();
      }, i * BEAT_MS),
    );
    timers.push(setTimeout(() => go(settle(angles.slice(-20))), LIGHTS.length * BEAT_MS - 200));
    return () => {
      stop?.();
      timers.forEach(clearTimeout);
    };
  }, [tilting]);

  const size = Math.min(stage.height * 0.78, 460);
  return (
    <View style={styles.fill}>
      <View role="timer" aria-live="polite" aria-label={`Starting, ${['red', 'amber', 'green'][light]} light`} style={styles.fill}>
        <Rings size={size * 1.2} />
        {/* All three stay mounted, so a light never blinks while its picture loads. */}
        {LIGHTS.map((name, i) => (
          <Sticker key={name} name={name} height={size} style={[styles.light, i !== light && styles.off]} />
        ))}
      </View>
      <View style={[styles.stop, { left: Math.max(stage.insets.left, stage.insets.right, space.xxl), top: stage.insets.top + space.md }]}>
        <RoundButton icon="close" label="Stop this round" onPress={onStop} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stop: { position: 'absolute' },
  fill: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  light: { position: 'absolute' },
  off: { opacity: 0 },
});
