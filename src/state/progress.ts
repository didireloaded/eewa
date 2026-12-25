import type { Seen } from '../game/bag.ts';
import { isRecord, strings } from './read.ts';
import { saved } from './saved.ts';

export function readSeen(raw: unknown): Seen {
  if (!isRecord(raw)) return {};
  return Object.fromEntries(Object.entries(raw).map(([id, words]) => [id, strings(words)]));
}

/** Which words each deck has already shown. */
export const seenWords = saved<Seen>('seen', {}, readSeen);
