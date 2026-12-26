import { STOPS } from './stops.ts';
import { wordKey, type PlayDeck, type Word } from '../game/words.ts';
import type { ArtName } from '../theme/art.ts';
import type { Hue } from '../theme/tokens.ts';

export type Category = PlayDeck & {
  /** One or two lines, as they are set in the big headline. */
  title: readonly [string] | readonly [string, string];
  art: ArtName;
  lean: number;
  hue: Hue;
};

/**
 * Local words with no written Namibian source for their meaning. They stay on
 * the road but not in a category. Take one off this list and off WORDS.md once a
 * source or a speaker has confirmed it.
 */
export const UNCONFIRMED: readonly string[] = ['Clipper', 'Block', 'Meter'];

type CategoryKey = 'slang' | 'everyday' | 'celebrities' | 'politics' | 'headlines' | 'food' | 'entertainment' | 'sports' | 'places' | 'culture';

type Choice = {
  /** Whole decks from the road. */
  decks?: readonly string[];
  /** Cards from those decks that belong elsewhere. */
  not?: readonly string[];
  /** Single cards from other decks. */
  also?: readonly string[];
};

const CHIEFS = ['Hendrik Witbooi', 'Samuel Maharero', 'Jonker Afrikaner', 'Mandume ya Ndemufayo', 'Hosea Kutako'];
const LEADERS = [
  'Sam Nujoma', 'Hifikepunye Pohamba', 'Hage Geingob', 'Nangolo Mbumba', 'Netumbo Nandi-Ndaitwah', 'Saara Kuugongelwa',
  'McHenry Venaani', 'Panduleni Itula', 'Job Amupanda', 'Bernadus Swartbooi',
  'Elijah Ngurare', 'Lucia Witbooi', 'Emma Theofelus', 'Libertina Amathila', 'Theo-Ben Gurirab', 'Nahas Angula', 'Nickey Iyambo', 'Dirk Mudge',
  'Andimba Toivo ya Toivo',
];
const TEAMS = ['The Brave Warriors', 'The Brave Gladiators', 'The Welwitschias'];
const ATHLETES = [
  'Frankie Fredericks', 'Christine Mboma', 'Beatrice Masilingi', 'Helalia Johannes', 'Agnes Samaria', 'Johanna Benson', 'Ananias Shikongo',
  'Harry Simon', 'Paulus Moses', 'Julius Indongo', 'Dan Craven', 'Collin Benjamin', 'Peter Shalulile', 'Deon Hotto', 'Ryan Nyambe',
  'Gerhard Erasmus', 'David Wiese', 'Ruben Trumpelmann', 'Zane Green',
  'Jacques Burger', 'Johan Deysel', 'Eugene Jantjies', 'Percy Montgomery', 'Trevor Dodds', 'Luketz Swartbooi', 'Tjipekapora Herunga',
  'Paulus Ambunda', 'Jeremiah Nakathila', 'Ali Nuumbembe', 'Razundara Tjikuzu', 'Ricardo Mannetti', 'Eliphas Shivute', 'Prins Tjiueza',
  'Bethuel Muzeu', 'Zenatha Coleman', 'Lovisa Mulunga', 'Tryagain Ndevelo', 'Jonas Jonas', 'Johannes Nambala', 'Lahja Ishitile', 'Alex Miller', 'Vera Looser', 'Gaby Ahrens', 'Jan Frylinck',
  'JJ Smit', 'Bernard Scholtz', 'Rudie van Vuuren',
];
const PERFORMERS = [
  'Jackson Kaujeua', 'Ras Sheehama', 'Gazza', 'The Dogg', 'Tate Buti', 'Stefan Ludik', 'Sunny Boy', 'EES', 'Gal Level', 'Lioness', 'Dillish Mathews',
  'Luis Munana', 'Lazarus Jacobs', 'Neville Basson', 'Lady May', 'Sally Boss Madam', 'Big Ben', 'Jericho', 'D-Naff', 'Top Cheri', 'KP Illest',
  'Oteya', 'Lize Ehlers', 'Adriano Visagie', 'David Ndjavera', 'N!xau',
  'Elemotho', 'Shishani', 'Juanita du Plessis', 'Riana Nel', 'Nianell', 'TeQuila', 'Ann Singer', 'Tre Van Die Kasie', 'Quido', 'Shax Champion',
  'Mapuzza', 'Rose Blvc', 'Girley Jazama', 'Big Mitch', 'Bernhardt Jantze', 'Che Ulenga', 'Perivi Katjavivi', 'Selma Kamanya', 'Jameela Uiras',
  'Johanna Swartbooi', 'Charene Labuschagne', 'DJ Vuyo',
];
/** Places that live in the decks of the three turn-offs. */
const TURN_OFF_PLACES = [
  'Rundu', 'Katima Mulilo', 'Okavango River', 'Zambezi River', 'Popa Falls', 'Bwabwata', 'Kwando River', 'Impalila', 'Divundu', 'Nkurenkuru',
  'Katima bridge', 'Toilet tree',
  'Swakopmund', 'Walvis Bay', 'Henties Bay', 'Swakopmund jetty', 'Swakopmund lighthouse', 'Walvis Bay lagoon', 'Sandwich Harbour', 'Cape Cross',
  'Dune 7', 'Moon Landscape', 'Woermannhaus', 'Kristall Galerie', 'Zeila', 'Mondesa', 'Kuisebmond', 'Narraville', 'Langstrand', 'Arandis',
  'Wlotzkasbaken', 'Pelican Point', 'The Mole', 'Bird Island', 'Pink salt pans', 'Martin Luther',
  'Lüderitz', 'Kolmanskop', 'Oranjemund', 'Sperrgebiet', 'Felsenkirche', 'Goerke Haus', 'Bogenfels', 'Diaz Point', 'Halifax Island', 'Agate Beach',
  'Pomona',
];
const TOWN_PLACES = [
  'Independence Avenue', 'Single Quarters', 'Zoo Park', 'Post Street Mall', 'Goreangab Dam', 'Soweto Market', 'Wernhil',
  'Eveline Street', 'Avis Dam', 'UNAM', 'NUST', 'Sam Nujoma Stadium',
];

