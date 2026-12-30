import { useEffect, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { cubicBezier, Easing, interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { LAST_SECONDS } from '../play/word-view.tsx';
import { Big } from '@/components/big.tsx';
import { RoundButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Fade } from '@/components/fade.tsx';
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
// A sticker is printed. It looks the same at night, like the animals do.
import { day, PAGE, radius, space, type } from '@/theme/tokens.ts';

/** Colours of the stickers. Never the red or the green of an answer. */
const PRINTS = [day.sun, day.iris, day.leaf] as const;
/** How each one lies on the pile: tilted in degrees, and pushed aside as a share of the free room. */
const LIES = [[-3, -0.7], [2.5, 0.8], [-2, -0.4], [3, 1], [-2.5, -1], [1.5, 0.3]] as const;
const EDGING = 4;
const INSIDE = 14;
/** Width of an average letter of Figtree, in em. */
const LETTER = 0.49;
/** A sticker counts as swiped after this far, or after a third of it with a flick. */
const FAR = 72;
const FLICK = 500;

type Props = { turn: Turn; left: number; onAnswer: (nth: number, as: Mark) => void; onPause: () => void };

/** The combi on the road with six words piled on its roof. */
export function Seats({ turn, left, onAnswer, onPause }: Props) {
  const styles = useStyles();
  const color = useColor();
  const now = useStore(race);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sideways = width > height && height < 560;
  const across = sideways ? 2 : 1;
  const rows = Math.ceil(turn.seats.length / across);

  const room = Math.min(width - insets.left - insets.right, sideways ? 800 : PAGE);
  const tall = height - insets.top - insets.bottom;
  const small = tall < 640;
  const sign = sideways ? 56 : small ? 58 : 76;
  const van = sideways ? 74 : small ? 88 : Math.min(150, tall * 0.18);
  const road = insets.bottom + van * 0.56;
  const top = insets.top + space.sm + sign + space.sm + (turn.silent ? 32 : 0);
  // The lowest sticker lies on the luggage of the combi.
  const bottom = insets.bottom + van * 1.06;
  const slot = Math.min(116, (height - top - bottom) / rows);
  const team = now && racerUp(now);
  const closing = left <= LAST_SECONDS;

  return (
    <View role="main" style={styles.fill}>
      <Fade hue={turn.silent ? 'coral' : closing ? 'sun' : 'sky'} />
      <View aria-hidden style={[styles.road, { height: road }]} />
      <View style={[styles.van, { bottom: insets.bottom + van * 0.12 }]}>
        <Sticker name="combi" alive height={van} />
      </View>
      <View style={[styles.counts, { width: room, height: road, paddingBottom: insets.bottom }]}>
        <Count icon="back" text={`Right ${outCount(turn)}`} />
        <Count icon="next" text={`Wrong ${missedCount(turn)}`} />
      </View>

      <View style={[styles.bar, { top: insets.top + space.sm, height: sign, width: room }]}>
        <RoundButton icon="close" label="Stop this turn" onPress={onPause} />
        <Press role="button" aria-label={`Pause. ${left} seconds left`} onPress={onPause}>
          <SpeedSign value={left} size={sign} />
        </Press>
        <View style={styles.driver}>{team ? <Sticker name={team.id} alive area={48} label={`${team.name} drives`} /> : null}</View>
      </View>
      {turn.silent ? (
        <Copy size="lead" weight="heavy" center allowFontScaling={false} style={[styles.silent, { top: top - 32 }]}>
          Roadblock. Act, do not say a word
        </Copy>
      ) : null}

      <View style={[styles.pile, { bottom, width: room }]}>
        {turn.seats.map((seat, i) => (
          <WordSticker key={seat.word.id} seat={seat} nth={i} width={room / across} height={slot} away={width} tone={color.ink} onAnswer={(as) => onAnswer(i, as)} />
        ))}
      </View>
    </View>
  );
}

/** How many so far, on the side the sticker is swiped to. */
function Count({ icon, text }: { icon: 'back' | 'next'; text: string }) {
  const color = useColor();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {icon === 'back' ? <Icon name="back" size={20} tone={color.paint} /> : null}
      <Copy size="lead" weight="heavy" tone={color.paint} allowFontScaling={false}>
        {text}
      </Copy>
      {icon === 'next' ? <Icon name="next" size={20} tone={color.paint} /> : null}
    </View>
  );
}

type WordProps = { seat: Seat; nth: number; width: number; height: number; away: number; tone: string; onAnswer: (as: Mark) => void };

/** Swiped left when the team has the word, right when they do not. A tap is right too, and a tap on an answer takes it back. */
function WordSticker({ seat, nth, width, height, away, tone, onAnswer }: WordProps) {
  const styles = useStyles();
  const still = useReducedMotion();
  const { text, meaning } = seat.word;
  const { mark } = seat;
  const missed = mark === 'missed';
  const print = PRINTS[nth % PRINTS.length]!;
  const [tilt, aside] = LIES[nth % LIES.length]!;
  // A right one flies off. A wrong one comes back and stays on the pile, red.
  const x = useSharedValue(mark === 'out' ? -away : 0);
  // Lifting the finger after a swipe is not a tap as well.
  const swiping = useRef(false);

  useEffect(() => {
    const goal = mark === 'out' ? -away : 0;
    x.set(still ? goal : withTiming(goal, { duration: 280, easing: Easing.bezier(0.23, 1, 0.32, 1) }));
  }, [mark, away, still, x]);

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

  const free = Math.min(22, width * 0.05);
  const most = width - (free + space.md) * 2 - (EDGING + INSIDE) * 2 - (missed ? 34 : 0);
  // A meaning goes on one line, or on two when it would be too small to read.
  const wanted = meaning ? most / (meaning.length * LETTER) : 0;
  const note = Math.min(type.body, Math.max(type.small, Math.floor(wanted)));
  const noteLines = meaning ? (wanted >= type.small ? 1 : 2) : 0;
  const line = Math.ceil(note * 1.2);
  const [air, gap] = height < 80 ? [6, 3] : [10, 5];
  const { lines, size } = fitWord(text, most, height - 2 - (EDGING + air) * 2 - (noteLines ? noteLines * line + gap : 0), 44, 2);

  const lie = useAnimatedStyle(() => ({
    transform: [{ translateX: aside * free + x.get() }, { rotate: `${tilt + Math.max(-5, Math.min(5, x.get() / 30))}deg` }],
    backgroundColor: missed ? day.halt : interpolateColor(x.get(), [-FAR, -FAR / 4, FAR / 4, FAR], [day.go, print, print, day.halt]),
  }));

  return (
    <GestureDetector gesture={pan}>
      <View collapsable={false} style={{ width, height }}>
        <Press
          role="button"
          aria-label={mark === 'in' ? [`Let ${text} out`, meaning].filter(Boolean).join('. ') : `Put ${text} back in. ${missed ? 'Wrong' : 'Right'}`}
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
          onPress={() => {
            if (!swiping.current) onAnswer(mark === 'in' ? 'out' : 'in');
          }}
          frame={[styles.ring, { width, height }]}
          style={[styles.slot, { width, height }]}
        >
          {mark === 'out' ? (
            <View style={styles.gone}>
              <Icon name="check" size={20} tone={tone} />
              <Copy weight="heavy" numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ flexShrink: 1 }}>
                {text}
              </Copy>
            </View>
          ) : null}
          {/* The place on the pile takes the taps, so a falling sticker never covers the buttons above. */}
          <Animated.View pointerEvents="none" style={still ? null : [DROP, { animationDelay: `${(5 - nth) * 45}ms` }]}>
            <Animated.View style={[styles.sticker, { paddingVertical: air }, lie]}>
              {missed ? <Icon name="close" size={24} tone={day.ink} /> : null}
              <View style={{ gap, alignItems: 'center', maxWidth: most }}>
                <Big lines={lines} size={size} align="center" tone={day.ink} hidden />
                {meaning ? (
                  <Copy center allowFontScaling={false} tone={day.ink} numberOfLines={2} style={{ fontSize: note, lineHeight: line }}>
                    {meaning}
                  </Copy>
                ) : null}
              </View>
            </Animated.View>
          </Animated.View>
        </Press>
      </View>
    </GestureDetector>
  );
}

/** They land on the roof one after the other, the lowest first. */
const DROP = {
  animationName: { from: { opacity: 0, transform: [{ translateY: -180 }] }, to: { opacity: 1, transform: [{ translateY: 0 }] } },
  animationDuration: '260ms' as const,
  animationFillMode: 'backwards' as const,
  animationTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
};

const useStyles = themed((color) => StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden', alignItems: 'center' },
  road: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: color.tar, borderTopWidth: 5, borderTopColor: color.paint },
  van: { position: 'absolute' },
  counts: { position: 'absolute', bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.md },
  bar: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.xl },
  driver: { width: 48, alignItems: 'center' },
  silent: { position: 'absolute' },
  pile: { position: 'absolute', flexDirection: 'row', flexWrap: 'wrap' },
  ring: { borderRadius: radius.field },
  slot: { alignItems: 'center', justifyContent: 'center' },
  gone: { ...StyleSheet.absoluteFill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingHorizontal: space.huge },
  sticker: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: INSIDE, borderWidth: EDGING, borderColor: day.paper, borderRadius: radius.field, boxShadow: '0px 6px 14px rgba(23, 19, 31, 0.22)' },
}));
