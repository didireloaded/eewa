import { useEffect, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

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
import { missedCount, outCount, type Mark, type Seat, type Turn } from '@/game/seats.ts';
import { race } from '@/state/race.ts';
import { useStore } from '@/state/store.ts';
import { themed, useColor } from '@/theme/look.ts';
import { PAGE, radius, space, type } from '@/theme/tokens.ts';

const WHEEL = 12;
const BODY = 8;
/** Width of an average letter of Figtree, in em. */
const LETTER = 0.49;
/** A card counts as swiped after this far, or after a third of it with a flick. */
const FAR = 72;
const FLICK = 500;

type Props = { turn: Turn; left: number; onAnswer: (nth: number, as: Mark) => void; onPause: () => void };

/** The combi from above with its roof off: the driver in front, and six passengers who are words. */
export function Seats({ turn, left, onAnswer, onPause }: Props) {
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
  const count = small && !sideways ? 32 : 40;
  const foot = count + space.sm + (turn.silent ? 24 : 0);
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
              <Passenger key={seat.word.id} seat={seat} width={seatWidth} height={seatHeight} away={width} onAnswer={(as) => onAnswer(i, as)} />
            ))}
          </View>
          <View style={[styles.foot, { height: foot }]}>
            {turn.silent ? (
              <Copy weight="heavy" center allowFontScaling={false}>
                Roadblock. Act, do not say a word
              </Copy>
            ) : null}
            <View style={styles.counts}>
              <Count icon="back" text={`Right ${outCount(turn)}`} paint={color.go} height={count} />
              <Count icon="next" text={`Wrong ${missedCount(turn)}`} paint={color.halt} height={count} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

type CountProps = { icon: 'back' | 'next'; text: string; paint: string; height: number };

/** How many so far, on the side the card is swiped to. */
function Count({ icon, text, paint, height }: CountProps) {
  const styles = useStyles();
  return (
    <View style={[styles.count, { height, backgroundColor: paint }]}>
      {icon === 'back' ? <Icon name="back" size={18} /> : null}
      <Copy size="lead" weight="heavy" allowFontScaling={false}>
        {text}
      </Copy>
      {icon === 'next' ? <Icon name="next" size={18} /> : null}
    </View>
  );
}

type PassengerProps = { seat: Seat; width: number; height: number; away: number; onAnswer: (as: Mark) => void };

