import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { settings } from '../state/settings.ts';

const SOURCES = {
  tok: require('../../assets/sounds/tok.wav'),
  right: require('../../assets/sounds/right.wav'),
  pass: require('../../assets/sounds/pass.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  wait: require('../../assets/sounds/wait.wav'),
  go: require('../../assets/sounds/go.wav'),
  whistle: require('../../assets/sounds/whistle.wav'),
  thud: require('../../assets/sounds/thud.wav'),
} as const;

export type SoundName = keyof typeof SOURCES;

const players = new Map<SoundName, AudioPlayer>();

/** Loads every sound before the round, so the first nod is not silent. */
export function warmSounds() {
  if (players.size > 0) return;
  // Mixes with music that is already playing and stays quiet on silent mode.
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => undefined);
  for (const name of Object.keys(SOURCES) as SoundName[]) players.set(name, createAudioPlayer(SOURCES[name]));
}

export function playSound(name: SoundName) {
  if (!settings.get().sound) return;
  warmSounds();
  const player = players.get(name);
  if (!player) return;
  // A missing sound must never stop a round.
  try {
    void Promise.resolve(player.seekTo(0)).then(() => player.play(), () => undefined);
  } catch {
    // Nothing to do: the screen still shows what happened.
  }
}
