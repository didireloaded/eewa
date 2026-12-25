import { Accelerometer } from 'expo-sensors';
import { Platform } from 'react-native';

import type { Gravity } from '../game/tilt.ts';

export type MotionAccess = 'ready' | 'ask' | 'denied' | 'missing';

export const SAMPLE_MS = 50;

// iPhones report z as -1 with the screen facing up, Android phones as +1.
const Z = Platform.OS === 'ios' ? 1 : -1;

export async function motionAccess(): Promise<MotionAccess> {
  return (await Accelerometer.isAvailableAsync()) ? 'ready' : 'missing';
}

/** Phones only need to be asked in a browser. */
export const askForMotion = motionAccess;

export function watchGravity(listener: (g: Gravity) => void): () => void {
  Accelerometer.setUpdateInterval(SAMPLE_MS);
  const sub = Accelerometer.addListener(({ x, y, z }) => listener({ x, y, z: z * Z }));
  return () => sub.remove();
}
