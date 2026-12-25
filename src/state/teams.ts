import { MAX_TEAM_NAME, ROUND_CHOICES, TEAM_IDS, TEAM_NAMES, type Match, type Team, type TeamId } from '../game/match.ts';
import { count, isRecord, oneOf } from './read.ts';
import { saved } from './saved.ts';

const isTeamId = (v: unknown): v is TeamId => TEAM_IDS.includes(v as TeamId);

export type Lineup = {
  playing: readonly TeamId[];
  names: Readonly<Record<TeamId, string>>;
  rounds: (typeof ROUND_CHOICES)[number];
};

const FIRST_LINEUP: Lineup = { playing: ['oryx', 'flamingo'], names: TEAM_NAMES, rounds: 3 };

export function readLineup(raw: unknown): Lineup {
  if (!isRecord(raw)) return FIRST_LINEUP;
  const playing = Array.isArray(raw.playing) ? TEAM_IDS.filter((id) => (raw.playing as unknown[]).includes(id)) : [];
  const typed = isRecord(raw.names) ? raw.names : {};
  const names = Object.fromEntries(
    TEAM_IDS.map((id) => [id, typeof typed[id] === 'string' ? (typed[id] as string).slice(0, MAX_TEAM_NAME) : TEAM_NAMES[id]]),
  ) as Record<TeamId, string>;
  return { playing: playing.length >= 2 ? playing : FIRST_LINEUP.playing, names, rounds: oneOf(raw.rounds, ROUND_CHOICES, 3) };
}

export function readMatch(raw: unknown): Match | null {
  if (!isRecord(raw) || !Array.isArray(raw.teams)) return null;
  const teams = raw.teams.flatMap((t): Team[] => {
    if (!isRecord(t) || !isTeamId(t.id)) return [];
    const scores = Array.isArray(t.scores) ? t.scores.map(count) : [];
    return [{ id: t.id, name: typeof t.name === 'string' && t.name ? t.name.slice(0, MAX_TEAM_NAME) : TEAM_NAMES[t.id], scores }];
  });
  if (teams.length < 2) return null;
  const played = teams.reduce((n, t) => n + t.scores.length, 0);
  return { teams, rounds: oneOf(raw.rounds, ROUND_CHOICES, 3), played };
}

/** Who is playing and what they are called, remembered for next time. */
export const lineup = saved<Lineup>('lineup', FIRST_LINEUP, readLineup);

/** The team game in progress, or null when people are just playing. */
export const match = saved<Match | null>('match', null, readMatch);
