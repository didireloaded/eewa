import { wordKey, type PlayDeck, type Word } from './words.ts';

/** Ids of the cards already shown. A card that is in a stop and in a category counts for both. */
export type Seen = readonly string[];

export type Draw = { word: Word; deckId: string; seen: Seen };

export function unseenCount(deck: PlayDeck, seen: Seen): number {
  const shown = new Set(seen);
  return deck.words.reduce((n, w) => n + (shown.has(w.id) ? 0 : 1), 0);
}

function pick<T>(items: readonly T[], random: () => number): T | undefined {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

/**
 * Takes the next word from one of the chosen decks. A word never comes back until
 * every word in its deck has been shown. Each deck is equally likely, so a short
 * deck is not drowned out by a long one on the same trip.
 */
export function drawWord(
  decks: readonly PlayDeck[],
  seen: Seen,
  shownThisRound: ReadonlySet<string>,
  random: () => number = Math.random,
): Draw | null {
  const fresh = (shown: Seen) => {
    const used = new Set(shown);
    return decks
      .map((deck) => ({ deck, words: deck.words.filter((w) => !used.has(w.id) && !shownThisRound.has(wordKey(w.text))) }))
      .filter((o) => o.words.length > 0);
  };

  let options = fresh(seen);
  let base = seen;

  if (options.length === 0) {
    // Every chosen deck is finished: start them over, keeping this round's words out.
    const again = new Set(decks.flatMap((deck) => deck.words.filter((w) => !shownThisRound.has(wordKey(w.text))).map((w) => w.id)));
    base = seen.filter((id) => !again.has(id));
    options = fresh(base);
  }

  const choice = pick(options, random);
  const word = choice && pick(choice.words, random);
  if (!choice || !word) return null;
  return { word, deckId: choice.deck.id, seen: [...base, word.id] };
}
