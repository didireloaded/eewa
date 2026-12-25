import type { Sensitivity } from '../game/tilt.ts';
import { flag, isRecord, oneOf } from './read.ts';
import { saved } from './saved.ts';

export const ROUND_LENGTHS = [60, 80, 100, 120] as const;
export type RoundLength = (typeof ROUND_LENGTHS)[number];

export type Settings = {
  sound: boolean;
  vibration: boolean;
  sensitivity: Sensitivity;
  /** Nod to pass and look up for right. */
  swapTilt: boolean;
  /** Play with buttons instead of tilting. */
  tapToPlay: boolean;
  seconds: RoundLength;
};

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  vibration: true,
  sensitivity: 'normal',
  swapTilt: false,
  tapToPlay: false,
  seconds: 60,
};

export function readSettings(raw: unknown): Settings {
  const d = DEFAULT_SETTINGS;
  if (!isRecord(raw)) return d;
  return {
    sound: flag(raw.sound, d.sound),
    vibration: flag(raw.vibration, d.vibration),
    sensitivity: oneOf(raw.sensitivity, ['light', 'normal', 'firm'], d.sensitivity),
    swapTilt: flag(raw.swapTilt, d.swapTilt),
    tapToPlay: flag(raw.tapToPlay, d.tapToPlay),
    seconds: oneOf(raw.seconds, ROUND_LENGTHS, d.seconds),
  };
}

export const settings = saved('settings', DEFAULT_SETTINGS, readSettings);

export const changeSettings = (change: Partial<Settings>) => settings.set((s) => ({ ...s, ...change }));
