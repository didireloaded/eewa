/**
 * Goes through every screen and presses every kind of control, with a pretend phone sensor for the nodding.
 * node tests/browser/screens.mjs <folder with the browser version> [names of areas]
 */
import { launch, nap } from './chrome.mjs';
import { serve } from './serve.mjs';
import { CATEGORIES, categoryName } from '../../src/data/categories.ts';
import { shelfFor } from '../../src/data/shelf.ts';
import { NIGHT_STOPS } from '../../src/data/night-stops.ts';
import { RACE_DECKS } from '../../src/data/race-cards.ts';
import { STOPS, titleOf } from '../../src/data/stops.ts';

const [folder, ...only] = process.argv.slice(2);
const SETTINGS = { sound: false, vibration: false, sensitivity: 'normal', swapTilt: false, tapToPlay: true, seconds: 60 };
const TILTING = { ...SETTINGS, tapToPlay: false };
const UPRIGHT = { width: 390, height: 844 };
const SIDEWAYS = { width: 844, height: 390 };
const STOP_NAMES = STOPS.map(titleOf);
const OWN = { id: 'own-test', name: 'Office jokes', hue: 'leaf', words: ['The boss', 'Monday meeting', 'Free lunch', 'Printer jam', 'Load shedding'] };

/** A phone that reports how it is held. window.held is in g, with z above zero when the screen looks at the floor. iPhones send the other sign. */
const SENSOR = `;window.held={x:0,y:-1,z:0};window.side=/iPhone/.test(navigator.userAgent)?9.81:-9.81;setInterval(()=>window.dispatchEvent(new DeviceMotionEvent('devicemotion',{accelerationIncludingGravity:{x:held.x*9.81,y:held.y*9.81,z:held.z*side}})),25);`;
const HOLD = { lap: { x: 0, y: -1, z: 0 }, forehead: { x: 1, y: 0, z: 0 }, nod: { x: 0.45, y: 0, z: 0.89 }, up: { x: 0.45, y: 0, z: -0.89 } };

const same = (got, want, what = 'result') => {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what} is ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
  return String(got);
};
const store = (more = {}) => Object.fromEntries(Object.entries({ settings: SETTINGS, opened: true, adult: true, crowd: 'adults', ...more }).map(([k, v]) => [`eewa/1/${k}`, v]));
const arrive = (page, path) => page.until((want) => location.pathname === want && location.pathname, path);
const says = (page, text) => page.until((want) => document.querySelector('#root').innerText.replace(/\s+/g, ' ').toLowerCase().includes(want.toLowerCase()) && want, text);
/** The word in the round, or null during the lights and the answer splash. */
const word = () => {
  const on = [...document.querySelectorAll('[aria-label="Stop this round"]')].some((e) => e.checkVisibility());
  const names = [...document.querySelectorAll('[role=img][aria-label]')].filter((e) => e.querySelector('div') && e.checkVisibility());
  return on && document.querySelector('[aria-label^="Pause"]') ? (names.at(-1)?.getAttribute('aria-label') ?? null) : null;
};
const nextWord = (page, last) => page.until((was) => {
  const names = [...document.querySelectorAll('[role=img][aria-label]')].filter((e) => e.querySelector('div') && e.checkVisibility());
  const now = document.querySelector('[aria-label^="Pause"]') ? names.at(-1)?.getAttribute('aria-label') : null;
  return now && now !== was ? now : null;
}, last ?? null);
const scores = (page) => page.run(() => [...document.querySelectorAll('[role=listitem][aria-label*=" points"]')].map((e) => e.getAttribute('aria-label').replace(/^.*?, (?=\d+ points)/, '')));
/** A closing card puts the page back where it was, so nothing can be scrolled to until it is gone. */
/** Waits until a button can be seen whole, without scrolling. */
const inSight = (page, label) =>
  page.until((want) => {
    const r = [...document.querySelectorAll('[role=button],button')].find((e) => e.innerText.trim() === want)?.getBoundingClientRect();
    return r && r.top >= 0 && r.bottom <= innerHeight && `from ${Math.round(r.top)} to ${Math.round(r.bottom)} in a window of ${innerHeight}`;
  }, label);
const cardGone = async (page) => {
  await page.until(() => !document.querySelector('[role=dialog]'));
  await nap(400);
};
/** People read the word before they move, and the app wants to feel the phone level once before the next nod. */
const hold = async (page, how) => {
  await nap(200);
  await page.run((g) => void (window.held = g), HOLD[how]);
};

/** Types an age on the page that asks for it. */
const tellAge = async (page, years) => {
  await says(page, 'How old are you?');
  await page.press('Your age');
  await page.type(String(years));
  await page.press('Next');
};
const ground = (page) => page.run(() => getComputedStyle(document.querySelector('[aria-label="Settings"] > *') ?? document.querySelector('[aria-label="Settings"]')).backgroundColor);

