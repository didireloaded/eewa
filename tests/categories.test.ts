import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { CATEGORIES, categoryById, PICKS, UNCONFIRMED } from '../src/data/categories.ts';
import { STOPS, stopById } from '../src/data/stops.ts';
import { drawWord } from '../src/game/bag.ts';
import { wordKey } from '../src/game/words.ts';

const cards = STOPS.filter((s) => s.id !== 'kids').flatMap((s) => s.words);
const known = new Set(cards.map((w) => w.id));

test('there are ten categories, each big enough for a few rounds', () => {
  assert.equal(CATEGORIES.length, 10);
  for (const c of CATEGORIES) assert.ok(c.words.length >= 30, `${c.id} has ${c.words.length}`);
});

test('every card a category names exists on the road', () => {
  const missing = Object.entries(PICKS).flatMap(([id, p]) => [...(p.also ?? []), ...(p.not ?? [])].filter((t) => !known.has(wordKey(t))).map((t) => `${id}: ${t}`));
  assert.deepEqual(missing, []);
  assert.deepEqual(UNCONFIRMED.filter((t) => !known.has(wordKey(t))), []);
});

test('leaving a card out only makes sense when its deck is in', () => {
  const pointless = Object.entries(PICKS).flatMap(([id, p]) => {
    const whole = new Set((p.decks ?? []).flatMap((d) => stopById(d)?.words.map((w) => w.id) ?? []));
    return [
      ...(p.not ?? []).filter((t) => !whole.has(wordKey(t))).map((t) => `${id} leaves out ${t}`),
      ...(p.also ?? []).filter((t) => whole.has(wordKey(t))).map((t) => `${id} adds ${t} twice`),
    ];
  });
  assert.deepEqual(pointless, []);
});

test('a category uses the very same cards, each once', () => {
  const real = new Set(cards);
  for (const c of CATEGORIES) {
    assert.equal(new Set(c.words.map((w) => w.id)).size, c.words.length, c.id);
    assert.ok(c.words.every((w) => real.has(w)), `${c.id} has a copy of a card`);
  }
});

test('words nobody has confirmed stay out of every category', () => {
  const held = new Set(UNCONFIRMED.map(wordKey));
  for (const c of CATEGORIES) assert.deepEqual(c.words.filter((w) => held.has(w.id)).map((w) => w.text), [], c.id);
  const notes = readFileSync(new URL('../WORDS.md', import.meta.url), 'utf8');
  assert.deepEqual(UNCONFIRMED.filter((t) => !notes.includes(t)), []);
});

test('a category never takes the name of a stop', () => {
  for (const c of CATEGORIES) {
    assert.equal(stopById(c.id), undefined, c.id);
    assert.equal(categoryById(c.id), c);
  }
});

test('mixing a category with others never shows a card twice in a round', () => {
  const decks = [...CATEGORIES, ...STOPS.filter((s) => s.id !== 'kids')];
  const shown = new Set<string>();
  let seen = {};
  for (let i = 0; i < known.size; i++) {
    const draw = drawWord(decks, seen, shown);
    assert.ok(draw, `ran out after ${i}`);
    const key = wordKey(draw.word.text);
    assert.ok(!shown.has(key), draw.word.text);
    shown.add(key);
    seen = draw.seen;
  }
  assert.equal(drawWord(decks, seen, shown), null);
});
