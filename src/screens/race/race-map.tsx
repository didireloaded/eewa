import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { LANE, snakeFor, spotIn, type Snake } from './snake.ts';
import { along, pictureFor, toDistance } from '../road/drive.ts';
import { pathFor } from '../road/geometry.ts';
import { Copy } from '@/components/copy.tsx';
import { moveOf } from '@/components/moves.ts';
import { Sticker } from '@/components/sticker.tsx';
import { TOWNS } from '@/data/towns.ts';
import type { Race, Racer } from '@/game/race.ts';
import type { Drove } from '@/state/race.ts';
import { themed, useColor } from '@/theme/look.ts';
import { SPIN } from '@/theme/spin-numbers.ts';

const ROAD = 52;
const TOP = 88;
const BOTTOM = 74;
const VAN = 66;
const FOOT = { x: VAN * SPIN.foot.x, y: VAN * SPIN.foot.y };
const BADGE = 36;
/** The names stand clear of an animal that is parked in the first or last town. */
const NAME = 84;
const PER_STOP = 420;
const ZERO = { x: 0, y: 0 };

/** The whole road with both combis on it. The one that just had its turn drives to its new town. */
export function RaceMap({ race, drove, width }: { race: Race; drove: Drove | null; width: number }) {
  const styles = useStyles();
  const color = useColor();
  const snake = snakeFor(width, TOP, BOTTOM);
  const road = snake.curves.map((c) => pathFor(c, ZERO)).join('');
  return (
    <View aria-hidden pointerEvents="none" style={{ width, height: snake.height }}>
      <Svg width={width} height={snake.height} style={StyleSheet.absoluteFill}>
        <Path d={road} fill="none" stroke={color.paint} strokeWidth={ROAD + 10} strokeLinecap="round" strokeLinejoin="round" />
        <Path d={road} fill="none" stroke={color.tar} strokeWidth={ROAD} strokeLinecap="round" strokeLinejoin="round" />
        {snake.towns.map((t, i) => (
          <Circle key={i} cx={t.x} cy={t.y} r={i === 0 || i === snake.towns.length - 1 ? 7 : 3.5} fill={i === snake.towns.length - 1 ? color.here : color.paint} />
        ))}
      </Svg>
      <Copy size="small" weight="heavy" allowFontScaling={false} style={[styles.town, { left: NAME, top: TOP + ROAD / 2 + 10 }]}>
        {TOWNS[0]}
      </Copy>
      <Copy size="small" weight="heavy" allowFontScaling={false} style={[styles.town, { right: NAME, bottom: BOTTOM - ROAD / 2 - 28 }]}>
        {TOWNS.at(-1)}
      </Copy>
      {race.teams.map((team, i) => (
        <Van key={team.id} team={team} side={i === 0 ? 1 : -1} snake={snake} from={drove?.id === team.id ? drove.from : team.at} />
      ))}
    </View>
  );
}

type VanProps = { team: Racer; side: 1 | -1; snake: Snake; from: number };

function Van({ team, side, snake, from }: VanProps) {
  const styles = useStyles();
  const still = useReducedMotion();
  const { lane, parks } = snake;
  const place = useSharedValue(from);
  const to = team.at;

  useEffect(() => {
    if (still || from === to) return place.set(to);
    place.set(from);
    place.set(withDelay(500, withTiming(to, { duration: 500 + (to - from) * PER_STOP, easing: Easing.inOut(Easing.cubic) })));
  }, [from, to, still, place]);

  const at = useAnimatedStyle(() => {
    const spot = spotIn(lane, toDistance(place.get(), parks), side, LANE);
    return { transform: [{ translateX: spot.x - FOOT.x }, { translateY: spot.y - FOOT.y }], zIndex: Math.round(spot.y) };
  });
  const picture = useAnimatedStyle(() => {
    const { nth } = pictureFor(along(lane.way, toDistance(place.get(), parks)), SPIN);
    return { transform: [{ translateX: -(nth % SPIN.columns) * VAN }, { translateY: -Math.floor(nth / SPIN.columns) * VAN }] };
  });

  return (
    <>
      <Animated.View testID={`van-${team.id}`} style={[styles.van, at]}>
        <Animated.View style={[styles.window, !still && moveOf('combi')]}>
          <Animated.View style={[styles.sheet, picture]}>
            <Image source={require('../../../assets/art/spin/combi.webp')} contentFit="fill" alt="" accessible={false} style={StyleSheet.absoluteFill} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
      <Badge team={team} side={side} snake={snake} place={place} />
    </>
  );
}

/** Both combis are white, so the animal rides beside its own one, on the outside of the road. */
function Badge({ team, side, snake, place }: Omit<VanProps, 'from'> & { place: SharedValue<number> }) {
  const styles = useStyles();
  const { lane, parks } = snake;
  const at = useAnimatedStyle(() => {
    const d = toDistance(place.get(), parks);
    const inside = spotIn(lane, d, side, LANE);
    const outside = spotIn(lane, d, side, LANE + 38);
    // The picture of the combi stands up from the road, so above it the animal needs more room.
    const lift = 12 + Math.max(0, inside.y - outside.y) * 0.32;
    return { transform: [{ translateX: outside.x - BADGE / 2 }, { translateY: outside.y - lift - BADGE / 2 + 6 }] };
  });
  return (
    <Animated.View style={[styles.badge, at]}>
      <Sticker name={team.id} area={27} />
    </Animated.View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  town: { position: 'absolute' },
  van: { position: 'absolute', left: 0, top: 0, width: VAN, height: VAN },
  window: { width: VAN, height: VAN, overflow: 'hidden' },
  sheet: { width: VAN * SPIN.columns, height: VAN * SPIN.rows },
  badge: { position: 'absolute', left: 0, top: 0, width: BADGE, height: BADGE, borderRadius: BADGE / 2, zIndex: 9999, alignItems: 'center', justifyContent: 'center', backgroundColor: color.paper },
}));
