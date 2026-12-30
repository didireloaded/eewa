import { drawWord, type Seen } from './bag.ts';
import { wordKey, type PlayDeck, type Word } from './words.ts';

export const SEATS = 6;
export const TURN_SECONDS = 45;

/** Still inside, out because the team had the word, or missed: the team did not get it. */
export type Mark = 'in' | 'out' | 'missed';
export type Seat = { word: Word; deckId: string; mark: Mark };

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

function mix<T>(items: readonly T[], random: () => number): T[] {
  const left = [...items];
  return items.flatMap(() => left.splice(Math.min(left.length - 1, Math.floor(random() * left.length)), 1));
}

/** Null when there is not a single card left to show. */
export function startTurn({ decks, seen, silent, now }: Start, random: () => number = Math.random): Turn | null {
  const seats: Seat[] = [];
  const inside = new Set<string>();
  let shown = seen;
  // One from every subject before a second from any, so six songs never ride together.
  const order = mix(decks, random);
  while (seats.length < SEATS) {
    const from = order[seats.length % order.length];
    const draw = (from && drawWord([from], shown, inside, random)) ?? drawWord(decks, shown, inside, random);
    if (!draw) break;
    shown = draw.seen;
    inside.add(wordKey(draw.word.text));
    seats.push({ word: draw.word, deckId: draw.deckId, mark: 'in' });
  }
  const left = TURN_SECONDS * 1000;
  return seats.length === 0 ? null : { phase: 'talk', seats, silent, seen: shown, endsAt: now + left, left };
}

export const outCount = (turn: Turn): number => turn.seats.filter((s) => s.mark === 'out').length;
export const missedCount = (turn: Turn): number => turn.seats.filter((s) => s.mark === 'missed').length;

const timeLeft = (turn: Turn, now: number) => (turn.phase === 'talk' ? Math.max(0, turn.endsAt - now) : turn.left);

/** Whole seconds to show. Reaches 0 only when the time is really gone. */
export const turnSeconds = (turn: Turn, now: number): number => Math.ceil(timeLeft(turn, now) / 1000);

/** Right, wrong, or back in when that was a mistake. All six answered ends the turn. */
export function markSeat(turn: Turn, nth: number, mark: Mark, now: number): Turn {
  const seat = turn.seats[nth];
  if (turn.phase !== 'talk' || now >= turn.endsAt || !seat || seat.mark === mark) return turn;
  const seats = turn.seats.map((s, i) => (i === nth ? { ...s, mark } : s));
  return seats.every((s) => s.mark !== 'in') ? { ...turn, seats, phase: 'over', left: turn.endsAt - now } : { ...turn, seats };
}

export const tickTurn = (turn: Turn, now: number): Turn => (turn.phase === 'talk' && now >= turn.endsAt ? { ...turn, phase: 'over', left: 0 } : turn);

export const pauseTurn = (turn: Turn, now: number): Turn => (turn.phase === 'talk' ? { ...turn, phase: 'paused', left: timeLeft(turn, now) } : turn);

export const resumeTurn = (turn: Turn, now: number): Turn => (turn.phase === 'paused' ? { ...turn, phase: 'talk', endsAt: now + turn.left } : turn);

/** Ended from the pause. Whoever got out before it counts. */
export const stopTurn = (turn: Turn): Turn => (turn.phase === 'paused' ? { ...turn, phase: 'over' } : turn);
