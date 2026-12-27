import type { Seen } from '../game/bag.ts';
import { isRecord, strings } from './read.ts';
import { saved } from './saved.ts';

/** Words somebody wrote are counted apart, or the same word on the road would use them up. */
export const ownWordId = (deckId: string, key: string) => `${deckId}:${key}`;

/** Older versions kept one list for each deck. */
export function readSeen(raw: unknown): Seen {
  const ids = isRecord(raw)
    ? Object.entries(raw).flatMap(([deck, words]) => strings(words).map((id) => (deck.startsWith('own-') ? ownWordId(deck, id) : id)))
    : strings(raw);
  return [...new Set(ids)];
}

/** Which cards have already been shown. */
export const seenWords = saved<Seen>('seen', [], readSeen);
