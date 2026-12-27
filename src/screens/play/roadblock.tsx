import { StyleSheet, View } from 'react-native';

import { Beside, type StageSize } from './stage.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Rings } from '@/components/rings.tsx';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { sizeFor } from '@/game/fit.ts';
import { space } from '@/theme/tokens.ts';

const TITLE = ['Roadblock'];

type Props = { stage: StageSize; left: number; onResume: () => void; onEnd: () => void; onLeave: () => void };

export function Roadblock({ stage, left, onResume, onEnd, onLeave }: Props) {
  const { width, height, wide, low, insets } = stage;
  const side = Math.max(insets.left, insets.right, space.xxl);
  const art = stickerSize('stop', { height: wide ? Math.min(height * 0.76, 400) : Math.min(height * 0.36, 320) });
  const column = wide ? width - side * 2 - art.width * 1.6 : width - side * 2;

  return (
    <View role="dialog" aria-label="Paused" style={[styles.fill, wide ? styles.wide : styles.tall, { paddingHorizontal: side, paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.md }]}>
      <View style={[styles.art, { width: art.width * (wide ? 1.4 : 1), height: art.height }]}>
        <Rings size={art.height * 1.2} />
        <Sticker name="stop" alive height={art.height} lean={-4} />
      </View>
      <Beside stage={stage}>
        <Big lines={TITLE} size={sizeFor(TITLE, column, 112)} level={1} align={wide ? 'left' : 'center'} />
        <Copy size={low ? 'body' : 'lead'} center={!wide}>
          The clock is stopped with {left} {left === 1 ? 'second' : 'seconds'} left. The robot counts you in again.
        </Copy>
        <View style={[styles.actions, !wide && styles.stack]}>
          <Pill label="Drive on" icon="play" onPress={onResume} />
          <Pill label="End and score" tone="paper" onPress={onEnd} />
          <TextButton label="Leave, no score" onPress={onLeave} />
        </View>
      </Beside>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wide: { flexDirection: 'row', gap: space.xxl },
  tall: { gap: space.huge },
  art: { alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  stack: { flexDirection: 'column' },
});
