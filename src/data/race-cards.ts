import { shelfFor, type Crowd } from './shelf.ts';
import { STOPS } from './stops.ts';
import { parseWords, type PlayDeck, type Word } from '../game/words.ts';

/**
 * The cards of Two combis. Names and slang to explain in your own words, never a sentence the
 * team has to say back. A line without a meaning borrows it from the same card on the road,
 * together with its 18+ mark. A turn takes one card from every subject.
 */
export const RACE_LIMITS = { letters: 26, words: 4, meaning: 44 } as const;

const people = [
  'Sam Nujoma', 'Hifikepunye Pohamba', 'Hage Geingob', 'Nangolo Mbumba', 'Netumbo Nandi-Ndaitwah | President, the first woman in the job', 'Saara Kuugongelwa | First woman to be prime minister', 'McHenry Venaani', 'Panduleni Itula',
  'Job Amupanda', 'Bernadus Swartbooi', 'Emma Theofelus', 'Libertina Amathila | First black Namibian woman to be a doctor', 'Monica Geingos', 'Hendrik Witbooi | Nama chief who fought German rule', 'Samuel Maharero', 'Jonker Afrikaner',
  'Mandume ya Ndemufayo', 'Hosea Kutako | Herero chief. The airport has the name', 'Frankie Fredericks', 'Christine Mboma | Sprinter, Olympic silver in Tokyo', 'Beatrice Masilingi | Sprinter, Olympic finalist in Tokyo', 'Helalia Johannes', 'Agnes Samaria', 'Johanna Benson',
  'Ananias Shikongo', 'Harry Simon', 'Paulus Moses', 'Julius Indongo | Boxer, former world champion', 'Jeremiah Nakathila | Boxer who stopped Miguel Berchelt', 'Dan Craven', 'Collin Benjamin | Footballer, then Brave Warriors coach', 'Peter Shalulile', 'Deon Hotto | Footballer, COSAFA Cup final hero of 2015',
  'Ryan Nyambe', 'Ricardo Mannetti | Footballer, then Brave Warriors coach', 'Gerhard Erasmus | Cricketer and World Cup captain', 'David Wiese | Cricketer for Namibia and South Africa', 'Ruben Trumpelmann | Cricketer, helped beat South Africa in 2025', 'JJ Smit', 'Jacques Burger', 'Percy Montgomery', 'Zenatha Coleman | Brave Gladiators star',
  'Michelle McLean', 'Behati Prinsloo', 'Dillish Mathews', 'Luis Munana | On TV in Young, Famous and African', 'Lazarus Jacobs', 'Neville Basson', 'David Ndjavera', 'N!xau | Film star with the bottle from the sky', 'Adriano Visagie',
  'Selma Kamanya', 'Gwen Lister', 'Frans Indongo', 'Harold Pupkewitz', 'Joseph Diescho', 'John Muafangejo', 'Girley Jazama', 'Big Mitch', 'Che Ulenga',
  'The Brave Warriors', 'The Brave Gladiators', 'The Welwitschias', 'Desert Jewels',
];

