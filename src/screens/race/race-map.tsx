import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { BOTTOM, LANE, ROAD, snakeFor, spotIn, TOP, type Snake } from './snake.ts';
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

/** Like the road, on a phone 390 wide. */
const VAN = 98;
const BADGE = 48;
/** The names stand clear of an animal that is parked in the first or last town. */
const NAME = 112;
const PER_STOP = 420;
const ZERO = { x: 0, y: 0 };

/** The whole road with both combis on it. The one that just had its turn drives to its new town. */
export function RaceMap({ race, drove, width }: { race: Race; drove: Drove | null; width: number }) {
  const styles = useStyles();
  const color = useColor();
  const snake = snakeFor(width);
  const { scale } = snake;
  const road = snake.curves.map((c) => pathFor(c, ZERO)).join('');
  return (
    <View aria-hidden pointerEvents="none" style={{ width, height: snake.height }}>
      <Svg width={width} height={snake.height} style={StyleSheet.absoluteFill}>
        <Path d={road} fill="none" stroke={color.paint} strokeWidth={ROAD * scale + 10} strokeLinecap="round" strokeLinejoin="round" />
        <Path d={road} fill="none" stroke={color.tar} strokeWidth={ROAD * scale} strokeLinecap="round" strokeLinejoin="round" />
        {snake.towns.map((t, i) => (
          <Circle key={i} cx={t.x} cy={t.y} r={i === 0 || i === snake.towns.length - 1 ? 9 * scale : 4.5 * scale} fill={i === snake.towns.length - 1 ? color.here : color.paint} />
        ))}
      </Svg>
      <Copy weight="heavy" allowFontScaling={false} style={[styles.town, { left: NAME * scale, top: (TOP + ROAD / 2) * scale + 8 }]}>
        {TOWNS[0]}
      </Copy>
      <Copy weight="heavy" allowFontScaling={false} style={[styles.town, { right: NAME * scale, bottom: (BOTTOM - ROAD / 2) * scale - 30 }]}>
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
  const { lane, parks, scale } = snake;
  const size = VAN * scale;
  const place = useSharedValue(from);
  const to = team.at;

  useEffect(() => {
    if (still || from === to) return place.set(to);
    place.set(from);
    place.set(withDelay(500, withTiming(to, { duration: 500 + (to - from) * PER_STOP, easing: Easing.inOut(Easing.cubic) })));
  }, [from, to, still, place]);

  const at = useAnimatedStyle(() => {
    const spot = spotIn(lane, toDistance(place.get(), parks), side, LANE * scale);
    return { transform: [{ translateX: spot.x - size * SPIN.foot.x }, { translateY: spot.y - size * SPIN.foot.y }], zIndex: Math.round(spot.y) };
  });
  const picture = useAnimatedStyle(() => {
    const { nth } = pictureFor(along(lane.way, toDistance(place.get(), parks)), SPIN);
    return { transform: [{ translateX: -(nth % SPIN.columns) * size }, { translateY: -Math.floor(nth / SPIN.columns) * size }] };
  });

  return (
    <>
      <Animated.View testID={`van-${team.id}`} style={[styles.van, { width: size, height: size }, at]}>
        <Animated.View style={[styles.window, { width: size, height: size }, !still && moveOf('combi')]}>
          <Animated.View style={[{ width: size * SPIN.columns, height: size * SPIN.rows }, picture]}>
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
  const { lane, parks, scale } = snake;
  const size = BADGE * scale;
  const at = useAnimatedStyle(() => {
    const d = toDistance(place.get(), parks);
    const inside = spotIn(lane, d, side, LANE * scale);
    const outside = spotIn(lane, d, side, (LANE + 54) * scale);
    // The picture of the combi stands up from the road, so above it the animal needs more room.
    const lift = 16 * scale + Math.max(0, inside.y - outside.y) * 0.32;
    return { transform: [{ translateX: outside.x - size / 2 }, { translateY: outside.y - lift - size / 2 + 8 * scale }] };
  });
  return (
    <Animated.View style={[styles.badge, { width: size, height: size, borderRadius: size / 2 }, at]}>
      <Sticker name={team.id} area={36 * scale} />
    </Animated.View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  town: { position: 'absolute' },
  van: { position: 'absolute', left: 0, top: 0 },
  window: { overflow: 'hidden' },
  badge: { position: 'absolute', left: 0, top: 0, zIndex: 9999, alignItems: 'center', justifyContent: 'center', backgroundColor: color.paper },
}));
