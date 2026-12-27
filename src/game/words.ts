export type Word = {
  /** Stable across launches, so words already seen stay seen. */
  id: string;
  text: string;
  /** One plain line shown after the round, for words not everyone knows. */
  meaning?: string;
  /** Left out when a family plays. */
  grown?: true;
};

export type PlayDeck = {
  id: string;
  words: readonly Word[];
};

export const MIN_WORDS = 5;
export const MAX_WORDS = 200;
export const MAX_WORD_LENGTH = 40;
export const MAX_NAME_LENGTH = 24;

/** Letters of every alphabet count, so the click letters in ǀAes and ǁAes keep them apart. */
export function wordKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** One clean line: no hidden control characters, nothing that turns the text around, and never half an emoji at the end. */
export function tidy(raw: string, most: number): string {
  const line = raw
    .replace(/[\u00ad\u200b\u2060\ufeff]+/g, '')
    .replace(/[\p{Cc}\u200e\u200f\u202a-\u202e\u2066-\u2069]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(line).slice(0, most).join('').trim();
}

/** Forgiving on purpose: a mark typed carelessly must never let a card through to a family. The tests ask for the neat way. */
const GROWN = /\s*\|\s*18\s*\+?\s*$/;

/** Built-in decks are written as "Word" or "Word | what it means", with "| 18+" at the end of a card for adults. */
export function parseWords(lines: readonly string[]): Word[] {
  return lines.map((whole) => {
    const line = whole.replace(GROWN, '');
    const cut = line.indexOf('|');
    const text = (cut === -1 ? line : line.slice(0, cut)).trim();
    const meaning = cut === -1 ? undefined : line.slice(cut + 1).trim();
    return { id: wordKey(text), text, ...(meaning ? { meaning } : null), ...(line === whole ? null : { grown: true as const }) };
  });
}

/** Turns whatever a player types or pastes into clean words, dropping repeats. */
export function readTypedWords(input: string, existing: readonly string[] = []): string[] {
  const taken = new Set(existing.map(wordKey));
  const out: string[] = [];
  for (const raw of input.split(/[\n,;]+/)) {
    const text = tidy(raw, MAX_WORD_LENGTH);
    const key = wordKey(text);
    if (!key || taken.has(key)) continue;
    taken.add(key);
    out.push(text);
  }
  return out.slice(0, Math.max(0, MAX_WORDS - existing.length));
}

export type DeckProblem = 'name-missing' | 'too-few-words';

export function deckProblems(deck: { name: string; words: readonly string[] }): DeckProblem[] {
  const problems: DeckProblem[] = [];
  if (!deck.name.trim()) problems.push('name-missing');
  if (deck.words.length < MIN_WORDS) problems.push('too-few-words');
  return problems;
}
