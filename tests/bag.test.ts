import assert from 'node:assert/strict';
import test from 'node:test';

import { drawWord, unseenCount, type Seen } from '../src/game/bag.ts';
import { parseWords, wordKey } from '../src/game/words.ts';

const deck = (id: string, n: number) => ({ id, words: parseWords(Array.from({ length: n }, (_, i) => `${id} word ${i}`)) });

test('no word repeats until the whole deck has been shown', () => {
  const d = deck('a', 40);
  let seen: Seen = [];
  const order: string[] = [];
  for (let i = 0; i < 40; i++) {
    const draw = drawWord([d], seen, new Set());
    assert.ok(draw);
    order.push(draw.word.id);
    seen = draw.seen;
  }
  assert.equal(new Set(order).size, 40);
  assert.equal(unseenCount(d, seen), 0);
});

test('a finished deck starts over without bringing back words from this round', () => {
  const d = deck('a', 6);
  let seen: Seen = d.words.map((w) => w.id);
  const round = new Set(d.words.slice(0, 4).map((w) => wordKey(w.text)));
  for (let i = 0; i < 2; i++) {
    const draw = drawWord([d], seen, round);
    assert.ok(draw);
    assert.ok(!round.has(wordKey(draw.word.text)));
    round.add(wordKey(draw.word.text));
    seen = draw.seen;
  }
  assert.equal(drawWord([d], seen, round), null, 'a round that has used every word ends instead of repeating');
});

test('progress survives being saved and loaded', () => {
  const d = deck('a', 10);
  let seen: Seen = [];
  const first = new Set<string>();
  for (let i = 0; i < 5; i++) {
    const draw = drawWord([d], seen, new Set());
    assert.ok(draw);
    first.add(draw.word.id);
    seen = draw.seen;
  }
  seen = JSON.parse(JSON.stringify(seen)) as Seen;
  for (let i = 0; i < 5; i++) {
    const draw = drawWord([d], seen, new Set());
    assert.ok(draw);
    assert.ok(!first.has(draw.word.id));
    seen = draw.seen;
  }
});

test('stops on a trip are equally likely however many words they hold', () => {
  const small = deck('small', 20);
  const large = deck('large', 200);
  let hits = 0;
  for (let i = 0; i < 4000; i++) if (drawWord([small, large], [], new Set())?.deckId === 'small') hits++;
  assert.ok(hits > 1800 && hits < 2200, `${hits} of 4000`);
});

test('the same word in two decks appears once in a round', () => {
  const a = { id: 'a', words: parseWords(['Kapana', 'Oshifima']) };
  const b = { id: 'b', words: parseWords(['Kapana', 'Biltong']) };
  for (let run = 0; run < 200; run++) {
    const shown = new Set<string>();
    let seen: Seen = [];
    for (let i = 0; i < 3; i++) {
      const draw = drawWord([a, b], seen, shown);
      assert.ok(draw);
      const key = wordKey(draw.word.text);
      assert.ok(!shown.has(key));
      shown.add(key);
      seen = draw.seen;
    }
  }
});

test('one finished stop does not reset the others on a trip', () => {
  const a = deck('a', 5);
  const b = deck('b', 5);
  const seen: Seen = [...a.words, ...b.words.slice(0, 3)].map((w) => w.id);
  const draw = drawWord([a, b], seen, new Set());
  assert.equal(draw?.deckId, 'b');
  assert.equal(draw?.seen.length, 9);
});

test('a card shown at its stop does not come back through a category', () => {
  const stop = deck('stop', 10);
  const category = { id: 'cat', words: stop.words.slice(0, 6) };
  let seen: Seen = [];
  for (let i = 0; i < 10; i++) seen = drawWord([stop], seen, new Set())!.seen;
  assert.equal(unseenCount(category, seen), 0);

  const half: Seen = stop.words.slice(0, 5).map((w) => w.id);
  assert.equal(drawWord([category], half, new Set())?.word.id, stop.words[5]!.id, 'the only one of the six not shown yet');
});

test('starting a finished category over leaves the rest of its stop as it was', () => {
  const stop = deck('stop', 10);
  const category = { id: 'cat', words: stop.words.slice(0, 6) };
  const draw = drawWord([category], stop.words.map((w) => w.id), new Set());
  assert.ok(draw);
  assert.equal(unseenCount(category, draw.seen), 5);
  assert.equal(unseenCount({ id: 'rest', words: stop.words.slice(6) }, draw.seen), 0);
});
