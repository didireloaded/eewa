import { useEffect } from 'react';
import { useAnimatedScrollHandler, useFrameCallback, useReducedMotion, useSharedValue } from 'react-native-reanimated';

import { drive, parked, parkFor, settled, toDistance, toPlace, type Lane, type Ride } from './drive.ts';
import { placeAt } from './geometry.ts';
import { EDGE } from '@/theme/tokens.ts';

/** The page counts as still after this long without a scroll, in seconds. */
const PAUSE = 0.12;
/** How far the combi may fall behind or run ahead of its line, as a share of the window. */
const ROOM = { up: 0.27, down: 0.27 };

type Options = {
  lane: Lane;
  /** The parking places: how far along the road, and how far down the page. */
  parks: { at: readonly number[]; y: readonly number[] };
  middle: number;
  view: number;
  page: number;
  /** Height of what lies over the bottom of the window. */
  covered: number;
  /** Whether the road is on screen. The engine is off behind another screen. */
  awake: boolean;
};

/** Drives the combi with the page, on the thread that draws. React hears nothing of it. */
export function useRide({ lane, parks, middle, view, page, covered, awake }: Options) {
  const still = useReducedMotion();
  const offset = useSharedValue(0);
  /** Where the combi is, counted in parking places. */
  const place = useSharedValue(0);
  const ride = useSharedValue<Ride>(parked(parks.at[0] ?? 0));
  const seen = useSharedValue({ offset: 0, quiet: 1, length: lane.length });

  const onScroll = useAnimatedScrollHandler((e) => {
    offset.set(e.contentOffset.y);
  });

  const engine = useFrameCallback(({ timeSincePreviousFrame }) => {
    const dt = (timeSincePreviousFrame ?? 16) / 1000;
    const now = offset.get();
    const last = seen.get();
    const was = ride.get();
    const wanted = placeAt(now, view, page, parks.y);
    // Turning the phone lays a new road, so the combi has to be put back on it.
    if (still || last.length !== lane.length) {
      const nth = Math.round(wanted);
      if (last.length === lane.length && last.offset === now && place.get() === nth) return;
      seen.set({ offset: now, quiet: 1, length: lane.length });
      ride.set({ ...parked(parks.at[nth] ?? 0), back: was.back, turned: was.back ? 1 : 0, swing: was.swing });
      place.set(nth);
      return;
    }
    const quiet = now === last.offset ? last.quiet + dt : 0;
    const rest = Math.max(0, quiet - PAUSE);
    const target = rest > 0 ? (parks.at[parkFor(wanted, was.back, parks.y, now + EDGE, now + view - covered - EDGE)] ?? 0) : toDistance(wanted, parks.at);
    if (rest > 0 && settled(was, target)) return;
    const goal = {
      target,
      low: toDistance(placeAt(now - view * ROOM.up, view, page, parks.y), parks.at),
      high: toDistance(placeAt(now + view * ROOM.down, view, page, parks.y), parks.at),
      rest,
      middle,
    };
    const next = drive(was, lane, goal, dt);
    seen.set({ offset: now, quiet, length: lane.length });
    ride.set(next);
    place.set(toPlace(next.at, parks.at));
  });
  useEffect(() => engine.setActive(awake), [engine, awake]);

  return { onScroll, offset, place, ride };
}
