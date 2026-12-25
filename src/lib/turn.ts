import * as ScreenOrientation from 'expo-screen-orientation';
import { Platform } from 'react-native';

const { OrientationLock, Orientation } = ScreenOrientation;

const lock = (to: ScreenOrientation.OrientationLock) =>
  Platform.OS === 'web' ? Promise.resolve() : ScreenOrientation.lockAsync(to).catch(() => undefined);

export const holdUpright = () => lock(OrientationLock.PORTRAIT_UP);

export const holdSideways = () => lock(OrientationLock.LANDSCAPE);

/** Stops the picture flipping over when the player nods. */
export async function freezeSide() {
  if (Platform.OS === 'web') return;
  const now = await ScreenOrientation.getOrientationAsync().catch(() => Orientation.UNKNOWN);
  if (now === Orientation.LANDSCAPE_LEFT) await lock(OrientationLock.LANDSCAPE_LEFT);
  if (now === Orientation.LANDSCAPE_RIGHT) await lock(OrientationLock.LANDSCAPE_RIGHT);
}
