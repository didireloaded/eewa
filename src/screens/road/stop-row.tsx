import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated';

import { BESIDE, isLeft, ROW } from './geometry.ts';
import { Big } from '@/components/big.tsx';
import { Copy } from '@/components/copy.tsx';
import { PickButton } from '@/components/pick-button.tsx';
import { Press } from '@/components/press.tsx';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { titleOf, type Stop } from '@/data/stops.ts';
import { CAP_HEIGHT } from '@/theme/anton-metrics.ts';
import { LINE_STEP } from '@/game/fit.ts';
import { useTextScale } from '@/lib/room.ts';
import { useColor, themed } from '@/theme/look.ts';
import { EDGE, TARGET } from '@/theme/tokens.ts';

type Props = {
  stop: Stop;
  index: number;
  /** Where the road passes this stop. */
  x: number;
  y: number;
  width: number;
  textSize: number;
  fresh: number;
  /** Where the combi is. It parks before this stop at index + 1, and after it at index + 2. */
  place: SharedValue<number>;
  /** Close enough to the screen to be worth moving. */
  awake: boolean;
  /** Told when this stop joins the trip, with where the row ends. */
  onPick: (bottom: number) => void;
};

export const wordsLeft = (fresh: number, all: number) => (fresh === 0 ? 'All words seen' : fresh === all ? `${all} words` : `${fresh} ${fresh === 1 ? 'word' : 'words'} left`);

/** The town and the word count, with a little air before the button under them. */
const LINES = 40;
const AIR = 6;

export function StopRow({ stop, index, x, y, width, textSize, fresh, place, awake, onPick }: Props) {
  const styles = useStyles();
  const still = useReducedMotion();
  const textScale = useTextScale();
  const left = isLeft(index);
  const art = stickerSize(stop.art, { area: Math.min(148, width * 0.38) });
  const heading = (CAP_HEIGHT + (stop.title.length - 1) * LINE_STEP) * textSize;
  // Small phones and large text leave no room for a town beside the button. There the button gets a line of its own.
  const narrow = width < 390 || textScale > 1.2;
  const lines = narrow ? LINES * textScale + AIR : 0;
  const top = (ROW - heading - 12 - lines - TARGET) / 2;
  const middle = left ? Math.max(x - BESIDE, art.width / 2 + 8) : Math.min(x + BESIDE, width - art.width / 2 - 8);
  const column = left ? { left: width * 0.53, right: EDGE } : { left: EDGE, right: width * 0.53 };
  // It hops out of the way while the combi goes by.
  const pass = useAnimatedStyle(() => {
    const close = still ? 0 : Math.max(0, 1 - Math.abs(place.get() - index - 1.5) * 3.2);
    const hop = close * close * (3 - 2 * close);
    return { transform: [{ translateY: -9 * hop }, { scale: 1 + 0.045 * hop }] };
  });
  const status = wordsLeft(fresh, stop.words.length);

  return (
    <View style={[styles.row, { top: y - ROW / 2, width }]}>
      <Link href={{ pathname: '/stop/[id]', params: { id: stop.id } }} asChild>
        <Press aria-label={`${titleOf(stop)}, ${stop.town}${stop.turnOff ? ` on the ${stop.turnOff}` : ''}, ${status}`} frame={StyleSheet.absoluteFill} style={styles.fill}>
          <View style={[styles.art, { left: middle - art.width / 2, top: (ROW - art.height) / 2, ...art }]}>
            <Animated.View style={pass}>
              <Sticker name={stop.art} width={art.width} lean={stop.lean} alive={awake} />
            </Animated.View>
          </View>
          <View style={[styles.text, column, { top }]}>
            <Big lines={stop.title} size={textSize} hidden />
            <View style={narrow ? styles.wide : styles.meta}>
              <Copy weight="heavy" numberOfLines={stop.turnOff && !narrow ? 2 : 1}>
                {stop.town}
              </Copy>
              <View style={styles.status}>
                {stop.turnOff ? <TurnOff road={stop.turnOff} /> : null}
                <Copy size="small" numberOfLines={1}>
                  {fresh === 0 ? 'All seen' : status}
                </Copy>
              </View>
            </View>
          </View>
        </Press>
      </Link>
      <View style={[styles.pick, left ? { right: EDGE } : { left: narrow ? EDGE : width * 0.47 - TARGET }, { top: top + heading + 12 + lines }]}>
        <PickButton id={stop.id} name={titleOf(stop)} onPick={() => onPick(y + ROW / 2)} />
      </View>
    </View>
  );
}

/** The number of the road to take, for the stops that are not on the B1 itself. */
const TurnOff = ({ road }: { road: string }) => {
  const styles = useStyles();
  const color = useColor();
  return (
  <View style={styles.road}>
    <Copy size="small" weight="heavy" tone={color.paper} numberOfLines={1}>
      {road}
    </Copy>
  </View>
);
};

const useStyles = themed((color) => StyleSheet.create({
  row: { position: 'absolute', left: 0, height: ROW },
  fill: { flex: 1 },
  art: { position: 'absolute' },
  text: { position: 'absolute', gap: 12 },
  /** Beside the button, and clear of it. */
  meta: { minHeight: TARGET, justifyContent: 'center', paddingRight: TARGET + 4 },
  /** The longest name reaches a little past its column, where the road leaves room. */
  wide: { marginRight: -12 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  road: { paddingHorizontal: 5, borderRadius: 5, backgroundColor: color.ink },
  pick: { position: 'absolute' },
}));
