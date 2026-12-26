export const TEAM_IDS = ['oryx', 'flamingo', 'warthog', 'seal', 'lion', 'leopard', 'cheetah', 'elephant', 'rhino', 'buffalo'] as const;
export type TeamId = (typeof TEAM_IDS)[number];

export type Team = { id: TeamId; name: string; scores: readonly number[] };

export type Match = {
  teams: readonly Team[];
  /** Turns each team gets. */
  rounds: number;
  /** Turns played by everyone so far. */
  played: number;
  /** Points of a round that is over but still on the results page, where words can be switched. */
  pending?: number;
  /** One short extra round for the teams that share the lead: who plays it, and what they have scored in it so far. */
  decider?: { teams: readonly TeamId[]; scores: readonly number[] };
};

/** More than this and nobody remembers whose turn it is. */
export const MAX_TEAMS = 6;
export const ROUND_CHOICES = [1, 2, 3, 5] as const;
export const MAX_TEAM_NAME = 16;
/** Seconds each team gets in a tie-breaker, whatever the length of a normal round. */
export const DECIDER_SECONDS = 30;

export const TEAM_NAMES: Record<TeamId, string> = {
  oryx: 'Oryx',
  flamingo: 'Flamingo',
  warthog: 'Warthog',
  seal: 'Seal',
  lion: 'Lion',
  leopard: 'Leopard',
  cheetah: 'Cheetah',
  elephant: 'Elephant',
  rhino: 'Rhino',
  buffalo: 'Buffalo',
};

export function newMatch(teams: readonly { id: TeamId; name: string }[], rounds: number): Match {
  return {
    teams: teams.map((t) => ({ id: t.id, name: t.name.trim() || TEAM_NAMES[t.id], scores: [] })),
    rounds,
    played: 0,
  };
}

/** Whether the normal turns are over. A tie-breaker can still follow. */
const turnsDone = (match: Match) => match.played >= match.rounds * match.teams.length;

/** The one place that knows whose turn it is: normal turns first, then the tie-breaker if there is one. */
export function teamUp(match: Match): Team | null {
  if (!turnsDone(match)) return match.teams[match.played % match.teams.length] ?? null;
  const id = match.decider?.teams[match.decider.scores.length];
  return match.teams.find((t) => t.id === id) ?? null;
}

export const isFinished = (match: Match): boolean => teamUp(match) === null;

export const inDecider = (match: Match): boolean => turnsDone(match) && !isFinished(match);

export function roundNumber(match: Match): number {
  return Math.min(match.rounds, Math.floor(match.played / match.teams.length) + 1);
}

/** What to call the turn that is coming up. */
export const turnName = (match: Match): string =>
  inDecider(match) ? `Tie-breaker, ${DECIDER_SECONDS} seconds` : `Turn ${roundNumber(match)} of ${match.rounds}`;

export function total(team: Team): number {
  return team.scores.reduce((a, b) => a + b, 0);
}

export function addScore(match: Match, points: number): Match {
  const team = teamUp(match);
  if (!team) return match;
  if (match.decider && turnsDone(match)) {
    const { teams, rounds, played, decider } = match;
    return { teams, rounds, played, decider: { ...decider, scores: [...decider.scores, points] } };
  }
  return {
    teams: match.teams.map((t) => (t.id === team.id ? { ...t, scores: [...t.scores, points] } : t)),
    rounds: match.rounds,
    played: match.played + 1,
  };
}

/** What a team scored in the tie-breaker, or nothing if it did not play in it. */
export function deciderScore({ decider }: Match, id: TeamId): number | undefined {
  return decider?.scores[decider.teams.indexOf(id)];
}

/** One team, or the ones that share the lead. After a tie-breaker, only its own points count. */
export function leaders(match: Match): Team[] {
  const best = <T,>(list: readonly T[], points: (item: T) => number) => {
    const most = Math.max(...list.map(points));
    return list.filter((item) => points(item) === most);
  };
  const first = best(match.teams, total);
  if (!match.decider || !isFinished(match)) return first;
  return best(first.filter((t) => deciderScore(match, t.id) !== undefined), (t) => deciderScore(match, t.id) ?? 0);
}

/** Best first, for when it is over. */
export const ranked = (match: Match): Team[] =>
  [...match.teams].sort((a, b) => total(b) - total(a) || (deciderScore(match, b.id) ?? -1) - (deciderScore(match, a.id) ?? -1));

/** Gives every team that shares the lead one more short round. Without a draw there is nothing to break. */
export function startDecider(match: Match): Match {
  const tied = isFinished(match) ? leaders(match) : [];
  return tied.length < 2 ? match : { teams: match.teams, rounds: match.rounds, played: match.played, decider: { teams: tied.map((t) => t.id), scores: [] } };
}

export function rematch(match: Match): Match {
  return newMatch(match.teams, match.rounds);
}