const music = [
  'Gazza', 'The Dogg', 'Sunny Boy | Rapper who made hikwa', 'Tate Buti', 'EES | Kwaito in German, English and Afrikaans', 'Gal Level', 'Lioness', 'Lady May', 'Sally Boss Madam', 'Big Ben', 'Jericho', 'Top Cheri', 'KP Illest', 'Oteya',
  'Lize Ehlers', 'Stefan Ludik', 'Jackson Kaujeua | Singer of The Wind of Change', 'Ras Sheehama', 'Elemotho', 'Shishani', 'Riana Nel | Singer who grew up in Windhoek', 'Juanita du Plessis', 'Shax Champion', 'DJ Vuyo',
  'PDK | The group behind Ondjema and Saka', 'One Blood | The group behind Kangaroo', 'Ndilimani | The group behind So Twapandula', 'Ongoro Nomundu | The group behind Ndjipo',
  'King Tee Dee | The Dogg\u2019s other name', 'Yeezir | Sings Wanaheda and Ila Apa', 'Ms Gideon | Sings Tiki Tak Tak', 'Stakes Boy | Sings Sempela and Okarombo', 'Young T | Sings Andiende and Fikulimwe',
  'GMP or Mshasho | Team Gazza or team The Dogg', 'Chelete | Gazza. The video passed a million views', 'Wanaheda', 'Ila Apa', 'Kana Ilonga', 'Tiki Tak Tak', 'Johnny', 'Shuna', 'Seelima', 'Koko', 'Penduka', 'Jabule',
  'Can You Feel It', 'Oshoikengaho', 'Heat It Up', 'Keengolo', 'Efenge', 'Kom\u2019tima Wange', 'Skoro Skoro', 'Untouchable', 'Tanauka', 'Omapiyano', 'Pull Up', 'Mororange',
  'Angelina', 'Watagwan', 'Andiende', 'Kangaroo', 'Pirikiti', 'Ondjema', 'Saka', 'Kom Speel', 'Chokola', 'Kuminina', 'Sundowner', 'International', 'Inotila', 'The Wind of Change',
  'Epongo', 'Ndjipo', 'So Twapandula', 'Gesondheid', 'Vader', 'Fokol Is Nex',
  'Oviritje', 'Shambo | Dance music from the north', 'Ma/gaisa', 'Kwiku', 'Kwaito', 'Amapiano', 'Nama stap', 'Langarm', 'Sokkie', 'Dibango | The dance that Sica from Namibia made', 'Tshwala Bam', 'Winning a NAMA',
];

const places = [
  'Fish River Canyon', 'Sossusvlei', 'Deadvlei', 'Dune 45 | On the road to Sossusvlei', 'Dune 7', 'Big Daddy', 'Spitzkoppe', 'Brandberg', 'White Lady', 'Twyfelfontein', 'Epupa Falls', 'Ruacana Falls | On the Kunene, by the power station', 'Popa Falls',
  'Etosha Pan', 'Waterberg', 'Hoba meteorite', 'Ombalantu baobab', 'Quiver Tree Forest', 'Skeleton Coast', 'Hardap Dam', 'Christuskirche', 'Independence Museum', 'Heroes\u2019 Acre',
  'Tintenpalast | Parliament. The name means Ink Palace', 'State House', 'Orange River', 'Solitaire', 'Ai-Ais', 'Eduard Bohlen', 'Joe\u2019s Beerhouse', 'Katutura', 'Wanaheda, the place | A part of Windhoek, and a hit song', 'Khomasdal | A part of Windhoek',
  'Hakahana, the place | A part of Windhoek that means hurry up', 'Klein Windhoek', 'Single Quarters', 'Soweto Market', 'Zoo Park', 'Post Street Mall', 'Independence Avenue', 'Wernhil', 'Goreangab Dam', 'Avis Dam',
  'UNAM', 'NUST', 'Sam Nujoma Stadium', 'Independence Stadium', 'Hosea Kutako Airport', 'Oshikango | Where the B1 starts', 'Oshakati', 'Ondangwa', 'Ongwediva', 'Eenhana', 'Outapi', 'Opuwo', 'Tsumeb', 'Grootfontein',
  'Otjiwarongo', 'Okahandja', 'Rehoboth', 'Mariental', 'Keetmanshoop', 'Gobabis', 'Tsumkwe', 'Rundu', 'Katima Mulilo', 'Zambezi River', 'Swakopmund', 'Swakopmund jetty', 'Walvis Bay', 'Mondesa', 'Kuisebmond',
  'Henties Bay', 'Langstrand', 'Sandwich Harbour', 'Cape Cross', 'Moon Landscape', 'Pink salt pans', 'Martin Luther | The old steam engine stuck near Swakop', 'Lüderitz', 'Kolmanskop', 'Oranjemund', 'Sperrgebiet', 'Toilet tree', 'Noordoewer | Where the B1 ends',
];

