/**
 * Plays every stop and every category to its last card and measures each word as it is drawn.
 * Only for sideways sizes: held upright, a phone browser gets the whole round turned on its side.
 * node tests/browser/cards.mjs <folder with the browser version> [width x height] [ids]
 */
import { launch, nap } from './chrome.mjs';
import { serve } from './serve.mjs';
import { CATEGORIES, categoryName } from '../../src/data/categories.ts';
import { NIGHT_STOPS } from '../../src/data/night-stops.ts';
import { STOPS, titleOf } from '../../src/data/stops.ts';

const [folder, size = '844x390', ...only] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
if (!(width > height)) throw new Error(`${size} is not a sideways size`);
const settings = { sound: false, vibration: false, sensitivity: 'normal', swapTilt: false, tapToPlay: true, seconds: 120 };
/** Shortens the lights and the answer splash. The clock of the round itself keeps its time. */
const HURRY = 'const wait=window.setTimeout;window.setTimeout=(f,ms,...a)=>wait(f,ms>=300?ms/8:ms,...a)';
const MARGIN = 8;
const SMALLEST = 28;

const lists = [
  ...STOPS.map((s) => ({ id: s.id, path: `/stop/${s.id}`, name: titleOf(s), words: s.words })),
  ...NIGHT_STOPS.map((s) => ({ id: `night/${s.id}`, path: `/stop/${s.id}`, name: titleOf(s), words: s.words, crowd: 'dark' })),
  ...CATEGORIES.map((c) => ({ id: c.id, path: '/categories', name: categoryName(c), words: c.words })),
]
  .filter((list) => only.length === 0 || only.includes(list.id))
  .sort((a, b) => b.words.length - a.words.length);

/** The word on screen, its meaning, how it was drawn, and where the button for the next one is. */
function look() {
  const button = [...document.querySelectorAll('[role=button]')].find((e) => e.getAttribute('aria-label') === 'Eewa, right' || e.innerText.trim() === 'Eewa, right');
  if (!button) return { over: location.pathname === '/results' };
  const word = [...document.querySelectorAll('[role=img][aria-label]')].filter((e) => e.querySelector('div')).at(-1);
  if (!word) return {};
  const lines = [...word.querySelectorAll('div,span')].filter((e) => !e.children.length && e.textContent.trim());
  const boxes = lines.map((line) => {
    const range = document.createRange();
    range.selectNodeContents(line);
    return [...range.getClientRects()];
  });
  const at = button.getBoundingClientRect();
  const under = word.nextElementSibling;
  const text = under && document.createRange();
  text?.selectNodeContents(under);
  const note = text?.getBoundingClientRect();
  return {
    word: word.getAttribute('aria-label'),
    left: Math.min(...boxes.flat().map((b) => b.left)),
    right: Math.max(...boxes.flat().map((b) => b.right)),
    broken: boxes.some((b) => b.length > 1),
    size: Math.floor(parseFloat(getComputedStyle(lines[0]).fontSize)),
    bottom: word.getBoundingClientRect().bottom,
    meaning: under?.textContent,
    note: note && { left: note.left, right: note.right, top: note.top, bottom: note.bottom, size: parseFloat(getComputedStyle(under).fontSize) },
    sign: document.querySelector('[aria-label^="Pause."]').getBoundingClientRect().bottom,
    top: word.getBoundingClientRect().top,
    buttons: at.top,
    x: at.x + at.width / 2,
    y: at.y + at.height / 2,
  };
}

/** Everything written on the results page. */
const written = () =>
  [...document.querySelectorAll('div,span')].filter((e) => !e.children.length && e.textContent.trim()).map((e) => e.textContent.trim());

async function playAll(page, url, list) {
  const wanted = new Map(list.words.map((w) => [w.text, w.meaning]));
  const seen = new Map();
  const faults = [];
  for (let round = 0; seen.size < wanted.size && round < 6; round++) {
    await page.go(url + list.path);
    await page.press(`Play ${list.name}`);
    await page.press('Start');
    const now = new Set();
    for (let last = null, idle = 0; idle < 700; ) {
      const card = await page.run(look);
      if (card.over) break;
      if (!card.word || card.word === last) {
        idle++;
        await nap(12);
        continue;
      }
      idle = 0;
      last = card.word;
      now.add(card.word);
      if (!wanted.has(card.word)) faults.push(`not in this deck: ${card.word}`);
      if (round === 0 && seen.has(card.word)) faults.push(`came twice: ${card.word}`);
      if (card.broken) faults.push(`broken in two: ${card.word}`);
      if (card.left < MARGIN || card.right > width - MARGIN || card.bottom > card.buttons + 1) faults.push(`does not fit: ${card.word}`);
      if (card.size < SMALLEST) faults.push(`too small: ${card.word}`);
      if (card.meaning !== wanted.get(card.word)) faults.push(`wrong meaning under: ${card.word}`);
      if (card.top < card.sign) faults.push(`runs into the clock: ${card.word}`);
      const { note } = card;
      if (note && (note.left < MARGIN || note.right > width - MARGIN || note.top < card.bottom || note.bottom > card.buttons + 1)) faults.push(`meaning does not fit: ${card.word}`);
      if (note && note.size < 20) faults.push(`meaning too small: ${card.word}`);
      seen.set(card.word, card.size);
      await page.tap(card.x, card.y);
    }
    await page.until(() => document.querySelector('#root').textContent.includes('keeps a word away'));
    const shown = new Set(await page.run(written));
    for (const word of now) {
      if (!shown.has(word)) faults.push(`not on the results: ${word}`);
      const meaning = wanted.get(word);
      if (meaning && !shown.has(meaning)) faults.push(`meaning not on the results: ${word}`);
    }
  }
  for (const word of wanted.keys()) if (!seen.has(word)) faults.push(`never came: ${word}`);
  const [smallest] = [...seen].sort((a, b) => a[1] - b[1]);
  return { seen: seen.size, faults, smallest };
}

const site = await serve(folder);
const chrome = await launch();
const queue = [...lists];
let cards = 0;
let faults = 0;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let list = queue.shift(); list; list = queue.shift()) {
      const page = await chrome.open({ width, height, storage: { 'eewa/1/settings': settings, 'eewa/1/opened': true, 'eewa/1/adult': true, 'eewa/1/crowd': list.crowd ?? 'adults' }, early: HURRY });
      const result = await playAll(page, site.url, list).catch((e) => ({ seen: 0, faults: [String(e)] }));
      result.faults.push(...page.errors, ...page.logs.filter((l) => /^(error|warning)/.test(l)));
      cards += result.seen;
      faults += result.faults.length;
      console.log(`${result.faults.length === 0 ? 'PASS' : 'FAIL'} ${list.id}: ${result.seen} of ${list.words.length} cards, smallest ${result.smallest?.join(' ')} px ${result.faults.slice(0, 5).join('; ')}`);
      await page.close();
    }
  }),
);
await chrome.close();
site.stop();
console.log(`${size}: ${lists.length} lists, ${cards} cards played, ${faults} faults`);
process.exitCode = faults === 0 ? 0 : 1;
