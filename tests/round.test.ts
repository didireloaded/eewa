import assert from 'node:assert/strict';
import test from 'node:test';

import {
  currentEntry, markWord, nextWord, pauseRound, resumeRound, score, secondsLeft, startRound, stopRound, switchVerdict, tick, timeLeft,
} from '../src/game/round.ts';
import { parseWords } from '../src/game/words.ts';

const decks = [{ id: 'a', words: parseWords(Array.from({ length: 30 }, (_, i) => `Word ${i}`)) }];
const begin = (seconds = 60) => startRound({ decks, seen: [], seconds, now: 1000 });

test('a round opens on a word with the full time', () => {
  const r = begin();
  assert.equal(r.phase, 'word');
  assert.equal(r.entries.length, 1);
  assert.equal(secondsLeft(r, 1000), 60);
});

test('right and pass are recorded and only right scores', () => {
  let r = begin();
  r = nextWord(markWord(r, 'right', 2000), 2000);
  r = nextWord(markWord(r, 'pass', 3000), 3000);
  r = nextWord(markWord(r, 'right', 4000), 4000);
  assert.equal(score(r), 2);
  assert.deepEqual(r.entries.map((e) => e.verdict), ['right', 'pass', 'right', null]);
});

test('a second tilt during the flash is ignored', () => {
  const once = markWord(begin(), 'right', 2000);
  assert.equal(markWord(once, 'pass', 2100), once);
});

test('time runs through the flash and ends the round', () => {
  let r = markWord(begin(60), 'right', 60_500);
  r = tick(r, 61_000);
  assert.equal(r.phase, 'over');
  assert.equal(r.ending, 'time');
  assert.equal(score(r), 1);
  assert.equal(nextWord(r, 61_000), r);
});

test('no word is dealt once the time is gone, in the flash or after a pause', () => {
  const flash = markWord(begin(60), 'right', 60_900);
  for (const r of [nextWord(flash, 61_000), resumeRound(pauseRound(flash, 61_050), 90_000)]) {
    assert.deepEqual([r.phase, r.ending, r.left, r.entries.length], ['over', 'time', 0, 1]);
    assert.equal(r.seen, flash.seen, 'the next word is not used up');
  }
});

test('a tilt after the time is gone does not count', () => {
  const r = markWord(begin(60), 'right', 61_001);
  assert.equal(r.entries[0]?.verdict, null);
});

test('a pause stops the clock for as long as it lasts', () => {
  let r = pauseRound(begin(60), 11_000);
  assert.equal(timeLeft(r, 999_999), 50_000);
  assert.equal(tick(r, 999_999), r);
  r = resumeRound(r, 500_000);
  assert.equal(secondsLeft(r, 500_000), 50);
  assert.equal(r.entries.length, 1, 'the same word is still up');
});

test('pausing on the flash moves on to the next word', () => {
  const r = resumeRound(pauseRound(markWord(begin(), 'pass', 2000), 2200), 9000);
  assert.equal(r.phase, 'word');
  assert.equal(r.entries.length, 2);
  assert.equal(currentEntry(r)?.verdict, null);
});

test('running out of words ends the round', () => {
  const few = [{ id: 'few', words: parseWords(['One', 'Two']) }];
  let r = startRound({ decks: few, seen: [], seconds: 60, now: 0 });
  r = nextWord(markWord(r, 'right', 100), 100);
  r = nextWord(markWord(r, 'right', 200), 200);
  assert.equal(r.phase, 'over');
  assert.equal(r.ending, 'words');
  assert.equal(score(r), 2);
});

test('an empty choice of decks ends at once instead of crashing', () => {
  assert.equal(startRound({ decks: [], seen: [], seconds: 60, now: 0 }).phase, 'over');
});

test('the group can switch a word over afterwards', () => {
  let r = stopRound(markWord(begin(), 'pass', 2000), 2100);
  r = switchVerdict(r, 0);
  assert.equal(score(r), 1);
  r = switchVerdict(r, 0);
  assert.equal(score(r), 0);
});

test('a word cut off by the whistle can still be given', () => {
  const r = switchVerdict(tick(begin(60), 61_000), 0);
  assert.equal(score(r), 1);
});