const food = [
  'Kapana', 'Biltong', 'Droëwors', 'Boerewors roll', 'Potjiekos', 'Vetkoek', 'Roosterkoek', 'Pap', 'Oshifima', 'Oshikundu', 'Omagungu', 'Ombidi', 'Omajowa', 'Omatangara', 'Omaere', 'Mahangu', 'Marula oil',
  'Omagongo', 'Marathon chicken | A tough village chicken', 'Mopane worms | Omagungu, dried or fried', 'Smiley', 'Ndungu | Chilli for the kapana', 'Oysters', 'Fish and chips', 'Kabeljou', 'Snoek', 'Crayfish', 'Zambezi bream', 'Dried fish', 'Braaibroodjie',
  'Melktert', 'Koeksister', 'Malva pudding', 'Apple strudel', 'Bee sting cake', 'Brötchen', 'Eisbein', 'Schnitzel', 'Landjäger', 'Kalahari truffle', '!Nara melon', 'Chakalaka', 'Atchar', 'Slap chips', 'Russian',
  'Polony', 'Sosatie', 'Omakunde', 'Oshikandela', 'Rooibos tea', 'Ginger beer', 'Tombo', 'Kashipembe', 'Game steak', 'Potato salad', 'Mielies', 'NikNaks', 'Fireball sweet', 'Hostel food', 'Bring and braai', 'Show cake', 'Cooler box',
  'Padkos | Food for the road', 'Top Score | A brand of maize meal', 'Windhoek Lager | 18+', 'Tafel Lager | The beer that began in Swakopmund | 18+',
];

const talk = [
  'Aweh', 'Eewa', 'Aaye', 'Nawa', 'Moro', 'Ongiini', 'Matisa', 'Wa lala po', 'Tangi unene', 'Okuhepa', 'Now now', 'Just now', "I'm coming", 'Sharp sharp', 'Fine fine', 'Ja nee', 'Net so', 'Vat my saam', 'Because why', 'Buy a donkey',
  'Are we together', 'Call me message', 'Stop your stories', 'Check you later', 'Hundred percent', 'Sho da | Nearly everything, from hello to well done', 'Mxm | Sucking your teeth at somebody', 'No cap',
  'Tambula | Take, and a dance that went viral', 'One Namibia, One Nation | A slogan about unity', 'Namibian House | Where nobody should feel left out',
  'Harambee | Pull together, in one direction', 'Nambia | What Trump called us at the UN, twice',
  'Eish | For surprise, pain or a high bill', 'Haibo | No way', 'Aikona | Absolutely not', 'Atata | For doubt or surprise', 'Etse | For when something shocks you', 'Yoh | Surprise or disbelief', 'Sies | Yuck', 'Siestog | Shame, poor thing',
  'Aitsa | Look at you, well done', 'Jislaaik | For a very big surprise', 'Pasop | Watch out', 'Hakahana | Hurry up, in Otjiherero', 'Mbuae | For when you are annoyed', 'Chop-chop | Quickly', 'Ekse | Hey, listen here', 'Veraa | What is up',
  'Gazie | My friend', 'Chommie | A friend', 'Cherrie | A girlfriend', 'Gooza | A lady', 'Topi | Your father', 'Grootman | An older man you respect', 'Lanie | The boss, or somebody posh', 'Laaitie | A young boy', 'Moegoe | A fool', 'Skelm | A crook',
  'Mapusa | The police', 'Oom | Uncle, or any older man', 'Tannie | Auntie, or any older woman', 'Shimaliwa | Money', 'Tiger | Ten dollars', 'Shitukutuku | A car', 'Tura | Short for Katutura', 'Lokasie | The township', 'Gramadoelas | The middle of nowhere',
  'Stoep | The veranda', 'Lapa | A thatched place to sit', 'Tekkies | Sneakers', 'Plakkies | Flip-flops', 'Skinner | To gossip', 'Kwata | To grab', 'Zula | To hustle for money', 'Tjaila | To knock off and go home', 'Swot | To study hard',
  'Druip | To fail at school', 'Klap | A slap', 'Skrik | A big fright', 'Jol | A party', 'Gees | Team spirit', 'Stout | Naughty', 'Kwaai | Very cool', 'Nxa | Very nice', 'Op daai | On that level, doing well', 'Kamastag | Supposedly',
  'Drip | Very good clothes', 'Delulu | Believing what you want to believe', 'Colleagues | The people in the comments', 'Black tax', 'Blue ticks', 'Clout chasing',
  'Voetsek | Get lost, said very rudely | 18+', 'Gatvol | Completely fed up | 18+', 'The plug',
];

