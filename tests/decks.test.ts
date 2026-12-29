import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

import { STOPS } from '../src/data/stops.ts';
import { KIDS } from '../src/data/kids.ts';
import { NIGHT_STOPS } from '../src/data/night-stops.ts';
import { drawSip, SIPS } from '../src/data/sips.ts';
import { shelfFor } from '../src/data/shelf.ts';
import { fitWord } from '../src/game/fit.ts';
import { MAX_WORD_LENGTH, parseWords, wordKey } from '../src/game/words.ts';

const dir = new URL('../src/data/decks/', import.meta.url);
const decks = await Promise.all(
  readdirSync(dir).map(async (file) => {
    const lines = ((await import(new URL(file, dir).href)) as { default: string[] }).default;
    return { file, lines, words: parseWords(lines) };
  }),
);

test('every deck has at least forty words, for a family too', () => {
  assert.equal(decks.length, 27);
  assert.equal(shelfFor('adults', []).stops.length, 22);
  const family = shelfFor('family', []);
  assert.equal(family.stops.length, 21);
  for (const s of family.stops) assert.ok(s.words.length >= 40, `${s.id} has ${s.words.length}`);
  for (const c of family.categories) assert.ok(c.words.length >= 30, `${c.id} has ${c.words.length}`);
});

test('kids get a road of easy cards, and nothing else', () => {
  const { stops, categories } = shelfFor('kids', []);
  assert.ok(stops.length >= 12, `${stops.length} stops`);
  const easy = new Set(Object.values(KIDS).flat().map(wordKey));
  for (const s of stops) {
    assert.ok(s.words.length >= 15, `${s.id} has ${s.words.length}`);
    if (s.id !== 'kids') assert.deepEqual(s.words.filter((w) => w.grown || !easy.has(w.id)).map((w) => w.text), [], s.id);
  }
  for (const c of categories) assert.ok(c.words.length >= 15 && c.words.every((w) => easy.has(w.id)), c.id);
  // Each card on the list is really at that stop, so a renamed one is noticed.
  const lost = Object.entries(KIDS).flatMap(([id, texts]) => texts.filter((t) => !stops.find((s) => s.id === id)?.words.some((w) => w.id === wordKey(t))));
  assert.deepEqual(lost, []);
});

test('After dark is a road of its own with only raw cards', () => {
  const { stops, categories } = shelfFor('dark', []);
  assert.equal(stops.length, NIGHT_STOPS.length);
  assert.equal(categories.length, 0);
  for (const s of stops) assert.ok(s.words.length >= 40 && s.words.every((w) => w.grown), `${s.id} has ${s.words.length}`);
  const adults = shelfFor('adults', []).stops.find((s) => s.id === 'after-dark');
  assert.equal(adults?.words.length, stops.reduce((n, s) => n + s.words.length, 0), 'adults find all of them at one stop');
  for (const id of ['side-pieces', 'too-soon']) for (const who of ['kids', 'family', 'adults'] as const) assert.equal(shelfFor(who, []).stops.some((s) => s.id === id), false);
});

test('a dance says how it goes, and no card says where it is from by mistake', () => {
  const dances = decks.find((d) => d.file === 'music.ts')?.words.slice(-40) ?? [];
  assert.equal(dances[0]?.text, 'Dibango');
  assert.ok(dances.every((w) => w.meaning));
  assert.deepEqual(dances.filter((w) => /south africa/i.test(`${w.text} ${w.meaning}`)), []);
});

test('sip or dare: every card has both halves, fits, and comes round only when all have been up', () => {
  assert.ok(SIPS.length >= 50);
  assert.equal(new Set(SIPS.map((s) => s.id)).size, SIPS.length);
  for (const { who, dare } of SIPS) {
    assert.ok(who && dare && who.length <= 80 && dare.length <= 90, `${who} | ${dare}`);
    assert.ok(!/[\u2013\u2014!]|\.$/.test(who + dare), who);
  }
  let seen: readonly string[] = [];
  const got = SIPS.map(() => { const next = drawSip(seen); seen = next.seen; return next.sip.id; });
  assert.equal(new Set(got).size, SIPS.length);
  const last = got.at(-1);
  assert.notEqual(drawSip(seen, () => 0.999).sip.id, last);
});

