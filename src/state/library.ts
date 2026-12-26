import { categoryById, categoryName } from '../data/categories.ts';
import { STOPS, stopById, titleOf } from '../data/stops.ts';
import { unseenCount } from '../game/bag.ts';
import { deckProblems, wordKey, type PlayDeck } from '../game/words.ts';
import type { ArtName } from '../theme/art.ts';
import type { Hue } from '../theme/tokens.ts';
import { ownDecks, type OwnDeck } from './own-decks.ts';
import { seenWords } from './progress.ts';
import { useStore } from './store.ts';
import { trip } from './trip.ts';

export type ShelfDeck = PlayDeck & { name: string; hue: Hue; art: ArtName };

const fromOwn = (d: OwnDeck): ShelfDeck => ({
  id: d.id,
  name: d.name,
  hue: d.hue,
  art: 'cards',
  words: d.words.map((text) => ({ id: wordKey(text), text })),
});

function findDeck(id: string, own: readonly OwnDeck[]): ShelfDeck | undefined {
  const stop = stopById(id);
  if (stop) return { id: stop.id, name: titleOf(stop), hue: stop.hue, art: stop.art, words: stop.words };
  const category = categoryById(id);
  if (category) return { id: category.id, name: categoryName(category), hue: category.hue, art: category.art, words: category.words };
  const mine = own.find((d) => d.id === id);
  return mine && fromOwn(mine);
}

/**
 * Chosen decks that still exist and are ready to play. A screen hands over the own
 * decks it is showing, or it would not notice when one of them changes.
 */
export const playable = (ids: readonly string[], own: readonly OwnDeck[] = ownDecks.get()): ShelfDeck[] =>
  ids.flatMap((id) => {
    const deck = findDeck(id, own);
    return deck && deckProblems({ name: deck.name, words: deck.words.map((w) => w.text) }).length === 0 ? [deck] : [];
  });

/** The decks on the trip. A screen that shows them hears about changes to the trip and to the decks themselves. */
export const usePicked = () => playable(useStore(trip).picked, useStore(ownDecks));

/** A stop with fresh words, for people who cannot decide. */
export function surpriseStop(random: () => number = Math.random): string {
  const seen = seenWords.get();
  const fresh = STOPS.filter((s) => unseenCount(s, seen) >= 10);
  const from = fresh.length > 0 ? fresh : STOPS;
  return (from[Math.floor(random() * from.length)] ?? STOPS[0]!).id;
}
