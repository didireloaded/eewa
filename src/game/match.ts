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
};

/** More than this and nobody remembers whose turn it is. */
export const MAX_TEAMS = 6;
export const ROUND_CHOICES = [1, 2, 3, 5] as const;
export const MAX_TEAM_NAME = 16;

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

export function isFinished(match: Match): boolean {
  return match.played >= match.rounds * match.teams.length;
}

export function teamUp(match: Match): Team | null {
  return isFinished(match) ? null : (match.teams[match.played % match.teams.length] ?? null);
}

export function roundNumber(match: Match): number {
  return Math.min(match.rounds, Math.floor(match.played / match.teams.length) + 1);
}

export function total(team: Team): number {
  return team.scores.reduce((a, b) => a + b, 0);
}

export function addScore(match: Match, points: number): Match {
  const team = teamUp(match);
  if (!team) return match;
  return {
    teams: match.teams.map((t) => (t.id === team.id ? { ...t, scores: [...t.scores, points] } : t)),
    rounds: match.rounds,
    played: match.played + 1,
  };
}

export function leaders(match: Match): Team[] {
  const best = Math.max(...match.teams.map(total));
  return match.teams.filter((t) => total(t) === best);
}

export function rematch(match: Match): Match {
  return newMatch(match.teams, match.rounds);
}