test('no word appears twice in a deck', () => {
  for (const d of decks) {
    const ids = d.words.map((w) => w.id);
    const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
    assert.deepEqual(twice, [], d.file);
    assert.ok(ids.every(Boolean), `${d.file} has an empty word`);
  }
});

test('mixing decks never brings the same card twice', () => {
  const home = new Map<string, string>();
  const shared: string[] = [];
  // The deck for small children repeats easy words on purpose.
  for (const d of decks.filter((deck) => deck.file !== 'kids.ts')) {
    for (const { id } of d.words) {
      const other = home.get(id);
      if (other) shared.push(`${id} in ${other} and ${d.file}`);
      home.set(id, d.file);
    }
  }
  assert.deepEqual(shared, []);
});

test('words and meanings follow the house style', () => {
  for (const d of decks) {
    for (const line of d.lines) {
      assert.ok(!/[\u2014\u2013]/.test(line), `dash in ${d.file}: ${line}`);
      assert.ok(!/(?<!N)!(?!Nara)/.test(line), `exclamation mark in ${d.file}: ${line}`);
      assert.ok(!/\.$/.test(line), `full stop at the end in ${d.file}: ${line}`);
    }
    for (const w of d.words) assert.ok(w.text.length <= MAX_WORD_LENGTH + 4, `${w.text} is too long`);
  }
});

test('every word can be read from across a room on a small phone', () => {
  for (const d of decks) {
    for (const w of d.words) {
      const { size } = fitWord(w.text, 540, 220);
      assert.ok(size >= 64, `${w.text} would be ${size}px`);
    }
  }
});

test('people always come with a line saying who they are', () => {
  const legends = decks.find((d) => d.file === 'legends.ts');
  assert.ok(legends?.words.every((w) => w.meaning));
});

test('every song says who sings it', () => {
  const songs = decks.find((d) => d.file === 'songs.ts');
  assert.ok(songs?.words.every((w) => w.meaning));
});

test('every picture a stop asks for exists', () => {
  const source = readFileSync(new URL('../src/theme/art.ts', import.meta.url), 'utf8');
  for (const [, file] of source.matchAll(/assets\/art\/([\w-]+\.webp)/g)) {
    assert.ok(existsSync(new URL(`../assets/art/${file}`, import.meta.url)), file);
  }
});

test('a family never gets a card for adults, by any way in', () => {
  const adults = new Set(shelfFor('adults', []).stops.flatMap((s) => s.words.filter((w) => w.grown).map((w) => w.id)));
  assert.ok(adults.size >= 110, `${adults.size} cards are marked`);
  const { stops, categories } = shelfFor('family', []);
  assert.equal(stops.some((s) => s.id === 'after-dark'), false);
  // Small ones repeats easy words, so ids are compared, not cards.
  for (const deck of [...stops, ...categories]) assert.deepEqual(deck.words.filter((w) => adults.has(w.id)).map((w) => w.text), [], deck.id);
});

test('a card that was put away is gone from its stop and from every category', () => {
  const { stops, categories } = shelfFor('adults', ['oshifima']);
  assert.equal([...stops, ...categories].some((d) => d.words.some((w) => w.id === 'oshifima')), false);
});

test('a mark for adults is always written the same way, so none is missed', () => {
  const wrong: string[] = [];
  for (const d of decks) {
    for (const line of d.lines) {
      const [text = '', ...rest] = line.replace(/ \| 18\+$/, '').split(' | ');
      // What is left may not hold another bar, a second meaning or a stray 18.
      if (rest.length > 1 || [text, ...rest].some((part) => !part.trim() || part !== part.trim() || /\||\b18\b|18\s*\+/.test(part))) wrong.push(`${d.file}: ${line}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('the README counts the decks and cards that are really there', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const total = (stops: readonly { words: readonly unknown[] }[]) => stops.reduce((n, s) => n + s.words.length, 0).toLocaleString('en-US');
  for (const claim of [`${STOPS.length} decks (${total(STOPS)} cards)`, `the ${total(shelfFor('family', []).stops)} cards without a grown-up mark`, `The ${STOPS.length} stops`]) {
    assert.ok(readme.includes(claim), `README.md should say: ${claim}`);
  }
});
