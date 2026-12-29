import { drawWord, type Seen } from './bag.ts';
import { wordKey, type PlayDeck, type Word } from './words.ts';

export const SEATS = 6;
export const TURN_SECONDS = 45;

export type Seat = { word: Word; deckId: string; out: boolean };

/** One turn in the race: six passengers, all in sight at once. */
export type Turn = {
  phase: 'talk' | 'paused' | 'over';
  seats: readonly Seat[];
  /** Behind a roadblock: acting only. */
  silent: boolean;
  seen: Seen;
  /** Clock time when the turn ends. Meaningless while paused. */
  endsAt: number;
  /** Milliseconds left, frozen at the moment of a pause. */
  left: number;
};

type Start = { decks: readonly PlayDeck[]; seen: Seen; silent: boolean; now: number };

/** Null when there is not a single card left to show. */
export function startTurn({ decks, seen, silent, now }: Start, random: () => number = Math.random): Turn | null {
  const seats: Seat[] = [];
  const inside = new Set<string>();
  let shown = seen;
  while (seats.length < SEATS) {
    const draw = drawWord(decks, shown, inside, random);
    if (!draw) break;
    shown = draw.seen;
    inside.add(wordKey(draw.word.text));
    seats.push({ word: draw.word, deckId: draw.deckId, out: false });
  }
  const left = TURN_SECONDS * 1000;
  return seats.length === 0 ? null : { phase: 'talk', seats, silent, seen: shown, endsAt: now + left, left };
}

export const outCount = (turn: Turn): number => turn.seats.filter((s) => s.out).length;

const timeLeft = (turn: Turn, now: number) => (turn.phase === 'talk' ? Math.max(0, turn.endsAt - now) : turn.left);

/** Whole seconds to show. Reaches 0 only when the time is really gone. */
export const turnSeconds = (turn: Turn, now: number): number => Math.ceil(timeLeft(turn, now) / 1000);

/** Out when the team has the word, and back in when that tap was a mistake. */
export function tapSeat(turn: Turn, nth: number, now: number): Turn {
  if (turn.phase !== 'talk' || now >= turn.endsAt || !turn.seats[nth]) return turn;
  const seats = turn.seats.map((s, i) => (i === nth ? { ...s, out: !s.out } : s));
  return seats.every((s) => s.out) ? { ...turn, seats, phase: 'over', left: turn.endsAt - now } : { ...turn, seats };
}

export const tickTurn = (turn: Turn, now: number): Turn => (turn.phase === 'talk' && now >= turn.endsAt ? { ...turn, phase: 'over', left: 0 } : turn);

export const pauseTurn = (turn: Turn, now: number): Turn => (turn.phase === 'talk' ? { ...turn, phase: 'paused', left: timeLeft(turn, now) } : turn);

export const resumeTurn = (turn: Turn, now: number): Turn => (turn.phase === 'paused' ? { ...turn, phase: 'talk', endsAt: now + turn.left } : turn);

/** Ended from the pause. Whoever got out before it counts. */
export const stopTurn = (turn: Turn): Turn => (turn.phase === 'paused' ? { ...turn, phase: 'over' } : turn);
