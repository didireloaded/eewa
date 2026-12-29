import { drawSip, SIPS, type Sip } from '../data/sips.ts';
import { TEAM_DARES } from '../data/team-dares.ts';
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

let shownDares: readonly string[] = [];

/** In the race of the two combis the card is for one team: the one that is behind. */
export function dealTeamSip(team: string) {
  const drawn = drawSip(shownDares, Math.random, TEAM_DARES);
  shownDares = drawn.seen;
  sip.set({ ...drawn.sip, who: team });
}
