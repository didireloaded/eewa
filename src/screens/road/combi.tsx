import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import Animated, { useAnimatedStyle, useDerivedValue, useReducedMotion, type SharedValue } from 'react-native-reanimated';

import { along, headingOf, pictureFor, type Lane, type Ride } from './drive.ts';
import { ROAD_WIDTH } from './geometry.ts';
import { moveOf } from '@/components/moves.ts';
import { SPIN } from '@/theme/spin-numbers.ts';
import { themed, useNight } from '@/theme/look.ts';

/** Side of one picture on the page. The combi inside it fills the lane from edge to edge. */
const SIZE = 102;
const FOOT = { x: SIZE * SPIN.foot.x, y: SIZE * SPIN.foot.y };
/** How wide it swings while it turns round. */
const LOOP = 16;
/** Smoke, smaller the longer it hangs there: how far behind the middle of the combi, and its size. */
const PUFFS = [
  { behind: 46, size: 17 },
  { behind: 63, size: 13 },
  { behind: 78, size: 9 },
  { behind: 91, size: 6 },
] as const;
/** The exhaust is on the left, so the smoke stays off the line in the middle of the road. */
const EXHAUST = 15;
const FAST = 900;

type Props = { lane: Lane; ride: SharedValue<Ride> };

/** Drives down the B1 as the page scrolls down, and back up again. */
export function Combi({ lane, ride }: Props) {
  const styles = useStyles();
  const still = useReducedMotion();
  const dark = useNight();

  const pose = useDerivedValue(() => {
    const now = ride.get();
    const way = along(lane.way, now.at) + (now.swing * Math.PI) / 2;
    const out = Math.sin(Math.PI * now.turned) * LOOP;
    const { nth, rest } = pictureFor(headingOf(now, lane), SPIN);
    // The road is not perfectly flat, and you feel it more the faster you go.
    const bump = still ? 0 : Math.sin(now.at / 24) * Math.min(1, Math.abs(now.speed) / FAST) * 1.4;
    return { x: along(lane.x, now.at) + Math.cos(way) * out, y: along(lane.y, now.at) + Math.sin(way) * out + bump, nth, tilt: rest * 0.6 + now.lean };
  });

  const place = useAnimatedStyle(() => {
    const { x, y, tilt } = pose.get();
    return { transform: [{ translateX: x - FOOT.x }, { translateY: y - FOOT.y }, { rotate: `${tilt}deg` }] };
  });
  const picture = useAnimatedStyle(() => {
    const { nth } = pose.get();
    return { transform: [{ translateX: -(nth % SPIN.columns) * SIZE }, { translateY: -Math.floor(nth / SPIN.columns) * SIZE }] };
  });

  return (
    <View testID="combi" aria-hidden pointerEvents="none" style={styles.road}>
      {still ? null : PUFFS.map((puff) => <Puff key={puff.behind} {...puff} lane={lane} ride={ride} />)}
      {dark ? <Headlights lane={lane} ride={ride} /> : null}
      <Animated.View style={[styles.combi, place]}>
        <Animated.View style={[styles.window, !still && moveOf('combi')]}>
          <Animated.View style={[styles.sheet, picture]}>
            <Image source={require('../../../assets/art/spin/combi.webp')} contentFit="fill" alt="" accessible={false} style={StyleSheet.absoluteFill} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const BEAM = { length: 150, spread: 96 } as const;

/** What the combi lights up in front of it at night. It turns with the nose. */
function Headlights({ lane, ride }: Props) {
  const styles = useStyles();
  const aim = useAnimatedStyle(() => {
    const now = ride.get();
    return { transform: [{ translateX: along(lane.x, now.at) }, { translateY: along(lane.y, now.at) - BEAM.spread / 2 }, { rotate: `${headingOf(now, lane)}rad` }] };
  });
  return (
    <Animated.View testID="headlights" style={[styles.beam, aim]}>
      <Svg width={BEAM.length} height={BEAM.spread} viewBox="0 0 150 96">
        <Defs>
          <LinearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0.15" stopColor="#FFE9A8" stopOpacity="0.85" />
            <Stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Path d="M18 36 150 0V96L18 60Z" fill="url(#beam)" />
      </Svg>
    </Animated.View>
  );
}

type PuffProps = (typeof PUFFS)[number] & Props;

/** One puff of exhaust. It hangs in the lane behind the combi and only shows while it drives. */
function Puff({ behind, size, lane, ride }: PuffProps) {
  const styles = useStyles();
  const drift = useAnimatedStyle(() => {
    const { at, speed, back, turned } = ride.get();
    const hurry = Math.min(1, Math.abs(speed) / FAST);
    const facing = Math.abs(turned - (back ? 1 : 0)) < 0.3 ? 1 : 0;
    const from = at + (back ? behind : -behind) * (0.7 + hurry * 0.3);
    const side = (back ? EXHAUST : -EXHAUST) + 3 * Math.cos(at / 40 + behind);
    const way = along(lane.way, from);
    return {
      opacity: hurry * facing,
      transform: [
        { translateX: along(lane.x, from) - Math.sin(way) * side - size / 2 },
        { translateY: along(lane.y, from) + Math.cos(way) * side - size / 2 },
        { scale: 0.3 + hurry * 0.7 },
      ],
    };
  });
  return <Animated.View style={[styles.puff, { width: size, height: size }, drift]} />;
}

const useStyles = themed((color) => StyleSheet.create({
  road: StyleSheet.absoluteFill,
  beam: { position: 'absolute', left: 0, top: 0, width: BEAM.length, height: BEAM.spread, transformOrigin: [0, BEAM.spread / 2, 0] },
  combi: { position: 'absolute', left: 0, top: 0, width: SIZE, height: SIZE, transformOrigin: [FOOT.x, FOOT.y, 0] },
  window: { width: SIZE, height: SIZE, overflow: 'hidden' },
  sheet: { width: SIZE * SPIN.columns, height: SIZE * SPIN.rows },
  puff: { position: 'absolute', left: 0, top: 0, borderRadius: ROAD_WIDTH, backgroundColor: color.smoke },
}));
