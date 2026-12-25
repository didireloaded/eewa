import { MAX_NAME_LENGTH, MAX_WORDS, readTypedWords } from '../game/words.ts';
import { HUES, type Hue } from '../theme/tokens.ts';
import { isRecord, oneOf, strings } from './read.ts';
import { saved } from './saved.ts';

export type OwnDeck = { id: string; name: string; hue: Hue; words: readonly string[] };

export function readOwnDecks(raw: unknown): OwnDeck[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((d) => {
    if (!isRecord(d) || typeof d.id !== 'string' || typeof d.name !== 'string') return [];
    const words = readTypedWords(strings(d.words).join('\n')).slice(0, MAX_WORDS);
    return [{ id: d.id, name: d.name.slice(0, MAX_NAME_LENGTH), hue: oneOf(d.hue, HUES, 'iris') as Hue, words }];
  });
}

export const ownDecks = saved<readonly OwnDeck[]>('own-decks', [], readOwnDecks);

/** Purple last, because that is the colour of the page the cards lie on. */
const ORDER: readonly Hue[] = ['sun', 'coral', 'leaf', 'sky', 'iris'];

/** An empty deck in a colour the others do not have yet, so the cards are easy to tell apart. */
export function newDeck(): OwnDeck {
  const taken = ownDecks.get().map((d) => d.hue);
  return { id: `own-${Date.now().toString(36)}`, name: '', hue: ORDER.find((h) => !taken.includes(h)) ?? 'sun', words: [] };
}

export const saveDeck = (deck: OwnDeck) =>
  ownDecks.set((all) => (all.some((d) => d.id === deck.id) ? all.map((d) => (d.id === deck.id ? deck : d)) : [...all, deck]));

export const removeDeck = (id: string) => ownDecks.set((all) => all.filter((d) => d.id !== id));