const news = [
  'Fishrot', 'Kora Awards | N$23 million paid, and no show', 'SME Bank | It was for small businesses, and collapsed', 'GIPF loans | Pension money, much of it never paid back', 'Namcor | The state oil company', 'Tender', 'Tenderpreneur', 'S and T',
  'Anti-Corruption Commission', 'Grey list | For countries with too much dirty money', 'No comment', 'Red line | The vet fence between north and south', 'Land debate', 'Nationalisation', 'Miniskirt debate', 'Starlink | Satellite internet, refused in March 2026', 'Air Namibia', 'Namibia Air', 'Free university', 'Student protest',
  'Cabinet reshuffle', 'Minister fired', 'First woman president', 'Point of order', 'Sleeping in parliament', 'Parliament walkout', 'Jeans in parliament | What an MP wore in 2026', 'The mace | The staff in parliament', 'Swapo', 'PDM', 'IPC', 'LPM', 'AR', 'Election poster', 'Rally T-shirt',
  'Ink on your thumb', 'Fire in Etosha', 'Prison break', 'Flying snake', 'Dog-headed pig monster', 'Statue taken down', 'Rider statue | The horseman by the Christuskirche', 'Fairy circles | Bare rings in the grass', 'Seal harvest', 'Green hydrogen', 'Visa on arrival',
  'Chicken import ban', 'Diesel over N$30', 'Water cut off', 'Power cut', 'WhatsApp stokvel', 'Pyramid scheme', 'Anointing oil', 'Fake AI photo', 'SMS page', 'Radio phone-in', 'Time check | When a radio presenter runs out of words', 'Home Affairs', 'NaTIS | For your licence and number plates', 'NamRA queue', 'Pension queue', 'Januworry',
  'Elephant meat | Drought relief from the 2024 cull', 'Toto in the desert | Africa on repeat, on solar power', 'Mad Max | Fury Road was filmed here', 'Miss Namibia', 'Windhoek Show', 'Oktoberfest', 'Ongwediva Trade Fair', 'Marula festival | Held around March and April',
  'Olufuko', 'Herero Day', 'Gaob Festival | King\u2019s festival of the Damara', 'Wika', 'Desert Dash', 'COSAFA Cup', 'Cricket World Cup 2027', 'African Stars', 'Black Africa', 'Naked tourists | On Big Daddy, in 2024 | 18+',
];

/** For adults only, whether marked or not. Nothing explicit, nobody real. */
const love = [
  'Situationship', 'Ben 10', 'Blesser', 'Sugar mommy', 'Slay queen', 'Talking stage', 'Soft launch', 'Okamboroto | A side piece, a secret lover', 'Side piece', 'Second phone', 'One-night stand', 'Walk of shame', 'Booty call', 'Friends with benefits',
  'Dry spell', 'Quickie', 'Hickey', 'Body count', 'Dirty talk', 'Faking it', 'Bad kisser', 'Squeaky bed', 'Wrong name in bed', 'Handcuffs', 'G-string', 'Condom', 'Morning-after pill', 'Pregnancy test', 'Paternity test', 'Baby daddy', 'Drunk text', 'Sexting',
  'Thirst trap', 'Catfish | Not the one in the photos', 'Sliding into DMs', 'Blind date', 'Ghosting', 'Rebound', 'Make-up sex', 'Netflix and chill', 'Skinny dipping', 'Mile high club', 'Lap dance', 'Lipstick on the collar', 'Caught cheating', 'Toxic ex',
  'Love potion', 'Divorce party', 'Girlfriend allowance', 'Lobola refund', 'Nudes',
];

