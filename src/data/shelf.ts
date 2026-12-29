import { CATEGORIES, type Category } from './categories.ts';
import { KIDS } from './kids.ts';
import { NIGHT_STOPS } from './night-stops.ts';
import { STOPS, type Stop } from './stops.ts';
import { MIN_WORDS, wordKey, type PlayDeck, type Word } from '../game/words.ts';

/** Who the game is for tonight. Only somebody of 18 or older can choose the last two. */
export type Crowd = 'kids' | 'family' | 'adults' | 'dark';

export const CROWD_IDS: readonly Crowd[] = ['kids', 'family', 'adults', 'dark'];

export const isFor18 = (who: Crowd) => who === 'adults' || who === 'dark';

/** The group whose cards may be shown. Without a yes to 18 that is never one for adults, whatever was saved. */
export const allowed = (who: Crowd | null, adult: boolean | null): Crowd => (who === null || (isFor18(who) && adult !== true) ? 'family' : who);

export type Shelf = { stops: readonly Stop[]; categories: readonly Category[] };

/** A subject with only a handful of easy cards is no use to children. */
const MIN_FOR_KIDS = 15;
const easy = new Set(Object.values(KIDS).flat().map(wordKey));
const isEasy = (word: Word) => !word.grown && easy.has(word.id);

/** The stops and categories to show, without the cards that are not for this group or that somebody put away. */
export function shelfFor(crowd: Crowd, hidden: readonly string[]): Shelf {
  const away = new Set(hidden);
  const keep = <T extends PlayDeck>(decks: readonly T[], fits: (word: Word, deck: T) => boolean, least = MIN_WORDS): T[] =>
    decks.map((deck) => ({ ...deck, words: deck.words.filter((w) => !away.has(w.id) && fits(w, deck)) })).filter((deck) => deck.words.length >= least);

  if (crowd === 'dark') return { stops: keep(NIGHT_STOPS, () => true), categories: [] };
  if (crowd === 'kids') {
    return { stops: keep(STOPS, (w, s) => s.id === 'kids' || (s.id in KIDS && isEasy(w))), categories: keep(CATEGORIES, isEasy, MIN_FOR_KIDS) };
  }
  const fits = (w: Word) => crowd === 'adults' || !w.grown;
  return { stops: keep(STOPS, fits), categories: keep(CATEGORIES, fits) };
}
