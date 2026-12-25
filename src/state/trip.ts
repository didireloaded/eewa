import { isRecord, strings } from './read.ts';
import { saved } from './saved.ts';

export type Trip = {
  /** Decks to mix together, built-in or homemade. */
  picked: readonly string[];
  /** The stop opened most recently, where the combi is parked. */
  at: string | null;
};

export const trip = saved<Trip>('trip', { picked: [], at: null }, (raw) =>
  isRecord(raw) ? { picked: strings(raw.picked), at: typeof raw.at === 'string' ? raw.at : null } : { picked: [], at: null },
);

export const togglePicked = (id: string) =>
  trip.set((t) => ({ ...t, picked: t.picked.includes(id) ? t.picked.filter((p) => p !== id) : [...t.picked, id] }));

export const clearPicked = () => trip.set((t) => ({ ...t, picked: [] }));

export const parkAt = (id: string) => trip.set((t) => (t.at === id ? t : { ...t, at: id }));
