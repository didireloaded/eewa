import { allowed, CROWD_IDS, shelfFor, type Crowd, type Shelf } from '../data/shelf.ts';
import { strings } from './read.ts';
import { saved } from './saved.ts';
import { useStore } from './store.ts';

/** Whether the player said they are 18 or older. Only this yes or no is kept, never the age. Null until asked. */
export const adult = saved<boolean | null>('adult', null, (raw) => (typeof raw === 'boolean' ? raw : null));

/** The group somebody chose. It may be one they are too young for, so screens ask `useCrowd` and not this. */
export const crowd = saved<Crowd | null>('crowd', null, (raw) => CROWD_IDS.find((id) => id === raw) ?? null);

/** Ids of the cards somebody never wants to see again. */
export const hidden = saved<readonly string[]>('hidden', [], (raw) => [...new Set(strings(raw))]);

export const toggleHidden = (id: string) => hidden.set((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));

let last: { who: Crowd; away: readonly string[]; shelf: Shelf } | null = null;

/** Every screen asks for the same shelf, so it is only sorted again when something changed. */
function shelfOf(who: Crowd, away: readonly string[]): Shelf {
  if (last?.who !== who || last.away !== away) last = { who, away, shelf: shelfFor(who, away) };
  return last.shelf;
}

/** Who is playing, as far as their age allows. Nobody asked yet counts as a family. */
export const crowdNow = () => allowed(crowd.get(), adult.get());
export const useCrowd = () => allowed(useStore(crowd), useStore(adult));

/** Whether the opening still has something to ask: the age, or a group that goes with it. */
export const needsAge = (age: boolean | null) => age === null;
export const needsCrowd = (who: Crowd | null, age: boolean | null) => who === null || allowed(who, age) !== who;

export const shelf = () => shelfOf(crowdNow(), hidden.get());

export const useShelf = () => shelfOf(useCrowd(), useStore(hidden));
