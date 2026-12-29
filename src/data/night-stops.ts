import afterDark from './decks/after-dark.ts';
import badDates from './decks/bad-dates.ts';
import badIdeas from './decks/bad-ideas.ts';
import blanket from './decks/blanket.ts';
import sidePieces from './decks/side-pieces.ts';
import tooSoon from './decks/too-soon.ts';
import type { Stop } from './stops.ts';
import { parseWords, type Word } from '../game/words.ts';
import type { ArtName } from '../theme/art.ts';
import type { Hue } from '../theme/tokens.ts';

/** Every card in these decks is for adults, marked or not. */
const raw = (lines: readonly string[]): Word[] => parseWords(lines).map((w) => ({ ...w, grown: true as const }));

const stop = (id: string, town: string, title: Stop['title'], about: string, art: ArtName, lean: number, hue: Hue, lines: readonly string[]): Stop => ({
  id, town, title, about, art, lean, hue, words: raw(lines),
});

/** The B1 at night, for After dark. The same road, north first, with only the raw decks on it. */
export const NIGHT_STOPS: readonly Stop[] = [
  stop('bad-ideas', 'Oshikango', ['Bad', 'ideas'], 'It felt like a good plan at the time.', 'tyre', -5, 'sun', badIdeas),
  stop('bad-dates', 'Tsumeb', ['Bad', 'dates'], 'First dates, last dates and the ex you keep calling.', 'microphone', 5, 'leaf', badDates),
  stop('blanket', 'Okahandja', ['Under the', 'blanket'], 'Everything that can go wrong once the light is off.', 'boombox', -4, 'iris', blanket),
  stop('after-dark', 'Eveline Street', ['After', 'dark'], 'Shots, sore heads and the taxi home at sunrise.', 'disco', 4, 'coral', afterDark),
  stop('side-pieces', 'Rehoboth', ['Side', 'pieces'], 'Two phones, one wife and no plan.', 'television', -4, 'sky', sidePieces),
  stop('too-soon', 'Mariental', ['Too', 'soon'], 'Dark humour. You will laugh, and then feel bad about it.', 'robot-red', 4, 'coral', tooSoon),
];

/** The raw decks in one, for the After dark stop that adults find on the normal road. */
export const RAW: readonly Word[] = NIGHT_STOPS.flatMap((s) => s.words);
