import { wordKey, type PlayDeck, type Word } from './words.ts';

/** Deck id to the ids of words already shown, oldest first. */
export type Seen = Readonly<Record<string, readonly string[]>>;

export type Draw = { word: Word; deckId: string; seen: Seen };

export function unseenCount(deck: PlayDeck, seen: Seen): number {
  const shown = new Set(seen[deck.id] ?? []);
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
  const fresh = (deck: PlayDeck, shown: readonly string[]) => {
    const used = new Set(shown);
    return deck.words.filter((w) => !used.has(w.id) && !shownThisRound.has(wordKey(w.text)));
  };

  let options = decks.map((deck) => ({ deck, words: fresh(deck, seen[deck.id] ?? []) })).filter((o) => o.words.length > 0);
  let base = seen;

  if (options.length === 0) {
    // Every chosen deck is finished: start them over, keeping this round's words out.
    options = decks.map((deck) => ({ deck, words: fresh(deck, []) })).filter((o) => o.words.length > 0);
    if (options.length === 0) return null;
    const reset: Record<string, readonly string[]> = { ...seen };
    for (const deck of decks) {
      reset[deck.id] = deck.words.filter((w) => shownThisRound.has(wordKey(w.text))).map((w) => w.id);
    }
    base = reset;
  }

  const choice = pick(options, random);
  const word = choice && pick(choice.words, random);
  if (!choice || !word) return null;
  const id = choice.deck.id;
  return { word, deckId: id, seen: { ...base, [id]: [...(base[id] ?? []), word.id] } };
}