const party = [
  'Babelas | A hangover', 'Shebeen | A bar at somebody\u2019s house', 'Eveline Street', 'Binnekant Bacardi', 'Sunrising', 'Last round', 'Recovery mode', 'Koue enetjie | A cold one', 'Tequila shots', 'Beer goggles', 'Beer belly', 'Beer pong', 'Body shots',
  'Brandy and Coke', 'Jägermeister', 'Bottle store', 'Closed on Sunday | The bottle store', 'Dry January', 'Blackout', 'Bouncer', 'Kicked out', 'Fake ID', 'Breathalyser', 'Designated driver', 'Strip poker', 'Strip club', 'Spin the bottle', 'Truth or dare', 'Never have I ever',
  'Drunk uncle', 'Crying drunk', 'Drunk selfie', 'Lost shoe', 'Lost phone', 'Bush toilet', 'Vomit in the taxi', 'Happy hour', 'VIP section', 'Free drinks', 'Dutch courage', 'Regret tattoo', 'Afterparty', 'Karaoke', 'House party', 'Wedding hook-up', 'Hangover breakfast',
  'Down down', 'Cooler box thief', 'Tjaila drinks',
];

const known = new Map(STOPS.flatMap((s) => s.words.map((w) => [w.id, w] as const)));

const deck = (id: string, lines: readonly string[], grown = false): PlayDeck => ({
  id,
  words: parseWords(lines).map((w): Word => {
    const same = known.get(w.id);
    const meaning = w.meaning ?? (same?.meaning && same.meaning.length <= RACE_LIMITS.meaning ? same.meaning : undefined);
    return { id: w.id, text: w.text, ...(meaning ? { meaning } : null), ...(grown || w.grown || same?.grown ? { grown: true as const } : null) };
  }),
});

const DAY = [deck('people', people), deck('names-music', music), deck('names-places', places), deck('food', food), deck('talk', talk), deck('names-news', news)];
const NIGHT = [deck('love', love, true), deck('party', party, true)];
export const RACE_DECKS: readonly PlayDeck[] = [...DAY, ...NIGHT];

/** After dark leaves the map and the menu at home, so that a third of every turn is raw. */
const BY_DAY_ONLY = ['names-places', 'food'];

const short = (w: Word, words: number) =>
  w.text.length <= RACE_LIMITS.letters && w.text.split(' ').length <= words && (w.meaning?.length ?? 0) <= RACE_LIMITS.meaning;

/** Behind a roadblock nobody speaks, and nobody can act out a bank. These can all be acted. */
const ACTED = ['wild', 'work', 'act', 'kids', 'december', 'up-north', 'growing-up', 'farm'];

/** The cards that can ride along, for the group that plays. */
export function seatDecks(who: Crowd, hidden: readonly string[], silent: boolean): PlayDeck[] {
  const away = new Set(hidden);
  const keep = (decks: readonly PlayDeck[], fits: (word: Word) => boolean) =>
    decks.map(({ id, words }) => ({ id, words: words.filter((w) => !away.has(w.id) && fits(w)) })).filter((d) => d.words.length > 0);

  if (silent || who === 'kids') {
    const { stops } = shelfFor(who, hidden);
    return keep(who === 'adults' || who === 'family' ? stops.filter((s) => ACTED.includes(s.id)) : stops, (w) => short(w, who === 'dark' ? 4 : 3));
  }
  if (who === 'dark') return keep(RACE_DECKS.filter((d) => !BY_DAY_ONLY.includes(d.id)), () => true);
  return keep(RACE_DECKS, (w) => who === 'adults' || !w.grown);
}
