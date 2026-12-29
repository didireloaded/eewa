import type { Sip } from './sips.ts';

/** For the combi that is behind in After dark. The rules of `sips.ts` count here too. */
const DARES = [
  'One of you sells the whole team to the others in ten seconds',
  'Sing the hooter of a taxi, all of you, in harmony',
  'One of you says Otjiwarongo five times, fast',
  'Be a combi with no brakes until somebody says stop',
  'One of you gives a farewell speech for your driver',
  'Do the walk of shame across the room, in a line',
  'One of you begs a traffic officer for mercy',
  'Name three excuses for coming home at six in the morning',
  'One of you flirts with the nearest chair',
  'Act out a breakdown outside Mariental, without a word',
  'One of you says what your worst date ordered',
  'Sell the other team a bakkie with no engine',
  'One of you confesses a crush from school, first name only',
  'Dance with no music for ten seconds, everybody',
  'One of you does the voice you use to phone in sick',
  'Tell the other team why they are better looking',
  'One of you reads the last message you sent out loud',
  'Be the queue at Home Affairs, one hour in',
  'One of you explains your love life as a weather report',
  'Sing happy birthday to the oldest one here, as a sad song',
  'One of you imitates your mother finding out',
  'Push an invisible combi across the room',
  'One of you gives the other team advice about marriage',
  'Bark at the moon until a real dog answers, or ten seconds',
] as const;

export const TEAM_DARES: readonly Sip[] = DARES.map((dare, i) => ({ id: `team-${i}`, who: '', dare }));
