import { parseWords, type PlayDeck } from '../game/words.ts';
import type { ArtName } from '../theme/art.ts';
import type { Hue } from '../theme/tokens.ts';
import act from './decks/act.ts';
import afterDark from './decks/after-dark.ts';
import coast from './decks/coast.ts';
import december from './decks/december.ts';
import diamonds from './decks/diamonds.ts';
import family from './decks/family.ts';
import farm from './decks/farm.ts';
import growingUp from './decks/growing-up.ts';
import kasi from './decks/kasi.ts';
import kids from './decks/kids.ts';
import legends from './decks/legends.ts';
import music from './decks/music.ts';
import news from './decks/news.ts';
import padkos from './decks/padkos.ts';
import places from './decks/places.ts';
import river from './decks/river.ts';
import say from './decks/say.ts';
import songs from './decks/songs.ts';
import town from './decks/town.ts';
import upNorth from './decks/up-north.ts';
import wild from './decks/wild.ts';
import work from './decks/work.ts';

export type Stop = PlayDeck & {
  town: string;
  /** The road to take when the town is not on the B1 itself. */
  turnOff?: string;
  /** One or two lines, as they are set in the big headline. */
  title: readonly [string] | readonly [string, string];
  about: string;
  art: ArtName;
  /** Degrees the sticker leans on the road. */
  lean: number;
  hue: Hue;
};

const stop = (id: string, town: string, title: Stop['title'], about: string, art: ArtName, lean: number, hue: Hue, lines: readonly string[]): Stop => ({
  id, town, title, about, art, lean, hue, words: parseWords(lines),
});

/**
 * The B1 from the Angolan border to the South African one, north first. Three
 * stops lie down another road, and sit where that road really leaves the B1.
 */
export const STOPS: readonly Stop[] = [
  stop('december', 'Oshikango', ['December'], 'Full cars, full houses and everything that has to happen before January.', 'december', -5, 'sun', december),
  stop('up-north', 'Ondangwa', ['Up', 'north'], 'Mahangu fields, oshanas and a homestead full of chickens.', 'north', 4, 'sun', upNorth),
  stop('family', 'Omuthiya', ['Family', 'matters'], 'Weddings, in-laws and the group chat that never sleeps.', 'cake', 4, 'sun', family),
  stop('wild', 'Etosha turn-off', ['Wild', 'animals'], 'Anything with legs, wings or a bad temper.', 'elephant', -3, 'sun', wild),
  stop('work', 'Tsumeb', ['Hard', 'at work'], 'Jobs you see every day, and a few you would never take.', 'helmet', -4, 'leaf', work),
  stop('act', 'Otavi', ['Act', 'it out'], 'Whole scenes to mime, no talking allowed.', 'tyre', 6, 'leaf', act),
  { ...stop('river', 'Rundu and Katima', ['River', 'life'], 'Canoes, crocodiles and fish straight off the fire.', 'hippo', -3, 'leaf', river), turnOff: 'B8' },
  stop('kids', 'Otjiwarongo', ['Small', 'ones'], 'Short, easy words for children who have just started reading.', 'wire-car', -4, 'leaf', kids),
  stop('legends', 'Okahandja', ['Legends'], 'Namibians known for medals, music or leading the country.', 'medal', 5, 'sky', legends),
  { ...stop('coast', 'Swakop and Walvis', ['At the', 'coast'], 'Fog, dunes and a jersey in December.', 'lighthouse', 4, 'sky', coast), turnOff: 'B2' },
  stop('songs', 'Wanaheda', ['Namibian', 'music'], 'Sing or hum a part of the song. They guess the song and who sings it.', 'microphone', 5, 'sky', songs),
  stop('kasi', 'Katutura', ['Kasi', 'talk'], 'Street slang, from sho da to a tiger in your pocket.', 'boombox', -4, 'sky', kasi),
  {
    ...stop('after-dark', 'Eveline Street', ['After', 'dark'], 'For adults only. Side pieces, bad dates and the morning after.', 'disco', 4, 'sky', []),
    words: parseWords(afterDark).map((w) => ({ ...w, grown: true as const })),
  },
  stop('town', 'Windhoek', ['Town', 'life'], 'Taxis, queues and the neighbour\u2019s music.', 'taxi', -4, 'sky', town),
  stop('music', 'Rehoboth', ['Music', 'and moves'], 'Dance it, hum it or play it on the air guitar.', 'concertina', 7, 'sky', music),
  stop('news', 'Kalkrand', ['Front', 'page'], 'Headlines, debates and stories the whole country argued about.', 'megaphone', -4, 'coral', news),
  stop('farm', 'Mariental', ['On the', 'farm'], 'Gates to open, goats to chase and a long wait for rain.', 'sheep', -3, 'coral', farm),
  stop('growing-up', 'Tses', ['Growing', 'up'], 'Tyre races, tuck shops and the hostel after lights out.', 'television', 3, 'coral', growingUp),
  stop('places', 'Keetmanshoop', ['Landmarks'], 'Places you have been to, or keep saying you will visit.', 'quiver-tree', 3, 'coral', places),
  { ...stop('diamonds', 'Lüderitz', ['Wind and', 'diamonds'], 'A ghost town, a stubborn wind and stones you may not pick up.', 'diamond', -4, 'coral', diamonds), turnOff: 'B4' },
  stop('padkos', 'Grünau', ['Padkos'], 'Food from the braai, the pot and the back seat.', 'padkos', -5, 'coral', padkos),
  stop('say', 'Noordoewer', ['We', 'say'], 'The way we talk, from now now to tjaila.', 'bubbles', 4, 'coral', say),
];

export const stopById = (id: string | undefined): Stop | undefined => STOPS.find((s) => s.id === id);

export const titleOf = (s: Pick<Stop, 'id' | 'title'>): string => s.title.join(' ');
