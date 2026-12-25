import { categoryById, categoryName } from '../data/categories.ts';
import { STOPS, stopById, titleOf } from '../data/stops.ts';
import { unseenCount } from '../game/bag.ts';
import { deckProblems, wordKey, type PlayDeck } from '../game/words.ts';
import type { ArtName } from '../theme/art.ts';
import type { Hue } from '../theme/tokens.ts';
import { ownDecks, type OwnDeck } from './own-decks.ts';
import { seenWords } from './progress.ts';

export type ShelfDeck = PlayDeck & { name: string; hue: Hue; art: ArtName };

export const fromOwn = (d: OwnDeck): ShelfDeck => ({
  id: d.id,
  name: d.name,
  hue: d.hue,
  art: 'cards',
  words: d.words.map((text) => ({ id: wordKey(text), text })),
});

export function findDeck(id: string): ShelfDeck | undefined {
  const stop = stopById(id);
  if (stop) return { id: stop.id, name: titleOf(stop), hue: stop.hue, art: stop.art, words: stop.words };
  const category = categoryById(id);
  if (category) return { id: category.id, name: categoryName(category), hue: category.hue, art: category.art, words: category.words };
  const own = ownDecks.get().find((d) => d.id === id);
  return own && fromOwn(own);
}

/** Chosen decks that still exist and are ready to play. */
export const playable = (ids: readonly string[]): ShelfDeck[] =>
  ids.flatMap((id) => {
    const deck = findDeck(id);
    return deck && deckProblems({ name: deck.name, words: deck.words.map((w) => w.text) }).length === 0 ? [deck] : [];
  });

/** A stop with fresh words, for people who cannot decide. */
export function surpriseStop(random: () => number = Math.random): string {
  const seen = seenWords.get();
  const fresh = STOPS.filter((s) => unseenCount(s, seen) >= 10);
  const from = fresh.length > 0 ? fresh : STOPS;
  return (from[Math.floor(random() * from.length)] ?? STOPS[0]!).id;
}
