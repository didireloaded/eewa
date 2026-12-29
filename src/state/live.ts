import { addScore, DECIDER_SECONDS, inDecider, teamUp } from '../game/match.ts';
import {
  markWord, nextWord, pauseRound, resumeRound, score, startRound, stopRound, tick, type Round, type Verdict,
} from '../game/round.ts';
import { playable, type ShelfDeck } from './library.ts';
import { seenWords } from './progress.ts';
import { crowdNow } from './crowd.ts';
import { settings } from './settings.ts';
import { dealSip, sip } from './sips.ts';
import { createStore } from './store.ts';
import { match } from './teams.ts';

export type Plan = {
  decks: readonly ShelfDeck[];
  /** Chosen by the app, so the ready screen says which stop it is. */
  surprise: boolean;
};

/** What is about to be played. Set before opening the play screen. */
export const plan = createStore<Plan | null>(null);

/** The round being played, kept after the whistle for the results screen. */
export const live = createStore<Round | null>(null);

export function setPlan(ids: readonly string[], surprise = false): boolean {
  const decks = playable(ids);
  if (decks.length === 0) return false;
  plan.set({ decks, surprise });
  live.set(null);
  return true;
}

function apply(change: (round: Round) => Round) {
  const before = live.get();
  if (!before) return;
  const after = change(before);
  live.set(after);
  // Saved as each word appears, so closing the app never brings a word back.
  if (after.seen !== before.seen) seenWords.set(after.seen);
  // And the points as soon as the round is over, so closing it on the results page costs a team nothing.
  if (before.phase !== 'over' && after.phase === 'over') {
    match.set((m) => (m && teamUp(m) ? { ...m, pending: score(after) } : m));
    if (crowdNow() === 'dark' && after.entries.some((e) => e.verdict)) dealSip();
  }
}

export function begin() {
  const chosen = plan.get();
  if (!chosen) return;
  const game = match.get();
  const seconds = game && inDecider(game) ? DECIDER_SECONDS : settings.get().seconds;
  const round = startRound({ decks: chosen.decks, seen: seenWords.get(), seconds, now: Date.now() });
  sip.set(null);
  live.set(round);
  seenWords.set(round.seen);
}

export const answer = (verdict: Verdict) => apply((r) => markWord(r, verdict, Date.now()));
export const advance = () => apply((r) => nextWord(r, Date.now()));
export const beat = () => apply((r) => tick(r, Date.now()));
export const pause = () => apply((r) => pauseRound(r, Date.now()));
export const resume = () => apply((r) => resumeRound(r, Date.now()));
export const finish = () => apply((r) => stopRound(r, Date.now()));

/** Hands the round's points to the team that played it, then clears the round. */
export function closeRound() {
  const round = live.get();
  if (!round) return;
  match.set((m) => (m ? addScore(m, score(round)) : m));
  live.set(null);
}
