import { drawWord, type Seen } from './bag.ts';
import { wordKey, type PlayDeck, type Word } from './words.ts';

export type Verdict = 'right' | 'pass';

export type Entry = {
  word: Word;
  deckId: string;
  /** null while the word is on screen, and stays null if time ran out on it. */
  verdict: Verdict | null;
};

export type Phase = 'word' | 'flash' | 'paused' | 'over';

export type Round = {
  phase: Phase;
  decks: readonly PlayDeck[];
  entries: readonly Entry[];
  seen: Seen;
  seconds: number;
  /** Clock time when the round ends. Meaningless while paused. */
  endsAt: number;
  /** Milliseconds left, frozen at the moment of a pause. */
  left: number;
  ending: 'time' | 'words' | 'stopped' | null;
};

type Random = () => number;

function deal(round: Round, random: Random): Round {
  const shown = new Set(round.entries.map((e) => wordKey(e.word.text)));
  const draw = drawWord(round.decks, round.seen, shown, random);
  if (!draw) return { ...round, phase: 'over', ending: 'words' };
  return {
    ...round,
    phase: 'word',
    seen: draw.seen,
    entries: [...round.entries, { word: draw.word, deckId: draw.deckId, verdict: null }],
  };
}

export function startRound(
  options: { decks: readonly PlayDeck[]; seen: Seen; seconds: number; now: number },
  random: Random = Math.random,
): Round {
  const { decks, seen, seconds, now } = options;
  const blank: Round = {
    phase: 'word',
    decks,
    entries: [],
    seen,
    seconds,
    endsAt: now + seconds * 1000,
    left: seconds * 1000,
    ending: null,
  };
  return deal(blank, random);
}

export function currentEntry(round: Round): Entry | undefined {
  return round.entries[round.entries.length - 1];
}

export function timeLeft(round: Round, now: number): number {
  if (round.phase === 'paused' || round.phase === 'over') return round.left;
  return Math.max(0, round.endsAt - now);
}

/** Whole seconds to show. Reaches 0 only when the time is really gone. */
export function secondsLeft(round: Round, now: number): number {
  return Math.ceil(timeLeft(round, now) / 1000);
}

export function markWord(round: Round, verdict: Verdict, now: number): Round {
  if (round.phase !== 'word' || now >= round.endsAt) return round;
  const entries = round.entries.map((e, i) => (i === round.entries.length - 1 ? { ...e, verdict } : e));
  return { ...round, phase: 'flash', entries };
}

/** The clock is only looked at now and then, so a flash can outlast the time. No word is used up then. */
export function nextWord(round: Round, now: number, random: Random = Math.random): Round {
  const ticked = tick(round, now);
  return ticked.phase === 'flash' ? deal(ticked, random) : ticked;
}

export function tick(round: Round, now: number): Round {
  if (round.phase !== 'word' && round.phase !== 'flash') return round;
  return now >= round.endsAt ? { ...round, phase: 'over', left: 0, ending: 'time' } : round;
}

export function pauseRound(round: Round, now: number): Round {
  if (round.phase !== 'word' && round.phase !== 'flash') return round;
  return { ...round, phase: 'paused', left: Math.max(0, round.endsAt - now) };
}

export function resumeRound(round: Round, now: number, random: Random = Math.random): Round {
  if (round.phase !== 'paused') return round;
  const running: Round = { ...round, phase: 'word', endsAt: now + round.left };
  // Paused during the green or black flash: that word is already settled, so deal the next.
  return currentEntry(round)?.verdict ? nextWord({ ...running, phase: 'flash' }, now, random) : running;
}

export function stopRound(round: Round, now: number): Round {
  return round.phase === 'over' ? round : { ...round, left: timeLeft(round, now), phase: 'over', ending: 'stopped' };
}

/** After the round the group can settle an argument by switching a word over. */
export function switchVerdict(round: Round, index: number): Round {
  const entries = round.entries.map((e, i) => (i === index ? { ...e, verdict: e.verdict === 'right' ? ('pass' as const) : ('right' as const) } : e));
  return { ...round, entries };
}

export function score(round: Round): number {
  return round.entries.filter((e) => e.verdict === 'right').length;
}
