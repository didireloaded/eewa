import assert from 'node:assert/strict';
import test from 'node:test';

import { fitMeaning, fitWord, LINE_STEP, sizeFor, widthOf } from '../src/game/fit.ts';
import { CAP_HEIGHT } from '../src/theme/anton-metrics.ts';

const W = 700;
const H = 250;
const samples = ['Kapana', 'Oryx', 'Independence Avenue', 'Chasing a goat out of the garden', 'Netumbo Nandi-Ndaitwah', 'Fish River Canyon', '!Nara', 'Droëwors'];

test('every word stays inside the space it is given', () => {
  for (const text of samples) {
    const { lines, size } = fitWord(text, W, H);
    assert.ok(size > 40, `${text} is only ${size}`);
    assert.ok(Math.max(...lines.map(widthOf)) * size <= W + 1, text);
    assert.ok((CAP_HEIGHT + (lines.length - 1) * LINE_STEP) * size <= H + 1, text);
    assert.equal(lines.join(' '), text.toUpperCase());
  }
});

test('long words break over lines instead of shrinking', () => {
  assert.ok(fitWord('Chasing a goat out of the garden', W, H).lines.length > 1);
  assert.equal(fitWord('Oryx', W, H).lines.length, 1);
});

test('one very long word on a narrow phone still fits', () => {
  const { size, lines } = fitWord('Hifikepunye Pohamba', 520, 200);
  assert.ok(Math.max(...lines.map(widthOf)) * size <= 521);
});

test('headings shrink on a narrow phone and stop growing on a wide one', () => {
  const lines = ['How to', 'play'];
  const narrow = sizeFor(lines, 200, 104);
  assert.ok(narrow < 104);
  assert.ok(widthOf('HOW TO') * narrow <= 200);
  assert.equal(sizeFor(lines, 800, 104), 104);
});

test('no word fills the width to the last pixel, or it would break in two', () => {
  for (const word of ['Br\u00f6tchen', 'Kapana', 'Oshikundu']) {
    const { lines, size } = fitWord(word, 796, 260);
    for (const line of lines) assert.ok(widthOf(line) * size <= 796 * 0.99, word);
  }
});

test('a meaning is readable from a few steps away and always has a height kept free for it', () => {
  const longest = 'First black Namibian woman to become a doctor, later Deputy Prime Minister';
  for (const [width, height] of [[520, 320], [326, 320], [796, 390], [550, 390], [342, 844]] as const) {
    for (const text of ['But', 'Get lost, said very rudely', longest]) {
      const note = fitMeaning(text, width, height);
      assert.ok(note.size >= 20 && note.size <= 34, `${text}: ${note.size}`);
      assert.ok(note.height >= note.line && note.height <= height / 3, `${text}: ${note.height}`);
    }
  }
  assert.equal(fitMeaning('But', 796, 390).height, fitMeaning('But', 796, 390).line);
});
