import { StyleSheet } from 'react-native';
import Animated, { interpolate, useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import type { parkingSpots, trackOf } from './geometry.ts';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { motion } from '@/theme/tokens.ts';

const SIZE = stickerSize('combi', { area: 88 });

type Props = {
  track: ReturnType<typeof trackOf>;
  spots: ReturnType<typeof parkingSpots>;
  /** The parking place it is at, with a fraction while it drives. */
  place: SharedValue<number>;
};

/** Drives down the B1 as the page scrolls down, and back up again. */
export function Combi({ track, spots, place }: Props) {
  // The picture looks left. 1 leaves it, -1 turns it round.
  const facing = useSharedValue(1);

  useAnimatedReaction(
    () => interpolate(interpolate(place.get(), spots.nth, spots.unit), track.at, track.x),
    (x, before) => {
      if (before === null || Math.abs(x - before) < 0.6) return;
      const way = x < before ? 1 : -1;
      if (way !== Math.sign(facing.get()) || Math.abs(facing.get()) === 1) facing.set(withTiming(way, { duration: motion.quick }));
    },
  );

  const drive = useAnimatedStyle(() => {
    const unit = interpolate(place.get(), spots.nth, spots.unit);
    return {
      transform: [
        { translateX: interpolate(unit, track.at, track.x) - SIZE.width / 2 },
        // The wheels, not the roof, belong on the middle of the lane.
        { translateY: interpolate(unit, track.at, track.y) - SIZE.height * 0.66 },
        { scaleX: facing.get() },
      ],
    };
  });

  return (
    <Animated.View testID="combi" aria-hidden pointerEvents="none" style={[styles.combi, drive]}>
      <Sticker name="combi" width={SIZE.width} alive />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ combi: { position: 'absolute', left: 0, top: 0 } });