/** Swiped left when the team has the word, right when they do not. A tap is right too, and a tap on an answer takes it back. */
function Passenger({ seat, width, height, away, onAnswer }: PassengerProps) {
  const styles = useStyles();
  const color = useColor();
  const still = useReducedMotion();
  const { text, meaning } = seat.word;
  const { mark } = seat;
  const goal = mark === 'out' ? -away : mark === 'missed' ? away : 0;
  const x = useSharedValue(goal);
  // Lifting the finger after a swipe is not a tap as well.
  const swiping = useRef(false);

  useEffect(() => {
    x.set(still ? goal : withTiming(goal, { duration: 260, easing: Easing.bezier(0.23, 1, 0.32, 1) }));
  }, [goal, still, x]);

  const swiped = () => {
    swiping.current = true;
  };
  const pan = usePanGesture({
    enabled: mark === 'in',
    activeOffsetX: [-12, 12],
    failOffsetY: [-28, 28],
    onActivate: () => {
      'worklet';
      scheduleOnRN(swiped);
    },
    onUpdate: (e) => {
      'worklet';
      x.set(e.translationX);
    },
    onDeactivate: (e) => {
      'worklet';
      const far = Math.abs(e.translationX);
      const flicked = far > FAR / 3 && Math.abs(e.velocityX) > FLICK && e.velocityX * e.translationX > 0;
      if (!e.canceled && (far > FAR || flicked)) scheduleOnRN(onAnswer, e.translationX < 0 ? 'out' : 'missed');
      else x.set(withSpring(0, { duration: 300, dampingRatio: 1 }));
    },
  });
  const card = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { rotate: `${Math.max(-5, Math.min(5, x.get() / 40))}deg` }] }));
  const green = useAnimatedStyle(() => ({ opacity: x.get() < 0 ? 1 : 0 }));
  const red = useAnimatedStyle(() => ({ opacity: x.get() > 0 ? 1 : 0 }));
  const press = () => {
    if (!swiping.current) onAnswer(mark === 'in' ? 'out' : 'in');
  };
  const room = width - space.md * 2;
  // A meaning goes on one line, or on two when it would be too small to read.
  const wanted = meaning ? room / (meaning.length * LETTER) : 0;
  const note = Math.min(type.body, Math.max(type.small, Math.floor(wanted)));
  const noteLines = meaning ? (wanted >= type.small ? 1 : 2) : 0;
  const line = Math.ceil(note * 1.25);
  const [air, gap] = height < 80 ? [space.xs, 3] : [space.sm, 6];
  const { lines, size } = fitWord(text, room, height - air * 2 - (noteLines ? noteLines * line + gap : 0), 46, 2);
  return (
    <GestureDetector gesture={pan}>
      <View collapsable={false} style={{ width, height }}>
        <Press
          role="button"
          aria-label={mark === 'in' ? [`Let ${text} out`, meaning].filter(Boolean).join('. ') : `Put ${text} back in. ${mark === 'out' ? 'Right' : 'Wrong'}`}
          accessibilityActions={mark === 'in' ? [{ name: 'missed', label: 'Wrong' }] : []}
          onAccessibilityAction={() => onAnswer('missed')}
          onKeyDown={(e) => {
            const { key } = e.nativeEvent;
            if (mark !== 'in' || (key !== 'ArrowLeft' && key !== 'ArrowRight')) return;
            e.preventDefault();
            onAnswer(key === 'ArrowLeft' ? 'out' : 'missed');
          }}
          onPressIn={() => {
            swiping.current = false;
          }}
          onPress={press}
          frame={[styles.ring, { width, height }]}
          style={{ width, height }}
        >
          <Animated.View style={[styles.under, styles.right, green]}>
            <Icon name="check" size={26} />
          </Animated.View>
          <Animated.View style={[styles.under, styles.wrong, red]}>
            <Icon name="close" size={26} />
          </Animated.View>
          {mark === 'in' ? null : (
            <View style={styles.name}>
              <Copy size="lead" weight="heavy" center numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {text}
              </Copy>
            </View>
          )}
          <Animated.View style={[styles.card, { gap }, card]}>
            <Big lines={lines} size={size} align="center" hidden />
            {meaning ? (
              <Copy center allowFontScaling={false} tone={color.inkSoft} numberOfLines={2} style={{ fontSize: note, lineHeight: line }}>
                {meaning}
              </Copy>
            ) : null}
          </Animated.View>
        </Press>
      </View>
    </GestureDetector>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  axle: { position: 'absolute', left: -WHEEL, right: -WHEEL, height: '9%', flexDirection: 'row', justifyContent: 'space-between' },
  wheel: { width: WHEEL * 2, borderRadius: 7, backgroundColor: color.tar },
  body: { padding: BODY, borderRadius: 40, backgroundColor: color.paper, boxShadow: color.shadow },
  cab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.md },
  driver: { width: 56, alignItems: 'center' },
  seats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
  ring: { borderRadius: radius.field },
  under: { ...StyleSheet.absoluteFill, justifyContent: 'center', paddingHorizontal: space.lg, borderRadius: radius.field },
  right: { alignItems: 'flex-end', backgroundColor: color.go },
  wrong: { alignItems: 'flex-start', backgroundColor: color.halt },
  name: { ...StyleSheet.absoluteFill, justifyContent: 'center', paddingHorizontal: 52 },
  card: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.field, backgroundColor: color.mist },
  foot: { justifyContent: 'flex-end', gap: 2 },
  counts: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.sm },
  count: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs, borderRadius: radius.field },
}));
