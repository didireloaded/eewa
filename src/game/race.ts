import { TEAM_NAMES, type TeamId } from './match.ts';

export type Racer = {
  id: TeamId;
  name: string;
  /** How many stops it has driven. */
  at: number;
  /** Whether it still has its roadblock. */
  block: boolean;
};

export type Race = {
  /** The first one drives first. */
  teams: readonly [Racer, Racer];
  /** Turns played by both together. */
  played: number;
  /** The team that is up may not talk this turn. */
  blocked: boolean;
};

/** Stretches of road from Oshikango to Noordoewer. */
export const LEGS = 20;

type Named = { id: TeamId; name: string };

export function newRace(teams: readonly [Named, Named]): Race {
  const racer = ({ id, name }: Named): Racer => ({ id, name: name.trim() || TEAM_NAMES[id], at: 0, block: true });
  return { teams: [racer(teams[0]), racer(teams[1])], played: 0, blocked: false };
}

const nthUp = (race: Race): 0 | 1 => (race.played % 2 === 0 ? 0 : 1);

export const racerUp = (race: Race): Racer => race.teams[nthUp(race)];
export const racerWaiting = (race: Race): Racer => race.teams[nthUp(race) === 0 ? 1 : 0];
export const winner = (race: Race): Racer | null => race.teams.find((t) => t.at >= LEGS) ?? null;

/** The combi that is behind. Null when both stand in the same town. */
export function behind({ teams: [a, b] }: Race): Racer | null {
  return a.at === b.at ? null : a.at < b.at ? a : b;
}

const change = (race: Race, id: TeamId, to: (racer: Racer) => Racer): Race['teams'] => {
  const [a, b] = race.teams;
  return [a.id === id ? to(a) : a, b.id === id ? to(b) : b];
};

/** One stop for every passenger who got out. Then the other team is up. */
export function drive(race: Race, stops: number): Race {
  if (winner(race)) return race;
  return { teams: change(race, racerUp(race).id, (r) => ({ ...r, at: Math.min(LEGS, r.at + stops) })), played: race.played + 1, blocked: false };
}

/** Put up by the team that waits, before the turn starts. Until then it can also take it down again. */
export function toggleBlock(race: Race): Race {
  const { id, block } = racerWaiting(race);
  if (!race.blocked && !block) return race;
  return { ...race, teams: change(race, id, (r) => ({ ...r, block: race.blocked })), blocked: !race.blocked };
}

export const rematch = ({ teams: [a, b] }: Race): Race => newRace([b, a]);
