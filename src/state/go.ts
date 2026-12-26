import { router } from 'expo-router';

import { setPlan } from './live.ts';
import { playable, surpriseStop } from './library.ts';
import { trip } from './trip.ts';

export function play(ids: readonly string[], surprise = false) {
  if (setPlan(ids, surprise)) router.navigate('/play');
}

/** The big button in the dock: the chosen decks, or a stop picked for you. */
export function playTrip() {
  const picked = playable(trip.get().picked);
  if (picked.length > 0) play(picked.map((d) => d.id));
  else play([surpriseStop()], true);
}