/** Which cards belong where. A card may be in several, and always stays in its own deck. */
export const PICKS: Record<CategoryKey, Choice> = {
  slang: { decks: ['kasi', 'say'] },
  celebrities: { decks: ['legends'], not: [...CHIEFS, ...LEADERS, ...TEAMS] },
  politics: {
    also: [
      ...LEADERS, 'Monica Geingos', 'Point of order', 'Sleeping in parliament', 'Carried out of parliament', 'Cabinet reshuffle',
      'Election that would not end', 'Queueing all day to vote', 'Ink on your thumb', 'Election poster', 'Rally T-shirt', 'First woman president',
      'State of the nation address', 'Budget speech', 'Nationalisation', 'Land debate', 'Grey list', 'S and T', 'Tender', 'Tenderpreneur',
      'Press conference', 'No comment', 'Ribbon cutting', 'Convoy with blue lights', 'Parliament walkout', 'Politician dodging a journalist',
      'Counting the votes', 'Anti-Corruption Commission', 'Bank of Namibia', 'State House', 'Swapo', 'PDM', 'IPC', 'LPM', 'AR', 'Tintenpalast',
      'Heroes\u2019 Acre', 'Home Affairs', 'NaTIS', 'NamRA queue', 'President', 'Born-free', 'Pension queue', 'National anthem',
      'Prime Minister', 'Vice President', 'Speaker of parliament', 'The mace', 'National Council', 'Regional governor', 'Councillor', 'Mayor',
      'Swearing-in ceremony', 'Supreme Court', 'The constitution', 'Coat of arms', 'Swanu', 'UDF', 'NEFF', 'Removing the speaker',
      'Opposition benches', 'Polling station', 'Campaigning door to door', 'Kissing a baby for votes', 'Empty seats in parliament',
      'Independence Day', 'Minister fired', 'Speaker walks out', 'Free university', 'Visa on arrival', 'Jeans in parliament',
    ],
  },
  headlines: {
    also: [
      'Fishrot', 'Starlink', 'Sleeping in parliament', 'Carried out of parliament', 'Parliament walkout', 'Election that would not end',
      'First woman president', 'Fixing your own road', 'Pothole as big as a pond', 'Taxi fare going up', 'Petrol price going up', 'Student protest',
      'Miniskirt debate', 'Dress code at the mall', 'Nationalisation', 'Land debate', 'Air Namibia', 'Oil under the sea', 'Fire in Etosha',
      'Grey list', 'Fake AI photo', 'Water cut off', 'Power cut', 'Holy water for sale', 'Anointing oil', 'Prophet on a big stage', 'WhatsApp stokvel',
      'Pyramid scheme', 'Flying snake', 'Dog-headed pig monster', 'Tender', 'Tenderpreneur', 'Politician dodging a journalist', 'Counting the votes',
      'Press conference', 'No comment', 'Breaking news', 'Radio phone-in', 'SMS page', 'Beating South Africa at cricket', 'Cricket World Cup 2027',
      'Anti-Corruption Commission',
      'Speaker walks out', 'Elephant meat for drought relief', 'Naked tourists on Big Daddy', 'Tyre tracks at Sossusvlei', 'Statue taken down',
      'Rider statue', 'Toto playing in the desert', 'Free university', 'Visa on arrival', 'Chicken import ban', 'Beating Tunisia at Afcon',
      'Home game in another country', 'Green hydrogen', 'Namibia Air', 'Minister fired', 'Unpaid water bill',
      'Journalist removed from State House', 'Mad Max in the desert', 'Angelina Jolie in Swakopmund', 'Miss Universe in Windhoek',
      'Seal harvest', 'Councillor with a dictator\u2019s name', 'Fairy circles', 'Prison break', 'Stadium renovation', 'Removing the speaker',
      'Beating Banyana Banyana', 'Diesel over N$30', 'Jeans in parliament',
    ],
  },
  places: { decks: ['places'], also: [...TOWN_PLACES, ...TURN_OFF_PLACES, 'State House'] },
  food: {
    decks: ['padkos'],
    also: [
      'Oshifima', 'Oshikundu', 'Omagungu', 'Ombidi', 'Mahangu', 'Marula oil', 'Tombo', 'Braai', 'Bring and braai', 'Cooldrink', 'Watermelon', 'Potato salad',
      'Christmas lunch', 'Leftovers', 'Pumpkin', 'Mielies', 'Grapes', 'Hanging up biltong', 'Show cake', 'Fireball sweet', 'NikNaks', 'Hostel food',
      'Ice in a plastic bag',
      'Zambezi bream', 'Dried fish', 'Braaing fish on the riverbank', 'Yisima', 'Mutete', 'Water lily stew', 'Maguni', 'Kashipembe', 'Mango season',
      'Kabeljou', 'Coffee and cake', 'Bee sting cake', 'Crayfish', 'Eating crayfish with your hands', 'Snoek',
    ],
  },
  everyday: {
    decks: ['act', 'town', 'family'],
    not: [...TOWN_PLACES, 'Otjikaiva', 'Ohorokova', 'Herero Day', 'Gaob Festival', 'Okuruwo', 'Living museum'],
    also: [
      'China bag', 'Packing the car', 'Mattress on the roof', 'Full combi', 'Roadblock', 'Queue at the ATM', 'Januworry', 'Hugging everyone goodbye',
      'Arriving at a braai without meat', 'Lighting a fire in the wind', 'Braai', 'Hostel matron', 'Sent to the shop', 'Home before the lights come on',
      'Walking into the east wind', 'Stuck in soft sand with an audience', 'Sand in everything', 'No accommodation left',
    ],
  },
  entertainment: {
    decks: ['music'],
    also: [
      ...PERFORMERS, 'The Gods Must Be Crazy', 'GMP or Mshasho', 'Miss Namibia', 'Windhoek Show', 'Oktoberfest', 'Marula festival', 'Ongwediva Trade Fair',
      'Losing your phone at a festival', 'Afterparty', 'DJ', 'Comedian', 'News reader', 'Weather presenter', 'Wedding MC', 'Radio phone-in', 'Time check',
      'Mad Max in the desert', 'Miss Universe in Windhoek', 'Toto playing in the desert',
    ],
  },
  sports: {
    also: [
      ...ATHLETES, ...TEAMS, 'Referee', 'Goalkeeper', 'Arguing with the referee', 'Scoring the winning goal', 'Missing a penalty', 'Celebrating a goal',
      'Football stadium', 'Sam Nujoma Stadium', 'Football on sand', 'Barefoot football', 'Goalposts made of stones', 'Going home with the ball',
      'Beating South Africa at cricket', 'Cricket World Cup 2027', 'Vuvuzela', 'Tyre racing', 'Sack race', 'Sports day', 'Skipping rope',
      'Sandboarding down a dune', 'Riding a horse',
      'Desert Dash', 'Desert Jewels', 'Netball World Cup 2027', 'COSAFA Cup', 'African Stars', 'Black Africa', 'Blue Waters', 'Eleven Arrows',
      'Inline hockey', 'Independence Stadium', 'Windsurfing record at Lüderitz', 'Beating Tunisia at Afcon', 'Home game in another country',
      'Stadium renovation', 'Beating Banyana Banyana', 'Golf in a riverbed', 'Casting from the beach', 'Skydiving over the dunes',
    ],
  },
  culture: {
    decks: ['up-north'],
    not: ['Bullfrog', 'Border post', 'Ongwediva Trade Fair', 'Pushing a car through sand'],
    also: [
      ...CHIEFS, 'Lobola talks', 'Counting the lobola cattle', 'Two weddings', 'Wedding tent', 'Singing until sunrise', 'Family meeting', 'Black tax',
      'Ululating', 'Nama stap', 'Langarm', 'Oviritje', 'Shambo', 'Ma/gaisa', 'Church choir', 'Going to the village', 'Shaking hands with the whole family',
      'Stirring oshifima', 'Wood carver', 'Cattle herder', 'Ndota', 'Karakul sheep', 'Veldskoene',
      'Meme', 'Tate', 'Heroes\u2019 Acre',
      'Outjina', 'Omuhiva', 'Wika', 'Otjikaiva', 'Ohorokova', 'Herero Day', 'Gaob Festival', 'Okuruwo', 'Making fire with sticks',
      'Bow and arrow', 'Setting a snare', 'Drinking water from an ostrich egg', 'Owela', 'Carnival float on Independence Avenue',
      'Living museum',
      'Lusata festival', 'Masubia cultural festival', 'Hompa', 'Morokeni', 'Mpandu', 'Lumela', 'Ni itumezi', 'Wato', 'Mokoro', 'Poling a dugout canoe',
      'Ngoma', 'Ukambe', 'Ankle rattles', 'Reed skirt', 'Sitenge', 'Musisi', 'Weaving a reed mat', 'Thatching a roof', 'Carving a wooden elephant',
      'Küska',
    ],
  },
};

