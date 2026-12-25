export type Word = {
  /** Stable across launches, so words already seen stay seen. */
  id: string;
  text: string;
  /** One plain line shown after the round, for words not everyone knows. */
  meaning?: string;
};

export type PlayDeck = {
  id: string;
  words: readonly Word[];
};

export const MIN_WORDS = 5;
export const MAX_WORDS = 200;
export const MAX_WORD_LENGTH = 40;
export const MAX_NAME_LENGTH = 24;

export function wordKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Built-in decks are written as "Word" or "Word | what it means". */
export function parseWords(lines: readonly string[]): Word[] {
  return lines.map((line) => {
    const cut = line.indexOf('|');
    const text = (cut === -1 ? line : line.slice(0, cut)).trim();
    const meaning = cut === -1 ? undefined : line.slice(cut + 1).trim();
    return { id: wordKey(text), text, ...(meaning ? { meaning } : null) };
  });
}

/** Turns whatever a player types or pastes into clean words, dropping repeats. */
export function readTypedWords(input: string, existing: readonly string[] = []): string[] {
  const taken = new Set(existing.map(wordKey));
  const out: string[] = [];
  for (const raw of input.split(/[\n,;]+/)) {
    const text = raw.replace(/\s+/g, ' ').trim().slice(0, MAX_WORD_LENGTH).trim();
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
