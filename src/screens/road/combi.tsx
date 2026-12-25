import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { parkingFor, trackOf, type Curve } from './geometry.ts';
import { Sticker, stickerSize } from '@/components/sticker.tsx';

const SIZE = stickerSize('combi', { area: 88 });

/** Parked at the stop opened last. Coming back to the road, it drives over from where it was. */
export function Combi({ curves, at }: { curves: readonly Curve[]; at: number }) {
  const still = useReducedMotion();
  const target = parkingFor(at);
  const parked = useRef(target);
  const progress = useSharedValue(target);
  const track = trackOf(curves);

  useFocusEffect(
    useCallback(() => {
      const from = parked.current;
      parked.current = target;
      if (from === target) return;
      const duration = still ? 0 : Math.min(1400, 480 + Math.abs(target - from) * 260);
      progress.set(withDelay(still ? 0 : 220, withTiming(target, { duration, easing: Easing.bezier(0.77, 0, 0.175, 1) })));
    }, [target, still, progress]),
  );

  const drive = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      transform: [
        { translateX: interpolate(p, track.at, track.x) - SIZE.width / 2 },
        // The wheels, not the roof, belong on the middle of the lane.
        { translateY: interpolate(p, track.at, track.y) - SIZE.height * 0.66 },
      ],
    };
  });

  return (
    <Animated.View aria-hidden pointerEvents="none" style={[styles.combi, drive]}>
      <Sticker name="combi" width={SIZE.width} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ combi: { position: 'absolute', left: 0, top: 0 } });
