import { CATEGORIES, type Category } from './categories.ts';
import { STOPS, type Stop } from './stops.ts';
import { MIN_WORDS, type PlayDeck } from '../game/words.ts';

/** Who the game is for tonight. It is about the group, not about how old anybody is. */
export type Crowd = 'adults' | 'family';

export type Shelf = { stops: readonly Stop[]; categories: readonly Category[] };

/** The stops and categories to show, without the cards that are not for this group or that somebody put away. */
export function shelfFor(crowd: Crowd, hidden: readonly string[]): Shelf {
  const away = new Set(hidden);
  const keep = <T extends PlayDeck>(decks: readonly T[]): T[] =>
    decks
      .map((deck) => ({ ...deck, words: deck.words.filter((w) => !away.has(w.id) && (crowd === 'adults' || !w.grown)) }))
      .filter((deck) => deck.words.length >= MIN_WORDS);
  return { stops: keep(STOPS), categories: keep(CATEGORIES) };
}
