import { shelfFor, type Crowd, type Shelf } from '../data/shelf.ts';
import { strings } from './read.ts';
import { saved } from './saved.ts';
import { useStore } from './store.ts';

/** Null until somebody has been asked. Nothing for adults is shown before that. */
export const crowd = saved<Crowd | null>('crowd', null, (raw) => (raw === 'adults' || raw === 'family' ? raw : null));

/** Ids of the cards somebody never wants to see again. */
export const hidden = saved<readonly string[]>('hidden', [], (raw) => [...new Set(strings(raw))]);

export const toggleHidden = (id: string) => hidden.set((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));

let last: { who: Crowd; away: readonly string[]; shelf: Shelf } | null = null;

/** Every screen asks for the same shelf, so it is only sorted again when something changed. */
function shelfOf(who: Crowd | null, away: readonly string[]): Shelf {
  const now = who ?? 'family';
  if (last?.who !== now || last.away !== away) last = { who: now, away, shelf: shelfFor(now, away) };
  return last.shelf;
}

export const shelf = () => shelfOf(crowd.get(), hidden.get());

export const useShelf = () => shelfOf(useStore(crowd), useStore(hidden));
