import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { BESIDE, isLeft, type Point } from './geometry.ts';
import { Rings } from '@/components/rings.tsx';

const SIZE = 216;

type Props = {
  spot: Point;
  /** The parking place in front of this stop. */
  nth: number;
  /** Where the combi is. */
  place: SharedValue<number>;
};

/** The beat around the stop the combi has pulled up at. It lies on the road, so the combi drives over it. */
export function StopRings({ spot, nth, place }: Props) {
  const light = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - Math.abs(place.get() - nth) * 2) }));
  return (
    <Animated.View aria-hidden pointerEvents="none" style={[styles.box, { left: spot.x + (isLeft(nth - 1) ? -BESIDE : BESIDE) - SIZE / 2, top: spot.y - SIZE / 2 }, light]}>
      <Rings size={SIZE} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ box: { position: 'absolute', width: SIZE, height: SIZE } });
