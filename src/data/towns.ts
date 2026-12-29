import type { Shelf } from './shelf.ts';
import { STOPS } from './stops.ts';
import type { PlayDeck } from '../game/words.ts';

/** Every town the two combis pass, north first. The same for every group: these are places, not cards. */
export const TOWNS: readonly string[] = STOPS.filter((s) => s.id !== 'after-dark').map((s) => s.town);

/** Six words share one screen, so a long one cannot be a passenger. */
export const SEATS_FOR = { letters: 32, words: 5, meaning: 44 } as const;

/** Songs have to be sung, and a whole scene is no fun to describe. */
const NOT_DESCRIBED = ['songs', 'act'];

/** The cards that can ride along, for the group that plays. */
export const seatDecks = ({ stops }: Shelf): PlayDeck[] =>
  stops
    .filter((s) => !NOT_DESCRIBED.includes(s.id))
    .map(({ id, words }) => ({
      id,
      words: words.filter((w) => w.text.length <= SEATS_FOR.letters && w.text.split(' ').length <= SEATS_FOR.words && (w.meaning?.length ?? 0) <= SEATS_FOR.meaning),
    }))
    .filter((d) => d.words.length > 0);
