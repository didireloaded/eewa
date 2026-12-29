import { drawSip, SIPS, type Sip } from '../data/sips.ts';
import { strings } from './read.ts';
import { saved } from './saved.ts';
import { createStore } from './store.ts';

const seenSips = saved<readonly string[]>('sips', [], (raw) => strings(raw).filter((id) => SIPS.some((s) => s.id === id)));

/** The card for the group after this round. Null in every group but After dark. */
export const sip = createStore<Sip | null>(null);

export function dealSip() {
  const drawn = drawSip(seenSips.get());
  seenSips.set(drawn.seen);
  sip.set(drawn.sip);
}
