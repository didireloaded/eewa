import type { Gravity } from '../game/tilt.ts';

export type MotionAccess = 'ready' | 'ask' | 'denied' | 'missing';

export const SAMPLE_MS = 50;

type Askable = { requestPermission?: () => Promise<'granted' | 'denied'> };

const G = 9.81;
// Safari on iPhone and iPad flips the sign that the standard, and Chrome, use.
// An iPad may call itself a Mac, but no Mac has a touch screen.
const isApple = () => {
  const { userAgent, platform, maxTouchPoints } = navigator;
  if (/Android/.test(userAgent)) return false;
  return /iP(hone|ad|od)/.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1);
};

const event = () => (typeof DeviceMotionEvent === 'undefined' ? undefined : (DeviceMotionEvent as unknown as Askable));

/** Laptops have the event but never send a reading, so wait for a real one. */
function firstReading(ms = 600): Promise<boolean> {
  return new Promise((resolve) => {
    const done = (ok: boolean) => {
      window.removeEventListener('devicemotion', on);
      clearTimeout(timer);
      resolve(ok);
    };
    const on = (e: DeviceMotionEvent) => {
      if (e.accelerationIncludingGravity?.x != null) done(true);
    };
    const timer = setTimeout(() => done(false), ms);
    window.addEventListener('devicemotion', on);
  });
}

export async function motionAccess(): Promise<MotionAccess> {
  if (!event() || !window.isSecureContext) return 'missing';
  if (await firstReading()) return 'ready';
  // Only iPhones and iPads hold the readings back until somebody has said yes.
  return isApple() && typeof event()?.requestPermission === 'function' ? 'ask' : 'missing';
}

/** Must be called from a tap: iPhones only show the question then. */
export async function askForMotion(): Promise<MotionAccess> {
  try {
    const answer = isApple() ? await event()?.requestPermission?.() : 'granted';
    if (answer === 'denied') return 'denied';
  } catch {
    return 'denied';
  }
  return event() && window.isSecureContext && (await firstReading()) ? 'ready' : 'missing';
}

export function watchGravity(listener: (g: Gravity) => void): () => void {
  const sign = isApple() ? 1 : -1;
  const on = (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity;
    if (a?.x == null || a.y == null || a.z == null) return;
    listener({ x: a.x / G, y: a.y / G, z: (a.z / G) * sign });
  };
  window.addEventListener('devicemotion', on);
  return () => window.removeEventListener('devicemotion', on);
}
