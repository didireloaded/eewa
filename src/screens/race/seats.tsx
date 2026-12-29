import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LAST_SECONDS } from '../play/word-view.tsx';
import { Big } from '@/components/big.tsx';
import { RoundButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Icon } from '@/components/icon.tsx';
import { Press } from '@/components/press.tsx';
import { SpeedSign } from '@/components/speed-sign.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { fitWord } from '@/game/fit.ts';
import { racerUp } from '@/game/race.ts';
import { outCount, type Seat, type Turn } from '@/game/seats.ts';
import { race } from '@/state/race.ts';
import { useStore } from '@/state/store.ts';
import { themed, useColor } from '@/theme/look.ts';
import { PAGE, radius, space, type } from '@/theme/tokens.ts';

const WHEEL = 12;
const BODY = 8;
/** Width of an average letter of Figtree, in em. */
const LETTER = 0.49;

type Props = { turn: Turn; left: number; onTap: (nth: number) => void; onPause: () => void };

/** The combi from above with its roof off: the driver in front, and six passengers who are words. */
export function Seats({ turn, left, onTap, onPause }: Props) {
  const styles = useStyles();
  const color = useColor();
  const now = useStore(race);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sideways = width > height && height < 560;
  const across = sideways ? 2 : 1;
  const rows = Math.ceil(turn.seats.length / across);

  const body = Math.min(width - insets.left - insets.right - (WHEEL + space.xs) * 2, sideways ? 760 : PAGE - 40);
  const tall = Math.min(height - insets.top - insets.bottom - space.sm * 2, 900);
  const small = tall < 640;
  const cab = sideways ? 72 : small ? 68 : 88;
  const foot = small && !sideways ? 28 : 40;
  const seatWidth = (body - BODY * 2 - space.sm * (across + 1)) / across;
  const seatHeight = Math.min(120, (tall - BODY * 2 - cab - foot - space.sm * (rows - 1)) / rows);
  const team = now && racerUp(now);
  const closing = left <= LAST_SECONDS;

  return (
    <View role="main" style={[styles.fill, { backgroundColor: turn.silent ? color.halt : closing ? color.sun : color.sky, paddingTop: insets.top }]}>
      <View style={{ width: body }}>
        {[0.16, 0.78].map((at) => (
          <View key={at} aria-hidden style={[styles.axle, { top: `${at * 100}%` }]}>
            <View style={styles.wheel} />
            <View style={styles.wheel} />
          </View>
        ))}
        <View style={styles.body}>
          <View style={[styles.cab, { height: cab }]}>
            <RoundButton icon="close" label="Stop this turn" onPress={onPause} />
            <Press role="button" aria-label={`Pause. ${left} seconds left`} onPress={onPause}>
              <SpeedSign value={left} size={cab - space.lg} />
            </Press>
            <View style={styles.driver}>{team ? <Sticker name={team.id} alive area={50} label={`${team.name} drives`} /> : null}</View>
          </View>
          <View style={styles.seats}>
            {turn.seats.map((seat, i) => (
              <Passenger key={seat.word.id} seat={seat} width={seatWidth} height={seatHeight} away={width} onPress={() => onTap(i)} />
            ))}
          </View>
          <View style={[styles.foot, { height: foot }]}>
            <Copy weight="heavy" center allowFontScaling={false}>
              {turn.silent ? 'Roadblock. Act, do not say a word' : `${outCount(turn)} out. Any order, tap when they have it`}
            </Copy>
          </View>
        </View>
      </View>
    </View>
  );
}

type PassengerProps = { seat: Seat; width: number; height: number; away: number; onPress: () => void };

function Passenger({ seat, width, height, away, onPress }: PassengerProps) {
  const styles = useStyles();
  const color = useColor();
  const still = useReducedMotion();
  const { text, meaning } = seat.word;
  const room = width - space.md * 2;
  // A meaning goes on one line, or on two when it would be too small to read.
  const wanted = meaning ? room / (meaning.length * LETTER) : 0;
  const note = Math.min(type.body, Math.max(type.small, Math.floor(wanted)));
  const noteLines = meaning ? (wanted >= type.small ? 1 : 2) : 0;
  const line = Math.ceil(note * 1.25);
  const [air, gap] = height < 80 ? [space.xs, 3] : [space.sm, 6];
  const { lines, size } = fitWord(text, room, height - air * 2 - (noteLines ? noteLines * line + gap : 0), 46, 2);
  return (
    <Press
      role="button"
      aria-label={seat.out ? `Put ${text} back in` : [`Let ${text} out`, meaning].filter(Boolean).join('. ')}
      onPress={onPress}
      frame={[styles.ring, { width, height }]}
      style={{ width, height }}
    >
      <View style={styles.empty}>
        <Icon name="check" size={20} tone={color.inkSoft} />
        <Copy weight="strong" tone={color.inkSoft} numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.gone}>
          {text}
        </Copy>
      </View>
      <Animated.View style={[styles.card, { gap }, still ? null : HOP, seat.out && (still ? styles.hidden : { opacity: 0, transform: [{ translateX: away }, { translateY: -30 }, { rotate: '14deg' }] })]}>
        <Big lines={lines} size={size} align="center" hidden />
        {meaning ? (
          <Copy center allowFontScaling={false} tone={color.inkSoft} numberOfLines={2} style={{ fontSize: note, lineHeight: line }}>
            {meaning}
          </Copy>
        ) : null}
      </Animated.View>
    </Press>
  );
}

const HOP = {
  transitionProperty: ['transform', 'opacity'] as ('transform' | 'opacity')[],
  transitionDuration: 320,
  transitionTimingFunction: cubicBezier(0.5, 0, 0.75, 0.4),
};

const useStyles = themed((color) => StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  axle: { position: 'absolute', left: -WHEEL, right: -WHEEL, height: '9%', flexDirection: 'row', justifyContent: 'space-between' },
  wheel: { width: WHEEL * 2, borderRadius: 7, backgroundColor: color.tar },
  body: { padding: BODY, borderRadius: 40, backgroundColor: color.paper, boxShadow: color.shadow },
  cab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.md },
  driver: { width: 56, alignItems: 'center' },
  seats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
  ring: { borderRadius: radius.field },
  empty: { ...StyleSheet.absoluteFill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingHorizontal: space.md, borderRadius: radius.field, borderWidth: 2, borderStyle: 'dashed', borderColor: color.mute },
  gone: { flexShrink: 1, textDecorationLine: 'line-through' },
  card: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.field, backgroundColor: color.mist },
  hidden: { opacity: 0 },
  foot: { alignItems: 'center', justifyContent: 'center' },
}));