const AREAS = {
  async 'Road and dock'(page, step) {
    await page.go(page.home);
    await step('the page refuses code made out of text', async () => same(await page.run(() => document.querySelector('meta[http-equiv]').content.includes('unsafe-eval')), false, "'unsafe-eval'"));
    await step('Settings and back', async () => { await page.press('Settings'); await arrive(page, '/settings'); await page.press('Back'); return arrive(page, '/'); });
    await step(`all ${STOPS.length} stops open, and back returns`, async () => {
      for (const s of STOPS) {
        await page.press(`${titleOf(s)}, ${s.town}`);
        await arrive(page, `/stop/${s.id}`);
        await says(page, s.town);
        await page.press('Back to the road');
        await arrive(page, '/');
      }
      return `${STOPS.length} opened`;
    });
    await step('every plus adds its deck', async () => {
      for (const name of STOP_NAMES) await page.press(`Add ${name} to the trip`);
      return says(page, `${STOPS.length} decks on this trip`);
    });
    await step('a check takes it off again', async () => { await page.press(`Take ${STOP_NAMES[0]} off the trip`); return says(page, `${STOPS.length - 1} decks on this trip`); });
    await step('the middle button plays the mix', async () => {
      await page.press(`Play ${STOPS.length - 1} decks`);
      await arrive(page, '/play');
      await says(page, `${STOPS.length - 1} decks mixed`);
      await page.press('Leave this round');
      return arrive(page, '/');
    });
    await step('Clear empties the trip', async () => { await page.press('Clear the trip'); return says(page, 'Surprise'); });
    await step('Surprise picks a stop', async () => {
      await page.press('Surprise stop, play it');
      await says(page, 'Surprise stop:');
      await page.press('Leave this round');
      return arrive(page, '/');
    });
    await step('dock: My decks, Teams, Rules, Road', async () => {
      for (const [label, path] of [['My decks', '/decks'], ['Teams', '/teams'], ['Rules', '/rules'], ['Road', '/']]) { await page.press(label); await arrive(page, path); }
      return 'all four';
    });
    await step('Browse by category', async () => { await page.press('Browse by category'); await arrive(page, '/categories'); await page.press('Back'); return arrive(page, '/'); });
    await step('Find a town drives there', async () => {
      await page.press('Find a town');
      await page.press('Drive to Keetmanshoop');
      return page.until(() => {
        const r = document.querySelector('a[href^="/stop/places"]').getBoundingClientRect();
        return !document.querySelector('[role=dialog]') && r.top > 0 && r.bottom < innerHeight && 'Keetmanshoop on screen';
      });
    });
    await step('Back up to the start', async () => {
      await page.press('Back up to Oshikango');
      return page.until(() => {
        const road = [...document.querySelectorAll('div')].filter((e) => e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
        return road.scrollTop < 2 && 'at the top';
      });
    });
  },

  async 'Stop pages'(page, step) {
    await page.go(`${page.home}/stop/${STOPS[0].id}`);
    for (const seconds of [30, 100, 120, 60]) await step(`${seconds} seconds`, async () => { await page.press(`${seconds} seconds`); return same((await page.saved('settings')).seconds, seconds, 'saved length'); });
    await step('plus on and off', async () => {
      await page.press(`Add ${STOP_NAMES[0]} to the trip`);
      same((await page.saved('trip')).picked, [STOPS[0].id], 'trip');
      await page.press(`Take ${STOP_NAMES[0]} off the trip`);
      return same((await page.saved('trip')).picked.length, 0, 'trip');
    });
    await step('swiping goes one stop on', async () => {
      const line = Array.from({ length: 12 }, (_, i) => ({ x: 350 - i * 26, y: 380 }));
      await page.call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [line[0]] });
      for (const point of line.slice(1)) { await page.call('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] }); await nap(12); }
      await page.call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      return arrive(page, `/stop/${STOPS[1].id}`);
    });
    await step('the swipe leaves the opening position alone', async () => {
      // Phones jump to a new contentOffset at once, also under a finger. A browser takes no notice of it, so it is read out of React.
      const from = await page.run((name) => {
        const title = document.querySelector(`h1[aria-label="${name}"]`);
        for (let part = title[Object.keys(title).find((k) => k.startsWith('__reactFiber$'))]; part; part = part.return) if (part.memoizedProps?.contentOffset) return part.memoizedProps.contentOffset.x;
      }, STOP_NAMES[1]);
      return same(from, 0, 'opening position');
    });
    await step('Play opens that stop', async () => {
      await page.press(`Play ${STOP_NAMES[1]}`);
      await arrive(page, '/play');
      await says(page, STOP_NAMES[1]);
      await page.press('Leave this round');
      return arrive(page, `/stop/${STOPS[1].id}`);
    });
    await step('a stop that does not exist goes to the road', async () => { await page.go(`${page.home}/stop/atlantis`); return arrive(page, '/'); });
  },

  async 'Categories'(page, step) {
    await page.go(`${page.home}/categories`);
    await step(`all ${CATEGORIES.length} open a round, and leaving returns`, async () => {
      for (const c of CATEGORIES) {
        await page.press(`Play ${categoryName(c)}`);
        await arrive(page, '/play');
        await says(page, categoryName(c));
        await page.press('Leave this round');
        await arrive(page, '/categories');
      }
      return `${CATEGORIES.length} opened`;
    });
    await step('every plus works, and Clear', async () => {
      for (const c of CATEGORIES) await page.press(`Add ${categoryName(c)} to the trip`);
      await says(page, `${CATEGORIES.length} decks on this trip`);
      await page.press('Clear the trip');
      return same((await page.saved('trip')).picked.length, 0, 'trip');
    });
    await step('back, opened from a link', async () => { await page.press('Back'); return arrive(page, '/'); });
  },

  async 'Own decks'(page, step) {
    const words = () => page.run(() => JSON.parse(localStorage.getItem('eewa/1/own-decks') ?? '[]').map((d) => d.words.length));
    const fill = async (index, text) => {
      await page.until((i) => {
        const box = [...document.querySelectorAll('input,textarea')].filter((e) => e.checkVisibility())[i];
        box?.focus();
        box?.select();
        return box === document.activeElement;
      }, index);
      await page.type(text);
      await nap(80);
    };
    await page.go(`${page.home}/decks`);
    await step('first deck, from the empty page', async () => { await page.press('Write a deck'); return arrive(page, '/deck/new'); });
    await step('the name is saved while typing', async () => { await fill(0, 'Office jokes'); return same((await page.saved('own-decks'))[0].name, 'Office jokes', 'saved name'); });
    for (const [label, hue] of [['Green', 'leaf'], ['Blue', 'sky'], ['Coral', 'coral'], ['Purple', 'iris'], ['Yellow', 'sun']]) await step(label, async () => { await page.press(label); return same((await page.saved('own-decks'))[0].hue, hue, 'colour'); });
    await step('Add with nothing typed says so', async () => { await page.press('Add to the deck'); return says(page, 'Type a word first'); });
    await step('words still in the box count towards playing', async () => { await fill(1, 'The boss, Tea, Free lunch, Printer jam'); await says(page, 'Needs 1 more word'); await fill(1, 'The boss, Tea, Free lunch, Printer jam, Payday'); return says(page, 'Play this deck'); });
    await step('five words, one per line and with commas', async () => { await fill(1, 'The boss\nMonday meeting, Free lunch\nPrinter jam, The boss, Tea'); await page.press('Add to the deck'); return same(await words(), [5], 'words in the deck'); });
    await step('a word twice is refused', async () => { await fill(1, 'tea'); await page.press('Add to the deck'); return says(page, '1 already in the deck'); });
    await step('take a word out and put it back', async () => {
      await page.press('Take out Tea');
      same(await words(), [4], 'words in the deck');
      await says(page, 'Needs 1 more word');
      await page.press('Put it back');
      return same(await words(), [5], 'words in the deck');
    });
    await step('words still in the box are kept when the page is hidden, and can still be changed', async () => {
      await fill(1, 'Payslip');
      const away = (state) => page.run((s) => { Object.defineProperty(document, 'visibilityState', { value: s, configurable: true }); Object.defineProperty(document, 'hidden', { value: s === 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, state);
      await away('hidden');
      same(await words(), [6], 'words while away');
      await away('visible');
      same(await words(), [5], 'words once back');
      return `box still says ${same(await page.run(() => [...document.querySelectorAll('textarea')].find((e) => e.checkVisibility()).value), 'Payslip', 'box')}`;
    });
    await step('Play takes the words in the box along', async () => {
      await page.press('Play this deck');
      await arrive(page, '/play');
      same(await words(), [6], 'words in the deck');
      await page.press('Leave this round');
      return page.until(() => location.pathname.startsWith('/deck/') && location.pathname);
    });
    await step('back to the list', async () => { await page.press('Back to my decks'); return arrive(page, '/decks'); });
    await step('the card and its pencil open the deck', async () => {
      for (const press of ['Edit Office jokes, 6 words', 'Edit Office jokes']) {
        await page.press(press);
        await page.until(() => location.pathname.startsWith('/deck/own-'));
        await page.press('Back to my decks');
        await arrive(page, '/decks');
      }
      return 'both';
    });
    await step('a deck cut below five words leaves the trip', async () => {
      await page.press('Add Office jokes to the trip');
      await says(page, '1 deck on this trip');
      await page.press('Edit Office jokes');
      for (const w of ['Tea', 'Payslip']) await page.press(`Take out ${w}`);
      await page.press('Back to my decks');
      await says(page, '1 more word to go');
      if ((await page.text()).includes('on this trip')) throw new Error('the tray still shows it');
      return says(page, 'Surprise');
    });
    await step('Delete, Keep it', async () => { await page.press('Edit Office jokes'); await page.press('Delete this deck'); await page.press('Keep it'); return same(await words(), [4], 'words in the deck'); });
    await step('Delete, Delete deck', async () => {
      await page.press('Delete this deck');
      await page.press('Delete deck');
      await arrive(page, '/decks');
      same(await words(), [], 'decks');
      return says(page, 'A deck only your people get');
    });
    await step('a deck that does not exist opens an empty one', async () => { await page.go(`${page.home}/deck/own-nothing`); return says(page, 'Nothing here yet'); });
  },

  async 'One card, two ways in'(page, step) {
    const [last] = CATEGORIES[0].words;
    const home = STOPS.find((s) => s.id !== 'kids' && s.words.includes(last));
    await step('a category leaves out what its stops have shown', async () => {
      await page.go(`${page.home}/categories`);
      await page.press(`Play ${categoryName(CATEGORIES[0])}`);
      await page.press('Start');
      return same(await nextWord(page), last.text, 'the only card left');
    });
    await step('and the stop knows it has been shown', async () => {
      const seen = new Set(await page.saved('seen'));
      const left = home.words.filter((w) => !seen.has(w.id)).length;
      await page.go(`${page.home}/stop/${home.id}`);
      return says(page, left === 0 ? 'All words seen' : left === home.words.length ? `${left} words` : `${left} ${left === 1 ? 'word' : 'words'} left`);
    });
  },

  async 'Ages and groups'(page, step) {
    const cards = (where) => page.until((at) => { const got = [...document.querySelectorAll(`[role=${at}] [aria-pressed]`)].map((e) => e.getAttribute('aria-label').split('.')[0]); return got.length > 0 && got; }, where);
    await page.go(page.home);
    await step('somebody who had the app before is asked their age once', async () => { await arrive(page, '/welcome'); return says(page, 'How old are you?'); });
    await step('nothing typed is not an age', async () => { await page.press('Next'); return says(page, 'as a number'); });
    await step('a child who had it on Adults has to choose again', async () => {
      await tellAge(page, 12);
      await says(page, 'Who is playing');
      same(await page.saved('adult'), false, 'saved');
      const got = same(await cards('main'), ['Family', 'Kids'], 'groups');
      await page.press('Family');
      await arrive(page, '/');
      return got;
    });
    await step('no word about the other groups on the road', async () => {
      await says(page, `${STOPS.length - 1} decks`);
      await page.press('Who is playing: Family');
      same(await cards('dialog'), ['Family', 'Kids'], 'groups');
      await page.press('Close');
      await cardGone(page);
      if (/after dark|18\+/i.test(await page.text())) throw new Error('the road mentions it');
      await page.go(`${page.home}/stop/after-dark`);
      return arrive(page, '/');
    });
    await step('an adult group put in by hand is not used', async () => {
      await page.run(() => localStorage.setItem('eewa/1/crowd', '"dark"'));
      await page.go(page.home);
      return arrive(page, '/welcome');
    });
    await step('Settings asks the age again', async () => {
      await page.press('Family');
      await arrive(page, '/');
      await page.press('Settings');
      await page.press('Change my age');
      await tellAge(page, 18);
      await arrive(page, '/');
      await page.press('Who is playing: Family');
      const got = same(await cards('dialog'), ['Adults', 'After dark', 'Family', 'Kids'], 'groups');
      await page.press('Adults');
      await cardGone(page);
      return got;
    });
    await step('a picked deck for adults waits until adults play again', async () => {
      await says(page, `${STOPS.length} decks`);
      await page.press('Add After dark to the trip');
      await says(page, '1 deck on this trip');
      await page.press('Who is playing: Adults');
      await page.press('Family');
      await cardGone(page);
      await says(page, 'Surprise me');
      if ((await page.text()).includes('on this trip')) throw new Error('the tray still shows it');
      return says(page, `${STOPS.length - 1} decks`);
    });
    await step('it is remembered', async () => { await page.go(page.home); await says(page, 'Pick a stop'); return `${same(await page.saved('crowd'), 'family', 'crowd')}, ${same(await page.saved('adult'), true, 'adult')}`; });
  },

  async 'After dark'(page, step) {
    await page.go(page.home);
    const light = 'rgb(255, 255, 255)';
    await step('the app is dark, with the headlights on', async () => {
      await says(page, `${NIGHT_STOPS.length} raw decks`);
      if ((await ground(page)) === light) throw new Error('the buttons are white');
      return page.until(() => document.querySelector('[data-testid=headlights]') && 'headlights');
    });
    await step(`all ${NIGHT_STOPS.length} raw stops open`, async () => {
      for (const s of NIGHT_STOPS) {
        await page.press(`${titleOf(s)}, ${s.town}`);
        await says(page, s.about);
        await page.press('Back to the road');
        await arrive(page, '/');
      }
      return `${NIGHT_STOPS.length} opened`;
    });
    await step('a round ends with sip or dare, and another one is another one', async () => {
      await page.press(`${titleOf(NIGHT_STOPS[1])}, `);
      await page.press(`Play ${titleOf(NIGHT_STOPS[1])}`);
      await page.press('Start');
      await nextWord(page);
      await page.press('Eewa, right');
      await page.press('Stop this round');
      await page.press('End and score');
      await says(page, 'Sip or dare');
      await says(page, 'water too');
      const read = () => document.querySelector('[role=status]').innerText;
      const first = await page.run(read);
      await page.press('Another sip or dare card');
      return page.until((was) => { const now = document.querySelector('[role=status]').innerText; return now !== was && now.replace(/\s+/g, ' '); }, first);
    });
    await step('Family brings the day back', async () => {
      await page.press('Back to the road');
      await page.press('Who is playing: After dark');
      await page.press('Family');
      await cardGone(page);
      await says(page, 'border to border');
      same(await page.run(() => Boolean(document.querySelector('[data-testid=headlights]'))), false, 'headlights');
      return same(await ground(page), light, 'button');
    });
  },

  async 'Kids'(page, step) {
    await page.go(page.home);
    await step('the road is short and easy', () => says(page, 'decks of easy words'));
    await step('the end of the road goes back to its own first town', async () => { await page.seek('Back up to'); return page.run(() => [...document.querySelectorAll('[role=button]')].map((e) => e.innerText.trim()).find((t) => t.startsWith('Back up'))); });
    await step('categories hold easy cards too', async () => { await page.go(`${page.home}/categories`); return says(page, 'Browse by category'); });
  },

  async 'The nodding game'(page, step) {
    const reach = async () => { await page.go(`${page.home}/welcome`); await page.press('Next'); await page.press('Family'); await says(page, 'Phone on your forehead'); await page.press('Next'); await says(page, 'Nod when'); await page.press('Next'); await says(page, 'Show Tok'); };
    await step('with the phone: nod, look up, nod is a local', async () => {
      await reach();
      await hold(page, 'lap');
      await page.press('Try it');
      for (const [word, how] of [['Kapana', 'down'], ['Omajowa', 'up'], ['Braai', 'down']]) {
        await page.until((w) => document.querySelector(`[aria-label="${w}"]`), word);
        await nap(300);
        await page.run((g) => void (window.held = g), how === 'down' ? { x: 0, y: -0.45, z: 0.89 } : { x: 0, y: -0.45, z: -0.89 });
        await says(page, 'That counts');
        await hold(page, 'lap');
      }
      return says(page, 'You nod like a local');
    });
    await step('by button, one wrong, is a tourist', async () => {
      await reach();
      await page.press('Try it');
      for (const word of ['Kapana', 'Omajowa', 'Braai']) { await page.until((w) => document.querySelector(`[aria-label="${w}"]`), word); await page.press('Nod'); }
      await says(page, 'You nod like a tourist');
      return says(page, '2 out of 3');
    });
    await step('Next goes on', async () => { await page.press('Next'); return says(page, 'Pick your animal'); });
  },

  async 'The first time'(page, step) {
    await page.go(page.home);
    await step('the opening comes first', async () => { await arrive(page, '/welcome'); return says(page, 'EEWA'); });
    await step('the steps lead to the road', async () => {
      await page.press('Next');
      await tellAge(page, 24);
      await says(page, 'Who is playing');
      await page.press('Adults');
      for (const title of ['Phone on your forehead', 'Nod when you get it', 'Show Tok your nod', 'Pick your animal']) { await says(page, title); await page.press(title.startsWith('Show') ? 'Not now' : 'Next'); }
      await says(page, 'Follow the B1');
      await page.press('Hit the road');
      return arrive(page, '/');
    });
    await step('it does not come back', async () => { await page.go(page.home); await says(page, 'Pick a stop'); return page.at(); });
    await step('Rules shows it again, and Skip leaves', async () => {
      await page.press('Rules');
      await page.press('Watch the opening again');
      await arrive(page, '/welcome');
      await page.press('Skip to the road');
      return arrive(page, '/');
    });
    await step('Skip still asks the age and who is playing', async () => {
      await page.run(() => { localStorage.removeItem('eewa/1/opened'); localStorage.removeItem('eewa/1/crowd'); localStorage.removeItem('eewa/1/adult'); });
      await page.go(page.home);
      await arrive(page, '/welcome');
      await page.press('Skip to the road');
      await tellAge(page, 24);
      await says(page, 'Who is playing');
      await page.press('Family');
      await arrive(page, '/');
      return same(await page.saved('crowd'), 'family', 'crowd');
    });
  },

  async 'Teams, a whole match'(page, step) {
    const turn = async (answers) => {
      await page.press('Start');
      let last;
      for (const a of answers) { last = await nextWord(page, last); await page.press(a); }
      await nextWord(page, last);
      await page.press('Stop this round');
      await page.press('End and score');
      await arrive(page, '/results');
    };
    await page.go(`${page.home}/teams`);
    await step('six teams at most, then two again', async () => {
      for (const name of ['Warthog', 'Lion', 'Rhino', 'Buffalo']) await page.press(`Add ${name}`);
      same((await page.saved('lineup')).playing, ['oryx', 'flamingo', 'warthog', 'lion', 'rhino', 'buffalo'], 'teams');
      await page.press('Add Cheetah');
      await says(page, '6 teams is the most');
      for (const name of ['Oryx', 'Flamingo', 'Rhino', 'Buffalo']) await page.press(`Take ${name} out`);
      return same((await page.saved('lineup')).playing.length, 2, 'teams');
    });
    await step('it takes two', async () => { await page.press('Take Warthog out'); return says(page, 'It takes two teams'); });
    await step('a name of your own', async () => {
      await page.run(() => [...document.querySelectorAll('input')].find((e) => e.getAttribute('aria-label').includes('Warthog')).select());
      await page.run(() => [...document.querySelectorAll('input')].find((e) => e.getAttribute('aria-label').includes('Warthog')).focus());
      await page.type('Ouma and co');
      return says(page, 'Start with Ouma and co');
    });
    for (const n of [3, 5, 2, 1]) await step(`${n} ${n === 1 ? 'turn' : 'turns'} each`, async () => { await page.press(`${n} ${n === 1 ? 'turn' : 'turns'}`); return same((await page.saved('lineup')).rounds, n, 'turns'); });
    await step('start: the road says who is up', async () => { await page.press('Start with'); await arrive(page, '/'); return says(page, 'Ouma and co is up'); });
    await step('End this match, Play on', async () => { await page.press('Teams'); await page.press('End this match'); await page.press('Play on'); return says(page, 'Ouma and co is up'); });
    await page.press('Pick a stop');
    await arrive(page, '/');
    await step('first turn scores two', async () => {
      await page.press(`${titleOf(STOPS[0])}, `);
      await page.press(`Play ${STOP_NAMES[0]}`);
      await page.size(844, 390);
      await turn(['Eewa, right', 'Aaye, pass', 'Eewa, right']);
      return says(page, '1 passed');
    });
    await step('the points survive closing the app on the results page', async () => {
      await page.go(`${page.home}/teams`);
      await says(page, 'Flamingo is up').catch(() => undefined);
      return `scores ${same(await scores(page), ['2 points, turns 2', '0 points'], 'scores')}`;
    });
    await step('second turn, as many right as the other team', async () => {
      await page.press('Pick a stop');
      await page.press(`${titleOf(STOPS[1])}, `);
      await page.press(`Play ${STOP_NAMES[1]}`);
      await turn(['Eewa, right', 'Aaye, pass', 'Eewa, right']);
      return says(page, 'See who won');
    });
    await step('a draw', async () => { await page.press('See who won'); await arrive(page, '/teams'); return says(page, 'draw'); });
    await step('the result can be shared as a picture', async () => {
      await page.run(() => { window.sent = 0; navigator.canShare = () => true; navigator.share = async ({ files }) => { window.sent = files[0].size; }; });
      await page.press('Share the result');
      await page.press('Share this picture');
      const size = await page.until(() => window.sent);
      if (size < 20_000) throw new Error(`only ${size} bytes`);
      await page.press('Close');
      return `${Math.round(size / 1000)} kB`;
    });
    await step('a browser that refuses to share saves the picture instead', async () => {
      // Safari refuses when drawing the picture took too long after the tap.
      await page.run(() => { navigator.share = async () => { throw new DOMException('Too late', 'NotAllowedError'); }; HTMLAnchorElement.prototype.click = function () { window.file = this.download; }; });
      await page.press('Share the result');
      await page.press('Share this picture');
      const file = await page.until(() => window.file ?? (document.body.innerText.includes('could not be shared') && 'nothing'));
      await page.run(() => void delete HTMLAnchorElement.prototype.click);
      await page.press('Close');
      return same(file, 'eewa-result.png', 'saved file');
    });
    await step('tie-breaker: 30 seconds each, then a winner', async () => {
      await page.press('Play the tie-breaker');
      await says(page, 'Tie-breaker, 30 seconds');
      for (const answers of [['Eewa, right', 'Eewa, right'], ['Aaye, pass']]) {
        await page.press('Pick a stop');
        await page.press(`${titleOf(STOPS[2])}, `);
        await page.press(`Play ${STOP_NAMES[2]}`);
        await page.press('Start');
        await nextWord(page);
        const left = Number((await page.run(() => document.querySelector('[aria-label^="Pause"]').getAttribute('aria-label'))).match(/\d+/)[0]);
        if (left > 30 || left < 25) throw new Error(`${left} seconds`);
        let last;
        for (const a of answers) { last = await nextWord(page, last); await page.press(a); }
        await nextWord(page, last);
        await page.press('Stop this round');
        await page.press('End and score');
        await arrive(page, '/results');
        await page.go(`${page.home}/teams`);
      }
      return says(page, 'Ouma and co wins');
    });
    await step('Rematch starts at nothing', async () => { await page.press('Rematch'); await arrive(page, '/'); return same((await page.saved('match')).teams.map((team) => team.scores.length), [0, 0], 'turns played'); });
    await step('End the match goes back to choosing teams', async () => { await page.press('Teams'); await page.press('End this match'); await page.press('End the match'); return says(page, 'Who plays'); });
  },

  async 'A round by tapping'(page, step) {
    await page.go(`${page.home}/stop/kasi`);
    let first;
    await step('two quick taps on Play open one round', async () => {
      const { x, y } = await page.seek('Play ');
      const before = await page.run(() => history.length);
      for (let i = 0; i < 2; i++) { await page.call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await page.call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      await arrive(page, '/play');
      await nap(500);
      return `${same((await page.run(() => history.length)) - before, 1, 'pages opened')} opened`;
    });
    await step('the lights, then a word', async () => { await page.press('Start'); first = await nextWord(page); return first; });
    await step('right and pass', async () => { await page.press('Eewa, right'); const second = await nextWord(page, first); await page.press('Aaye, pass'); first = await nextWord(page, second); return first; });
    await step('stop, and drive on to the same word', async () => { await page.press('Stop this round'); await says(page, 'Roadblock'); await page.press('Drive on'); return same(await nextWord(page), first, 'word'); });
    await step('the speed sign stops the clock too', async () => {
      await page.press('Pause.');
      const at = (await page.text()).match(/with (\d+) seconds? left/)[1];
      await nap(1600);
      return `${same((await page.text()).match(/with (\d+) seconds? left/)[1], at, 'clock')} seconds, standing still`;
    });
    await step('another app in front keeps it stopped', async () => {
      await page.press('Drive on');
      await nextWord(page);
      await page.run(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      const text = await says(page, 'Roadblock');
      await page.run(() => { delete document.visibilityState; delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
      return text;
    });
    await step('End and score', async () => { await page.press('End and score'); await arrive(page, '/results'); return says(page, '1 passed'); });
    await step('tapping a word changes nothing', async () => {
      const read = () => [...document.querySelectorAll('[role=img][aria-label]')].map((e) => e.getAttribute('aria-label')).filter((l) => /(Right|Passed)$/.test(l));
      const was = await page.run(read);
      const spot = await page.run(() => { const e = [...document.querySelectorAll('[role=img][aria-label]')].find((x) => /Passed$/.test(x.getAttribute('aria-label'))); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await page.tap(...spot);
      await nap(300);
      same(await page.run(read), was, 'answers');
      return `${was.length} answers stay`;
    });
    await step('no sip or dare outside After dark', async () => same((await page.text()).toLowerCase().includes('sip or dare'), false, 'card'));
    await step('a word put away does not come back until it is let back', async () => {
      const text = (await page.press('Never show ')).name.slice(11, -6);
      same((await page.saved('hidden')).length, 1, 'words away');
      await says(page, 'Will not come back');
      await page.press(`Let ${text} come back`);
      same((await page.saved('hidden')).length, 0, 'words away');
      await page.press(`Never show ${text} again`);
      return text;
    });
    await step('Play again', async () => { await page.press('Play again'); return arrive(page, '/play'); });
    await step('Leave, no score', async () => { await page.press('Start'); await nextWord(page); await page.press('Stop this round'); await page.press('Leave, no score'); return arrive(page, '/stop/kasi'); });
    await step('stopping the lights goes back to the start page', async () => { await page.press('Play '); await page.press('Start'); await nap(500); await page.press('Stop'); await says(page, 'Hand it to'); await page.press('Leave this round'); return arrive(page, '/stop/kasi'); });
    await step('the clock runs out and shows the results', async () => {
      await page.press('Play ');
      await page.press('Start');
      await nextWord(page);
      await page.run(() => { const now = Date.now; Date.now = () => now() + 51_000; });
      // Any of the last nine seconds will do, a busy computer can miss one of them.
      await page.until(() => [...document.querySelectorAll('[aria-label]')].some((e) => /^Pause\. [1-9] /.test(e.ariaLabel)));
      await page.until(() => location.pathname === '/results' || null).catch(() => undefined);
      return arrive(page, '/results');
    });
  },

  async 'A round by nodding'(page, step) {
    await page.go(`${page.home}/stop/kasi`);
    let now;
    await step('starts by itself on the forehead', async () => { await page.press('Play '); await says(page, 'It starts when the phone is still'); await hold(page, 'forehead'); now = await nextWord(page); return now; });
    await step('nod is right', async () => { await hold(page, 'nod'); await page.until(() => document.querySelector('[aria-label="Right"]')); await hold(page, 'forehead'); now = await nextWord(page, now); return says(page, '1 right'); });
    await step('look up passes', async () => { await hold(page, 'up'); await page.until(() => document.querySelector('[aria-label="Passed"]')); await hold(page, 'forehead'); now = await nextWord(page, now); return says(page, '1 right'); });
    await step('staying down counts once', async () => { await hold(page, 'nod'); await page.until(() => document.querySelector('[aria-label="Right"]')); now = await nextWord(page, now); await nap(1200); same(await page.run(word), now, 'word'); await hold(page, 'forehead'); return says(page, '2 right'); });
    await step('leaving', async () => { await page.press('Stop this round'); await hold(page, 'lap'); await page.press('Leave, no score'); return arrive(page, '/stop/kasi'); });
    await step('lights put out by hand stay out until the phone was lowered', async () => {
      await page.press('Play ');
      await hold(page, 'forehead');
      await page.press('Stop');
      await says(page, 'Lower the phone and lift it again');
      await nap(1500);
      same((await page.text()).includes('Lower the phone'), true, 'waiting');
      await hold(page, 'lap');
      await nap(200);
      await hold(page, 'forehead');
      return nextWord(page);
    });
    await step('practice on the rules page is silent during a round', async () => {
      await page.go(`${page.home}/rules`);
      await hold(page, 'forehead');
      await page.press('Practise with this phone');
      await nap(900);
      await hold(page, 'nod');
      await page.until(() => [...document.querySelectorAll('*')].some((e) => !e.children.length && /^eewa$/i.test(e.textContent)));
      await hold(page, 'lap');
      await page.press('Surprise stop, play it');
      await arrive(page, '/play');
      const before = await page.run(() => window.heard.length);
      for (const how of ['forehead', 'nod', 'lap', 'nod', 'lap']) { await hold(page, how); await nap(250); }
      // The start lights may beep, they belong to the round. Only an answer would come from the practice.
      const heard = (await page.run((n) => window.heard.slice(n), before)).map((src) => src.split('/').at(-1).split('.')[0]);
      same(heard.filter((name) => !['wait', 'go'].includes(name)), [], 'heard');
      return `no answer heard${heard.length ? `, only ${heard.join(', ')}` : ''}`;
    });
  },

  async 'Rules and settings'(page, step) {
    await page.go(`${page.home}/rules`);
    for (const [press, want] of [['Nod', 'Eewa'], ['Look up', 'Aaye']]) await step(press, async () => { await page.press(press); return page.until((w) => [...document.querySelectorAll('*')].some((e) => !e.children.length && e.textContent.toLowerCase() === w.toLowerCase()) && w, want); });
    await step('Set up teams', async () => { await page.press('Set up teams'); await arrive(page, '/teams'); await page.press('Rules'); return arrive(page, '/rules'); });
    await step('Change how far to tilt', async () => { await page.press('Change how far to tilt'); return arrive(page, '/settings'); });
    for (const [label, key] of [['Sounds', 'sound'], ['Vibration', 'vibration'], ['Play by tapping', 'tapToPlay'], ['Swap the tilt', 'swapTilt']]) {
      await step(label, async () => {
        const was = (await page.saved('settings'))[key];
        await page.press(label);
        same((await page.saved('settings'))[key], !was, 'after one tap');
        await page.press(label);
        return same((await page.saved('settings'))[key], was, 'after two taps');
      });
    }
    for (const label of ['Light', 'Firm', 'Normal']) await step(label, async () => { await page.press(label); return same((await page.saved('settings')).sensitivity, label.toLowerCase(), 'tilt'); });
    await step('Start all words over: Leave them, then yes', async () => {
      await page.press('Start all words over');
      await page.press('Leave them');
      same((await page.saved('seen')).length, 2, 'words shown');
      await page.press('Start all words over');
      await page.press('Start words over');
      return same((await page.saved('seen')).length, 0, 'words shown');
    });
    await step('Bring them all back', async () => { await says(page, '1 word put away'); await page.press('Bring them all back'); return same((await page.saved('hidden')).length, 0, 'words away'); });
    await step('Back', async () => { await page.press('Back'); return arrive(page, '/rules'); });
  },

  async 'Wrong addresses'(page, step) {
    await step('unknown page', async () => { await page.go(`${page.home}/swakop-pier`); await says(page, 'There is nothing on this road'); await page.press('Back to the B1'); return arrive(page, '/'); });
    await step('with the phone on its side, the way back is in sight', async () => { await page.size(SIDEWAYS.width, SIDEWAYS.height); await page.go(`${page.home}/swakop-pier`); return inSight(page, 'Back to the B1'); });
    for (const path of ['/play', '/results']) await step(`${path} with nothing to show`, async () => { await page.go(page.home + path); return arrive(page, '/'); });
  },

  async 'A screen that breaks'(page, step) {
    const broken = () => page.run(() => { window.broken = true; });
    const leave = async () => { await page.press('Back to the road'); return says(page, 'Pick a stop'); };
    await page.go(page.home);
    await step('says so instead of going blank', async () => { await broken(); await page.press(`${STOP_NAMES[0]}, `); return says(page, 'This screen stopped working'); });
    await step('with the phone on its side, the way back is in sight', async () => { await page.size(SIDEWAYS.width, SIDEWAYS.height); return inSight(page, 'Back to the road'); });
    await step('it leads to the road, also while that screen is still broken', leave);
    await step('and so does a round that breaks', async () => { await page.go(`${page.home}/stop/kasi`); await broken(); await page.press('Play '); await says(page, 'This screen stopped working'); return leave(); });
    // The browser is right to report what was broken on purpose.
    page.logs = page.logs.filter((l) => !l.includes('broken on purpose'));
    page.errors = page.errors.filter((e) => !e.includes('broken on purpose'));
  },

  async 'Every width of the trip tray'(page, step) {
    for (const width of [320, 360, 375, 390]) {
      await step(`${width} wide, one to three decks`, async () => {
        await page.size(width, 740);
        await page.go(`${page.home}/categories`);
        const cut = [];
        for (const picked of [1, 2, 3]) {
          await page.press('Add ');
          await says(page, `${picked} deck`);
          cut.push(...(await page.run(() => [...document.querySelectorAll('[role=navigation] div')].filter((e) => !e.children.length && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent))));
        }
        await page.press('Clear the trip');
        same(cut, [], 'cut off');
        return 'every line whole';
      });
    }
  },

  async 'A full phone'(page, step) {
    await page.go(page.home);
    const full = (on) => page.run((yes) => { window.full = yes; }, on);
    await step('silent while saving works', async () => same((await page.text()).includes('not saving'), false, 'notice'));
    await step('says so, and the switch still works', async () => { await page.press('Settings'); await full(true); const was = (await page.press('Vibration')).checked; await says(page, 'This phone is not saving'); return `${was} to ${(await page.seek('Vibration')).checked}`; });
    await step('gone after the next save that works', async () => { await full(false); await page.press('Vibration'); await page.until(() => !document.querySelector('#root').innerText.includes('not saving')); return 'gone'; });
  },

  async 'Saving switched off'(page, step) {
    await page.go(page.home);
    await step('opens like the first time', async () => { await page.press('Next'); await tellAge(page, 30); await page.press('Adults'); await page.press('Skip'); return says(page, 'Pick a stop'); });
    await step('the road says so', () => says(page, 'This phone is not saving'));
    await step('a round counts all the same', async () => {
      await page.press('Settings');
      await page.press('Play by tapping');
      await page.press('Back');
      await page.press('Surprise stop');
      await page.press('Start');
      await nextWord(page);
      await page.press('Eewa, right');
      await nextWord(page);
      await page.press('Stop this round');
      await page.press('End and score');
      await arrive(page, '/results');
      return says(page, '1 right');
    });
  },

  async 'Keyboard'(page, step) {
    await page.go(`${page.home}/stop/wild`);
    await step('arrows walk between stops', async () => { await page.key('ArrowRight'); const i = STOPS.findIndex((s) => s.id === 'wild'); await arrive(page, `/stop/${STOPS[i + 1].id}`); await nap(500); await page.key('ArrowLeft'); return arrive(page, '/stop/wild'); });
    await step('Tab reaches everything, each with a ring', async () => {
      const seen = [];
      for (let i = 0; i < 20; i++) {
        await page.key('Tab', 'Tab', 9);
        const at = await page.run(() => { const e = document.activeElement; return e === document.body ? null : { name: e.getAttribute('aria-label') ?? e.innerText, ring: getComputedStyle(e).outlineStyle }; });
        if (!at || seen.some((s) => s.name === at.name)) break;
        seen.push(at);
      }
      same(seen.filter((s) => s.ring === 'none').map((s) => s.name), [], 'without a ring');
      return `${seen.length}: ${seen.map((s) => s.name).join(', ')}`;
    });
    await step('Enter on Play, Enter on Start, arrows answer', async () => {
      const press = async (label) => { await page.until((l) => { const e = [...document.querySelectorAll('[role=button],button')].find((b) => !b.matches('[aria-disabled=true],:disabled') && (b.getAttribute('aria-label') ?? b.innerText).startsWith(l) && b.checkVisibility()); e?.focus(); return Boolean(e); }, label); await page.key('Enter', 'Enter', 13); };
      await press('Play ');
      await arrive(page, '/play');
      await press('Start');
      const first = await nextWord(page);
      await page.key('ArrowDown');
      const second = await nextWord(page, first);
      await page.key('ArrowUp');
      await nextWord(page, second);
      await page.key('p');
      await says(page, 'Roadblock');
      await press('End and score');
      await arrive(page, '/results');
      return says(page, '1 passed');
    });
    await step('Escape closes a question', async () => {
      await page.go(`${page.home}/settings`);
      await page.press('Start all words over');
      await page.until(() => document.activeElement.innerText.trim() === 'Leave them' && document.querySelector('[role=dialog][aria-label]'));
      await page.key('Escape', 'Escape', 27);
      await page.until(() => !document.querySelector('[role=dialog]'));
      return 'opens on the safe button, closes';
    });
  },

  async 'Movement'(page, step) {
    const count = () => page.run(() => { const all = document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity); const run = all.filter((a) => a.playState === 'running'); return { running: run.length, here: run.filter((a) => a.effect.target.checkVisibility()).length, held: all.length - run.length }; });
    for (const path of ['/', '/stop/december', '/categories', '/decks', '/teams', '/rules']) await step(`something moves on ${path}`, async () => { await page.go(page.home + path); const { here } = await count(); if (here < 1) throw new Error('nothing moves'); return `${here} loops`; });
    await step('pages behind a round stand still', async () => {
      await page.go(page.home);
      await page.press(`${titleOf(STOPS[4])}, `);
      await page.press(`Play ${STOP_NAMES[4]}`);
      await says(page, 'Hand it to');
      await nap(700);
      const { running, here, held } = await count();
      const own = await page.run(() => { const top = [...document.querySelectorAll('[aria-label="Leave this round"]')].at(-1); let box = top; while (box.parentElement && box.getBoundingClientRect().height < innerHeight) box = box.parentElement; return document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity && a.playState === 'running' && box.contains(a.effect.target)).length; });
      same(running, own, 'loops running anywhere');
      return `${here} on the round, ${held} held behind it`;
    });
  },

  async 'Movement switched off'(page, step) {
    for (const path of ['/', '/stop/december', '/categories', '/teams', '/rules']) await step(`nothing loops on ${path}`, async () => { await page.go(page.home + path); return `${same(await page.run(() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).length), 0, 'loops')} loops`; });
    await step('the combi still follows the road', async () => { await page.go(page.home); await page.press(`${titleOf(STOPS[9])}, `); return arrive(page, `/stop/${STOPS[9].id}`); });
  },

  async 'Sound'(page, step) {
    await page.go(`${page.home}/stop/kasi`);
    await step('lights and answers are heard', async () => {
      await page.press('Play ');
      await page.press('Start');
      const first = await nextWord(page);
      await page.press('Eewa, right');
      await nextWord(page, first);
      const plays = await page.run(() => ({ asked: window.plays ?? 0, refused: window.refused ?? [] }));
      same(plays.refused, [], 'refused');
      if (plays.asked < 2) throw new Error(`only ${plays.asked} sounds`);
      return `${plays.asked} played`;
    });
  },

  async 'Names on the road'(page, step) {
    const look = () => {
      const wrong = [];
      for (const link of document.querySelectorAll('a[href^="/stop/"]')) {
        const button = link.parentElement.querySelector('button,[role=button]').getBoundingClientRect();
        for (const e of link.querySelectorAll('div,span')) {
          // The titles are measured by the app itself, and their line boxes are taller than the letters.
          if (e.children.length || !e.textContent.trim() || !/Figtree/.test(getComputedStyle(e).fontFamily)) continue;
          if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 3) wrong.push(`${e.textContent} is cut off`);
          const range = document.createRange();
          range.selectNodeContents(e);
          for (const r of range.getClientRects()) if (r.right > button.left && r.left < button.right && r.bottom > button.top + 1 && r.top < button.bottom - 1) wrong.push(`${e.textContent} is under the button`);
        }
      }
      return wrong;
    };
    await page.go(page.home);
    for (const width of [320, 344, 360, 375, 390, 402, 412, 430, 768]) {
      await step(`${width} wide`, async () => {
        await page.size(width, 800);
        const wrong = [];
        for (const played of [0, 1, -1, 500]) {
          await page.run((seen) => localStorage.setItem('eewa/1/seen', JSON.stringify(seen)), STOPS.flatMap((s) => s.words.slice(0, played).map((w) => w.id)));
          await page.go(page.home);
          wrong.push(...(await page.run(look)));
        }
        return same(wrong, [], 'wrong') || 'all names whole and clear of the button';
      });
    }
  },

  async 'Two combis'(page, step) {
    const passengers = () => page.run(() => [...document.querySelectorAll('[aria-label^="Let "]')].filter((e) => e.checkVisibility()).map((e) => e.getAttribute('aria-label').split('. ')[0]));
    const begin = async () => { await page.press('Show the passengers'); await page.until(() => document.querySelector('[aria-label^="Let "]')); };
    const letOut = async (n) => { for (const name of (await passengers()).slice(0, n)) await page.press(name); };
    /** One whole turn, back on the road at the end. */
    const drive = async (n) => {
      await begin();
      await letOut(n);
      if (n < 6) { await page.press('Stop this turn'); await page.press(`End the turn with ${n} out`); }
      await page.until(() => document.querySelector('[aria-label="Where they are"]'));
    };
    const at = async () => (await page.saved('race')).teams.map((t) => t.at);
    const before = { match: null, lineup: null };
    await page.go(`${page.home}/teams`);
    await step('the only way in is the card on Teams', async () => { before.lineup = await page.saved('lineup'); await page.press('Two combis'); await arrive(page, '/race'); return says(page, 'First combi in Noordoewer wins'); });
    await step('a tap changes the animal, never into the other team', async () => {
      await page.press('Oryx drives first');
      await page.seek('Warthog drives first');
      for (let i = 0; i < 8; i++) await page.press((await page.run(() => document.querySelector('[aria-label*="drives first"]').getAttribute('aria-label'))));
      return (await page.seek('Oryx drives first')).name;
    });
    await step('the start line', async () => { await page.press('To the start line'); await says(page, 'Both combis stand in Oshikango'); return same(await at(), [0, 0], 'stops'); });
    await step('six passengers, and a tap that was a mistake can be taken back', async () => {
      await begin();
      const names = await passengers();
      same(names.length, 6, 'passengers');
      await page.press(names[0]);
      await says(page, 'Right 1');
      await page.press(names[0].replace(/^Let (.*) out$/, 'Put $1 back in'));
      return says(page, 'Right 0');
    });
    await step('stickers that are still falling never cover the X', async () => {
      await page.press('Stop this turn');
      await page.press('Leave, nobody drives');
      await arrive(page, '/teams');
      await page.press('Two combis. Oryx against Flamingo');
      const { x, y } = await page.seek('Show the passengers');
      await page.tap(x, y);
      // Every place a sticker passes on its way down, for the whole fall.
      const hits = await page.run(async () => {
        const seen = new Set();
        for (const start = performance.now(); performance.now() - start < 600; await new Promise(requestAnimationFrame)) {
          const stop = document.querySelector('[aria-label="Stop this turn"]');
          if (!stop) continue;
          const r = stop.getBoundingClientRect();
          seen.add(document.elementFromPoint(r.x + r.width * 0.8, r.y + r.height / 2)?.closest('[role=button]')?.getAttribute('aria-label'));
        }
        return [...seen];
      });
      return same(hits, ['Stop this turn'], 'what a tap on the X hits');
    });
    await step('a pause hides the words and stops the clock', async () => {
      await page.press('Pause. ');
      const text = await page.until(() => document.querySelector('[role=dialog]')?.innerText);
      same((await passengers()).length, 0, 'words in sight');
      await nap(1200);
      same(await page.run(() => document.querySelector('[role=dialog]').innerText), text, 'clock');
      await page.press('Drive on');
      return page.until(() => document.querySelectorAll('[aria-label^="Let "]').length === 6 && 'the same six');
    });
    await step('number keys let them out too', async () => { await page.key('1', 'Digit1', 49); await page.key('4', 'Digit4', 52); return says(page, 'Right 2'); });
    await step('a swipe right is wrong, one to the left is right, and a small nudge is nothing', async () => {
      const swipe = async (label, by) => {
        const { x, y } = await page.seek(label);
        const touch = (type, at) => page.call('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: at, y }] });
        await touch('touchStart', x);
        for (let i = 1; i <= 8; i++) { await touch('touchMove', x + (by * i) / 8); await nap(25); }
        await nap(120);
        await touch('touchEnd');
        await nap(400);
      };
      const [a, b] = await passengers();
      await swipe(a, 40);
      await says(page, 'Wrong 0');
      await swipe(a, 130);
      await says(page, 'Wrong 1');
      await says(page, 'Right 2');
      await swipe(b, -130);
      await says(page, 'Right 3');
      await says(page, 'Wrong 1');
      await page.press(b.replace(/^Let (.*) out$/, 'Put $1 back in'));
      return says(page, 'Right 2');
    });
    await step('the arrow keys answer the passenger with the focus', async () => {
      const [a] = await passengers();
      await page.run((want) => [...document.querySelectorAll('[role=button]')].find((e) => e.getAttribute('aria-label')?.startsWith(want)).focus(), a);
      await page.key('ArrowRight', 'ArrowRight', 39);
      return says(page, 'Wrong 2');
    });
    await step('ended early: two stops', async () => {
      await page.press('Stop this turn');
      await page.press('End the turn with 2 out');
      await says(page, '2 stops south');
      await says(page, '2 right, 2 wrong');
      await says(page, 'Flamingo, one of you takes the phone');
      return same(await at(), [2, 0], 'stops');
    });
    await step('a roadblock goes up, comes down, and works once', async () => {
      await page.press('Oryx: put up a roadblock');
      await page.press('Take the roadblock down');
      await page.press('Oryx: put up a roadblock');
      await says(page, 'may not talk this turn');
      await begin();
      await says(page, 'do not say a word');
      await letOut(6);
      await page.until(() => document.querySelector('[aria-label="Where they are"]'));
      await drive(0);
      await says(page, 'Nobody out');
      const { teams } = await page.saved('race');
      same(teams.map((t) => t.block), [false, true], 'roadblocks left');
      return same(await page.run(() => document.body.innerText.includes('Oryx: put up')), false, 'a second one for the Oryx');
    });
    await step('leaving in the middle of a turn costs nothing, and the race waits', async () => {
      await begin();
      await letOut(3);
      await page.press('Stop this turn');
      await page.press('Leave, nobody drives');
      await arrive(page, '/teams');
      same(await at(), [2, 6], 'stops');
      await page.press('Two combis. Oryx against Flamingo');
      return says(page, 'Flamingo is up');
    });
    await step('and it is still there after closing the app', async () => { await page.go(`${page.home}/race`); await says(page, 'Your race is where you left it'); return same(await at(), [2, 6], 'stops'); });
    await step('End this race asks first', async () => { await page.press('End this race'); await page.press('Race on'); await cardGone(page); return same(await at(), [2, 6], 'stops'); });
    await step('first in Noordoewer wins, and the combi really stands there', async () => {
      await drive(6);
      await drive(1);
      await drive(6);
      await drive(1);
      await drive(2);
      await says(page, 'Flamingo wins');
      same(await at(), [4, 20], 'stops');
      return page.until(() => {
        const drawn = document.querySelector('[data-testid="van-flamingo"]');
        const van = drawn.getBoundingClientRect();
        const name = [...drawn.parentElement.querySelectorAll('div')].find((e) => e.childElementCount === 0 && e.textContent === 'Noordoewer').getBoundingClientRect();
        return Math.abs(van.x + van.width / 2 - name.right) < 60 && Math.abs(van.bottom - name.top) < 60 && 'parked beside the name';
      });
    });
    await step('again, the other one first', async () => { await page.press('Race again'); await says(page, 'Flamingo starts'); return same(await at(), [0, 0], 'stops'); });
    await step('ending it goes back to the choice of teams', async () => { await page.press('End this race'); await page.press('End the race'); await says(page, 'To the start line'); return same(await page.saved('race'), null, 'race'); });
    await step('the first game noticed nothing', async () => {
      same(await page.saved('match') ?? null, null, 'match');
      same(await page.saved('lineup'), before.lineup, 'teams');
      await page.press('Back');
      await arrive(page, '/teams');
      await page.press('Start with Oryx');
      await arrive(page, '/');
      return says(page, 'Oryx is up');
    });
  },

  async 'Two combis, the clock'(page, step) {
    await page.go(`${page.home}/race`);
    await page.press('To the start line');
    await step('45 seconds, then the whistle, and the stops are saved', async () => {
      const start = Date.now();
      await page.press('Show the passengers');
      await page.until(() => document.querySelector('[aria-label^="Let "]'));
      await page.key('2', 'Digit2', 50);
      await nap(43_000);
      const over = await page.until(() => document.querySelector('[role=alert]')?.getAttribute('aria-label'));
      const took = (Date.now() - start) / 1000;
      if (took < 44.5 || took > 47.5) throw new Error(`took ${took} s`);
      await says(page, '1 stop south');
      return `${over} after ${took.toFixed(1)} s, ${same((await page.saved('race')).teams[0].at, 1, 'stops')} stop`;
    });
  },

  async 'Two combis, After dark'(page, step) {
    await page.go(`${page.home}/race`);
    await page.press('To the start line');
    const turn = async (n) => {
      await page.press('Show the passengers');
      await page.until(() => document.querySelector('[aria-label^="Let "]'));
      for (let i = 1; i <= n; i++) await page.key(String(i), `Digit${i}`, 48 + i);
      await page.press('Stop this turn');
      await page.press('End the turn');
      await page.until(() => document.querySelector('[aria-label="Where they are"]'));
    };
    await step('a third of the cards are raw, and the one behind gets the dare', async () => {
      await turn(3);
      same(await page.run(() => document.body.innerText.toLowerCase().includes('sip or dare')), false, 'a dare too early');
      await turn(1);
      const seen = new Set(await page.saved('seen'));
      const raw = RACE_DECKS.filter((d) => d.id === 'love' || d.id === 'party').flatMap((d) => d.words).filter((w) => seen.has(w.id));
      same([seen.size, raw.length], [12, 4], 'cards shown, and raw ones among them');
      return says(page, 'Flamingo: sip');
    });
    await step('Another one keeps the team', async () => {
      const text = () => page.run(() => [...document.querySelectorAll('[role=status]')].map((e) => e.innerText).find((t) => t.includes('Or the dare')));
      const was = await text();
      await page.press('Another sip or dare card');
      const now = await text();
      if (now === was || !now.startsWith('Flamingo: sip')) throw new Error(now);
      return 'a new dare';
    });
  },

  async 'Two combis, Kids'(page, step) {
    await page.go(`${page.home}/race`);
    await page.press('To the start line');
    await step('only easy cards', async () => {
      await page.press('Show the passengers');
      const seen = await page.until(() => JSON.parse(localStorage.getItem('eewa/1/seen') ?? '[]').length === 6 && JSON.parse(localStorage.getItem('eewa/1/seen')));
      const easy = new Set(shelfFor('kids', []).stops.flatMap((s) => s.words.map((w) => w.id)));
      return same(seen.filter((id) => !easy.has(id)), [], 'cards for others') || 'six for children';
    });
  },

  async 'Every page at every size'(page, step) {
    const PATHS = ['/', '/stop/river', '/stop/growing-up', '/categories', '/decks', '/deck/own-test', '/teams', '/race', '/rules', '/settings', '/welcome', '/nowhere'];
    for (const [w, h] of [[320, 568], [360, 640], [390, 844], [430, 932], [568, 320], [844, 390], [768, 1024], [1280, 800]]) {
      await step(`${w}x${h}`, async () => {
        await page.size(w, h);
        const wrong = [];
        for (const path of PATHS) {
          await page.go(page.home + path);
          wrong.push(...(await page.run((controls, at) => {
            const out = [];
            const wide = document.documentElement.scrollWidth;
            if (wide > innerWidth) out.push(`${at}: ${wide} px wide`);
            for (const e of document.querySelectorAll(controls)) {
              if (!e.checkVisibility() || e.closest('[aria-hidden=true]')) continue;
              const r = e.getBoundingClientRect();
              if (r.width === 0) continue;
              const name = `${at}: ${(e.getAttribute('aria-label') ?? e.innerText ?? '').slice(0, 30)}`;
              if (Math.min(r.width, r.height) < 43.5) out.push(`${name} is ${Math.round(r.width)}x${Math.round(r.height)}`);
              if (r.left < -1 || r.right > innerWidth + 1) out.push(`${name} is off the side`);
              if (!name.split(': ')[1]) out.push(`${at}: a control without a name`);
            }
            return out;
          }, 'button,a,input,textarea,[role=button],[role=link],[role=switch],[role=radio]', path)));
        }
        same(wrong, [], 'wrong');
        return `${PATHS.length} pages`;
      });
    }
  },
};

/** Counts what is played, and what the browser would not play. */
const EARS = `{const play=HTMLMediaElement.prototype.play;window.plays=0;window.heard=[];window.refused=[];HTMLMediaElement.prototype.play=function(...a){window.plays++;window.heard.push(this.currentSrc||this.src);const p=play.apply(this,a);p?.catch((e)=>{if(e.name!=='AbortError')window.refused.push(String(e))});return p}}`;
const FULL = `{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(...a){if(window.full)throw new DOMException('full','QuotaExceededError');return set.apply(this,a)}}`;
/** What a browser does when its owner forbids websites to keep anything. */
const OFF = `Object.defineProperty(window,'localStorage',{get(){throw new DOMException('off','SecurityError')}});`;
/** Stops and rounds listen to the keyboard as soon as they open, so that is where one can be made to fail. */
const BREAK = `{const on=window.addEventListener;window.addEventListener=function(type,...a){if(window.broken&&type==='keydown')throw new Error('broken on purpose');return on.call(this,type,...a)}}`;
const SET_UP = {
  'The first time': { ...UPRIGHT, storage: { 'eewa/1/settings': SETTINGS } },
  'One card, two ways in': { ...SIDEWAYS, storage: store({ seen: CATEGORIES[0].words.slice(1).map((w) => w.id) }) },
  'Ages and groups': { ...UPRIGHT, storage: store({ crowd: 'adults', adult: null }) },
  'After dark': { ...UPRIGHT, storage: store({ crowd: 'dark' }) },
  'Kids': { ...UPRIGHT, storage: store({ crowd: 'kids', adult: false }) },
  'The nodding game': { ...UPRIGHT, early: SENSOR, storage: store({ settings: TILTING }) },
  'Stop pages': { ...UPRIGHT },
  'A round by tapping': { ...SIDEWAYS },
  'A round by nodding': { ...SIDEWAYS, early: SENSOR + EARS, storage: store({ settings: { ...TILTING, sound: true } }) },
  'A round by nodding, iPhone': { ...SIDEWAYS, phone: 'iphone', early: SENSOR + EARS, storage: store({ settings: { ...TILTING, sound: true } }) },
  'Rules and settings': { ...UPRIGHT, storage: store({ hidden: ['oshifima'], seen: ['lion', 'oryx'] }) },
  'A screen that breaks': { ...UPRIGHT, early: BREAK },
  'A full phone': { ...UPRIGHT, early: FULL },
  'Saving switched off': { ...UPRIGHT, early: OFF },
  'Keyboard': { width: 1280, height: 800, touch: false, storage: store({ seen: ['tjo'] }) },
  'Two combis, After dark': { ...UPRIGHT, storage: store({ crowd: 'dark' }) },
  'Two combis, Kids': { ...UPRIGHT, storage: store({ crowd: 'kids', adult: false }) },
  'Movement switched off': { ...UPRIGHT, reduced: true },
  'Sound': { ...SIDEWAYS, early: EARS, storage: store({ settings: { ...SETTINGS, sound: true } }) },
  'Every page at every size': { ...UPRIGHT, storage: store({ 'own-decks': [OWN] }) },
};

AREAS['A round by nodding, iPhone'] = AREAS['A round by nodding'];

const site = await serve(folder);
const chrome = await launch();
const queue = Object.entries(AREAS).filter(([name]) => only.length === 0 || only.includes(name));
let passed = 0;
let failed = 0;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [name, walk] = next;
      const lines = [];
      const page = await chrome.open({ ...UPRIGHT, storage: store(), ...SET_UP[name] });
      page.home = site.url;
      const step = async (what, run) => {
        try {
          const detail = await run();
          passed++;
          lines.push(`PASS ${what}: ${detail}`);
        } catch (e) {
          failed++;
          lines.push(`FAIL ${what}: ${e.message}, at ${await page.at().catch(() => 'nowhere')}`);
          if (!name.startsWith('Names') && !name.startsWith('Every')) throw e;
        }
      };
      await walk(page, step).catch((e) => { if (!lines.some((l) => l.startsWith('FAIL'))) { failed++; lines.push(`FAIL ${e.message}, at ${page.where ?? ''}`); } });
      await step('no errors, and nothing asked from anywhere else', async () => {
        same([...page.errors, ...page.logs.filter((l) => /^(error|warn)/.test(l))].slice(0, 5), [], 'console');
        same(page.requests.filter((r) => !r.startsWith(site.url) && !/^(data|blob):/.test(r)), [], 'other addresses');
        return `${page.requests.length} requests`;
      }).catch(() => undefined);
      console.log(`\n${name}\n${lines.map((l) => `  ${l}`).join('\n')}`);
      await page.close();
    }
  }),
);
await chrome.close();
site.stop();
console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