const held = new Set(UNCONFIRMED.map(wordKey));
/** The deck for small children repeats easy words on purpose, so it is left aside. */
const road = STOPS.filter((s) => s.id !== 'kids');
const byKey = new Map<string, Word>(road.flatMap((s) => s.words.map((w) => [w.id, w] as const)));

function collect({ decks = [], not = [], also = [] }: Choice): Word[] {
  const out = new Set([...not.map(wordKey), ...held]);
  const whole = road.filter((s) => decks.includes(s.id)).flatMap((s) => s.words);
  const single = also.flatMap((text) => byKey.get(wordKey(text)) ?? []);
  return [...new Set([...whole, ...single])].filter((w) => !out.has(w.id));
}

const category = (key: CategoryKey, title: Category['title'], art: ArtName, lean: number, hue: Hue): Category => ({
  // The road already has a stop called places.
  id: `cat-${key}`,
  title, art, lean, hue,
  words: collect(PICKS[key]),
});

export const CATEGORIES: readonly Category[] = [
  category('slang', ['Namibian', 'slang'], 'bubbles', 4, 'sun'),
  category('everyday', ['Everyday', 'Namibia'], 'taxi', -4, 'sky'),
  category('celebrities', ['Celebrities'], 'tok-cheer', 3, 'coral'),
  category('politics', ['Politics and', 'government'], 'megaphone', -4, 'leaf'),
  category('headlines', ['Scandals and', 'headlines'], 'television', 3, 'iris'),
  category('food', ['Food', 'and drinks'], 'padkos', -5, 'sun'),
  category('entertainment', ['Music and', 'entertainment'], 'boombox', 4, 'sky'),
  category('sports', ['Sports'], 'medal', 5, 'coral'),
  category('places', ['Places and', 'landmarks'], 'quiver-tree', 3, 'leaf'),
  category('culture', ['Namibian', 'culture'], 'north', 4, 'iris'),
];

export const categoryById = (id: string | undefined): Category | undefined => CATEGORIES.find((c) => c.id === id);

export const categoryName = (c: Category): string => c.title.join(' ');
