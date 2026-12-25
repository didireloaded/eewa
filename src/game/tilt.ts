/** Gravity in g. z is positive when the screen faces the floor, on every platform. */
export type Gravity = { x: number; y: number; z: number };

export type TiltSettings = { trigger: number; release: number };

export const SENSITIVITY = {
  light: { trigger: 28, release: 16 },
  normal: { trigger: 38, release: 20 },
  firm: { trigger: 50, release: 26 },
} as const satisfies Record<string, TiltSettings>;

export type Sensitivity = keyof typeof SENSITIVITY;

export type TiltState = {
  /** Smoothed angle in degrees. Down is positive, up is negative. */
  angle: number;
  /** Foreheads slope. This is where the phone rests for this player. */
  neutral: number;
  /** True once the phone has come back level, so one nod counts once. */
  armed: boolean;
};

export type TiltHit = 'down' | 'up' | null;

const MAX_NEUTRAL = 18;

export const LEVEL: TiltState = { angle: 0, neutral: 0, armed: false };

export function pitch({ x, y, z }: Gravity): number {
  return (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI;
}

/** Sideways and upright, the way a phone sits on a forehead. */
export function isOnForehead({ x, y, z }: Gravity): boolean {
  const size = Math.hypot(x, y, z);
  if (size < 0.7 || size > 1.35) return false;
  return Math.abs(x) / size > 0.78 && Math.abs(z) / size < 0.45;
}

export function settle(angles: readonly number[]): TiltState {
  if (angles.length === 0) return LEVEL;
  const sorted = [...angles].sort((a, b) => a - b);
  const middle = sorted[Math.floor(sorted.length / 2)] ?? 0;
  const neutral = Math.max(-MAX_NEUTRAL, Math.min(MAX_NEUTRAL, middle));
  return { angle: 0, neutral, armed: false };
}

export function stepTilt(state: TiltState, g: Gravity, settings: TiltSettings, smoothing = 0.45): { state: TiltState; hit: TiltHit } {
  const raw = pitch(g) - state.neutral;
  const angle = state.angle + (raw - state.angle) * smoothing;
  if (!state.armed) {
    return { state: { ...state, angle, armed: Math.abs(angle) < settings.release }, hit: null };
  }
  if (Math.abs(angle) < settings.trigger) return { state: { ...state, angle }, hit: null };
  return { state: { ...state, angle, armed: false }, hit: angle > 0 ? 'down' : 'up' };
}
