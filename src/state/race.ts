import { seatDecks } from '../data/race-cards.ts';
import { MAX_TEAM_NAME, TEAM_IDS, TEAM_NAMES, type TeamId } from '../game/match.ts';
import { behind, drive, LEGS, racerUp, winner, type Race, type Racer } from '../game/race.ts';
import { markSeat, missedCount, outCount, pauseTurn, resumeTurn, startTurn, stopTurn, tickTurn, type Mark, type Turn } from '../game/seats.ts';
import { tidy } from '../game/words.ts';
import { crowdNow, hidden } from './crowd.ts';
import { seenWords } from './progress.ts';
import { count, flag, isRecord } from './read.ts';
import { saved } from './saved.ts';
import { dealTeamSip, sip } from './sips.ts';
import { createStore } from './store.ts';

function readRacer(raw: unknown): Racer | null {
  if (!isRecord(raw)) return null;
  const id = TEAM_IDS.find((t) => t === raw.id);
  if (!id) return null;
  const name = typeof raw.name === 'string' ? tidy(raw.name, MAX_TEAM_NAME) : '';
  return { id, name: name || TEAM_NAMES[id], at: Math.min(LEGS, count(raw.at)), block: flag(raw.block, true) };
}

export function readRace(raw: unknown): Race | null {
  if (!isRecord(raw) || !Array.isArray(raw.teams)) return null;
  const [a, b] = [readRacer(raw.teams[0]), readRacer(raw.teams[1])];
  if (!a || !b || a.id === b.id) return null;
  const played = count(raw.played);
  // Whoever put a roadblock up has none left.
  const waiting = played % 2 === 0 ? b : a;
  return { teams: [a, b], played, blocked: raw.blocked === true && !waiting.block };
}

/** The race of the two combis, or null. It has nothing to do with the match on the Teams page. */
export const race = saved<Race | null>('race', null, readRace);

/** The turn in progress, kept until the road has been seen. */
export const turn = createStore<Turn | null>(null);

/** The last stretch driven and the answers behind it, so the road can show them. */
export type Drove = { id: TeamId; from: number; to: number; right: number; wrong: number };
export const drove = createStore<Drove | null>(null);

function apply(change: (turn: Turn) => Turn) {
  const before = turn.get();
  if (!before) return;
  const after = change(before);
  turn.set(after);
  if (before.phase !== 'over' && after.phase === 'over') arrive(after);
}

/** Saved at the whistle, so closing the app costs nobody a stop. */
function arrive(done: Turn) {
  const before = race.get();
  if (!before) return;
  const up = racerUp(before);
  const after = drive(before, outCount(done));
  race.set(after);
  drove.set({ id: up.id, from: up.at, to: after.teams.find((t) => t.id === up.id)?.at ?? up.at, right: outCount(done), wrong: missedCount(done) });
  const last = behind(after);
  if (crowdNow() === 'dark' && after.played % 2 === 0 && last && !winner(after)) dealTeamSip(last.name);
}

/** False when there is no race, or no card left to show. */
export function beginTurn(): boolean {
  const now = race.get();
  const next = now && !winner(now) ? startTurn({ decks: seatDecks(crowdNow(), hidden.get(), now.blocked), seen: seenWords.get(), silent: now.blocked, now: Date.now() }) : null;
  if (!next) return false;
  sip.set(null);
  drove.set(null);
  seenWords.set(next.seen);
  turn.set(next);
  return true;
}

export const mark = (nth: number, as: Mark) => apply((t) => markSeat(t, nth, as, Date.now()));
export const beatTurn = () => apply((t) => tickTurn(t, Date.now()));
export const holdTurn = () => apply((t) => pauseTurn(t, Date.now()));
export const goOnTurn = () => apply((t) => resumeTurn(t, Date.now()));
export const endTurn = () => apply(stopTurn);

/** Left half way: nobody drives, and the same team is up with new passengers. */
export const leaveTurn = () => turn.set(null);

export function setRace(next: Race | null) {
  turn.set(null);
  drove.set(null);
  sip.set(null);
  race.set(next);
}
