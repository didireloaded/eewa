import * as ScreenOrientation from 'expo-screen-orientation';
import { Platform } from 'react-native';

import type { Gravity } from '../game/tilt.ts';
import { watchGravity } from './gravity';

const { OrientationLock, Orientation } = ScreenOrientation;

let asked = 0;

const lock = (to: ScreenOrientation.OrientationLock) => {
  asked += 1;
  return Platform.OS === 'web' ? Promise.resolve() : ScreenOrientation.lockAsync(to).catch(() => undefined);
};

export const holdUpright = () => lock(OrientationLock.PORTRAIT_UP);

export const holdSideways = () => lock(OrientationLock.LANDSCAPE);

/** One reading, or null when this phone stays silent. */
function feelOnce(ms = 300): Promise<Gravity | null> {
  return new Promise((resolve) => {
    const done = (g: Gravity | null) => {
      stop();
      clearTimeout(late);
      resolve(g);
    };
    const stop = watchGravity(done);
    const late = setTimeout(() => done(null), ms);
  });
}

/**
 * Stops the picture flipping over when the player nods. An iPhone does not say so
 * when it has been turned half way round, and a side held on old news would leave
 * the words upside down. So there it is only held if the phone feels the same side.
 */
export async function freezeSide() {
  if (Platform.OS === 'web') return;
  const before = asked;
  const now = await ScreenOrientation.getOrientationAsync().catch(() => Orientation.UNKNOWN);
  if (Platform.OS === 'ios') {
    const g = await feelOnce();
    if (!g || now !== (g.x > 0 ? Orientation.LANDSCAPE_LEFT : Orientation.LANDSCAPE_RIGHT)) return;
  }
  // Somebody stopped or left in the meantime.
  if (asked !== before) return;
  if (now === Orientation.LANDSCAPE_LEFT) await lock(OrientationLock.LANDSCAPE_LEFT);
  if (now === Orientation.LANDSCAPE_RIGHT) await lock(OrientationLock.LANDSCAPE_RIGHT);
}
