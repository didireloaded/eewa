import { addScore, isFinished, leaders, MAX_TEAM_NAME, MAX_TEAMS, ROUND_CHOICES, TEAM_IDS, TEAM_NAMES, type Match, type Team, type TeamId } from '../game/match.ts';
import { tidy } from '../game/words.ts';
import { count, isRecord, oneOf } from './read.ts';
import { saved } from './saved.ts';

const isTeamId = (v: unknown): v is TeamId => TEAM_IDS.includes(v as TeamId);

export type Lineup = {
  /** In the order they take their turns. */
  playing: readonly TeamId[];
  names: Readonly<Record<TeamId, string>>;
  rounds: (typeof ROUND_CHOICES)[number];
};

const FIRST_LINEUP: Lineup = { playing: ['oryx', 'flamingo'], names: TEAM_NAMES, rounds: 3 };

export function readLineup(raw: unknown): Lineup {
  if (!isRecord(raw)) return FIRST_LINEUP;
  const playing = Array.isArray(raw.playing) ? [...new Set(raw.playing.filter(isTeamId))].slice(0, MAX_TEAMS) : [];
  const typed = isRecord(raw.names) ? raw.names : {};
  const names = Object.fromEntries(
    TEAM_IDS.map((id) => [id, typeof typed[id] === 'string' ? tidy(typed[id] as string, MAX_TEAM_NAME) : TEAM_NAMES[id]]),
  ) as Record<TeamId, string>;
  return { playing: playing.length >= 2 ? playing : FIRST_LINEUP.playing, names, rounds: oneOf(raw.rounds, ROUND_CHOICES, 3) };
}

/** Only for teams that really share the lead, in a match whose normal turns are over. */
function readDecider(raw: unknown, match: Match): Match['decider'] {
  if (!isRecord(raw) || !Array.isArray(raw.teams) || !Array.isArray(raw.scores) || !isFinished(match)) return undefined;
  const tied = leaders(match).map((t) => t.id);
  const teams = [...new Set(raw.teams.filter(isTeamId))].filter((id) => tied.includes(id));
  return teams.length < 2 ? undefined : { teams, scores: raw.scores.map(count).slice(0, teams.length) };
}

export function readMatch(raw: unknown): Match | null {
  if (!isRecord(raw) || !Array.isArray(raw.teams)) return null;
  const taken = new Set<TeamId>();
  const teams = raw.teams.flatMap((t): Team[] => {
    if (!isRecord(t) || !isTeamId(t.id) || taken.has(t.id)) return [];
    taken.add(t.id);
    const scores = Array.isArray(t.scores) ? t.scores.map(count) : [];
    return [{ id: t.id, name: (typeof t.name === 'string' && tidy(t.name, MAX_TEAM_NAME)) || TEAM_NAMES[t.id], scores }];
  });
  if (teams.length < 2) return null;
  const played = teams.reduce((n, t) => n + t.scores.length, 0);
  const match: Match = { teams, rounds: oneOf(raw.rounds, ROUND_CHOICES, 3), played };
  const decider = readDecider(raw.decider, match);
  if (decider) match.decider = decider;
  // The app was closed on the results page, so the last round still has to be counted.
  return typeof raw.pending === 'number' ? addScore(match, count(raw.pending)) : match;
}

/** Who is playing and what they are called, remembered for next time. */
export const lineup = saved<Lineup>('lineup', FIRST_LINEUP, readLineup);

/** The team game in progress, or null when people are just playing. */
export const match = saved<Match | null>('match', null, readMatch);
