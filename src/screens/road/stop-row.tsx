import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { isLeft, ROW } from './geometry.ts';
import { Big } from '@/components/big.tsx';
import { Copy } from '@/components/copy.tsx';
import { PickButton } from '@/components/pick-button.tsx';
import { Press } from '@/components/press.tsx';
import { Rings } from '@/components/rings.tsx';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { titleOf, type Stop } from '@/data/stops.ts';
import { CAP_HEIGHT } from '@/theme/anton-metrics.ts';
import { LINE_STEP } from '@/game/fit.ts';
import { EDGE, TARGET } from '@/theme/tokens.ts';

type Props = {
  stop: Stop;
  index: number;
  /** Middle of the stop on the page. */
  x: number;
  y: number;
  width: number;
  textSize: number;
  fresh: number;
  /** Where the combi is. This stop is place index + 1. */
  place: SharedValue<number>;
  here: boolean;
  /** Close enough to the screen to be worth moving. */
  awake: boolean;
  /** Told when this stop joins the trip, with where the row ends. */
  onPick: (bottom: number) => void;
};

export const wordsLeft = (fresh: number, all: number) => (fresh === 0 ? 'All words seen' : fresh === all ? `${all} words` : `${fresh} words left`);

export function StopRow({ stop, index, x, y, width, textSize, fresh, place, here, awake, onPick }: Props) {
  const left = isLeft(index);
  const art = stickerSize(stop.art, { area: Math.min(148, width * 0.38) });
  const heading = (CAP_HEIGHT + (stop.title.length - 1) * LINE_STEP) * textSize;
  const top = (ROW - heading - 12 - TARGET) / 2;
  const column = left ? { left: width * 0.53, right: EDGE } : { left: EDGE, right: width * 0.53 };
  const light = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - Math.abs(place.get() - index - 1) * 2) }));
  const status = wordsLeft(fresh, stop.words.length);

  return (
    <View style={[styles.row, { top: y - ROW / 2, width }]}>
      <Link href={{ pathname: '/stop/[id]', params: { id: stop.id } }} asChild>
        <Press aria-label={`${titleOf(stop)}, ${stop.town}, ${status}`} frame={StyleSheet.absoluteFill} style={styles.fill}>
          <View style={[styles.art, { left: x - art.width / 2, top: (ROW - art.height) / 2, ...art }]}>
            {here ? (
              <Animated.View style={[StyleSheet.absoluteFill, light]}>
                <Rings size={216} />
              </Animated.View>
            ) : null}
            <Sticker name={stop.art} width={art.width} lean={stop.lean} alive={awake} />
          </View>
          <View style={[styles.text, column, { top }]}>
            <Big lines={stop.title} size={textSize} hidden />
            <View style={styles.meta}>
              <Copy weight="heavy" numberOfLines={1}>
                {stop.town}
              </Copy>
              <Copy size="small" numberOfLines={1}>
                {status}
              </Copy>
            </View>
          </View>
        </Press>
      </Link>
      <View style={[styles.pick, left ? { right: EDGE } : { left: width * 0.47 - TARGET }, { top: top + heading + 12 }]}>
        <PickButton id={stop.id} name={titleOf(stop)} onPick={() => onPick(y + ROW / 2)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', left: 0, height: ROW },
  fill: { flex: 1 },
  art: { position: 'absolute' },
  text: { position: 'absolute', gap: 12 },
  meta: { height: TARGET, justifyContent: 'center', paddingRight: TARGET + 4 },
  pick: { position: 'absolute' },
});
