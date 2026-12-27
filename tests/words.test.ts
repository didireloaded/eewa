import assert from 'node:assert/strict';
import test from 'node:test';

import { deckProblems, MAX_WORD_LENGTH, MAX_WORDS, parseWords, readTypedWords, tidy, wordKey } from '../src/game/words.ts';

test('a built-in line splits into word and meaning', () => {
  assert.deepEqual(parseWords(['Kapana | Grilled beef', 'Droëwors']), [
    { id: 'kapana', text: 'Kapana', meaning: 'Grilled beef' },
    { id: 'droewors', text: 'Droëwors' },
  ]);
});

test('keys ignore case, accents and click marks', () => {
  assert.equal(wordKey('!Nara'), wordKey('nara'));
  assert.equal(wordKey('Lüderitz'), 'luderitz');
});

test('names that differ only in a click letter stay apart', () => {
  assert.equal(new Set(['ǀAes', 'ǁAes', 'ǂAes'].map(wordKey)).size, 3);
  assert.deepEqual(readTypedWords('ǀAes, ǁAes'), ['ǀAes', 'ǁAes']);
});

test('text is cut between characters and loses its hidden marks', () => {
  assert.equal(tidy('ab\u{1f418}\u{1f418}', 3), 'ab\u{1f418}');
  assert.equal(tidy('Tate\u202e Buti\u0007 ', 20), 'Tate Buti');
  assert.equal(tidy(' \u200f ', 20), '');
  // Websites hide these inside long words. They leave no gap behind.
  assert.equal(tidy('\u200bOka\u200bhan\u00addja\u2060', 20), 'Okahandja');
  assert.equal(tidy('\u200b', 20), '');
  // Holds a family of emoji together, so it stays.
  assert.equal(tidy('\u{1f468}\u200d\u{1f467}', 20), '\u{1f468}\u200d\u{1f467}');
});

test('typed words are cleaned and repeats dropped', () => {
  assert.deepEqual(readTypedWords('  Tate   Buti \nkapana, KAPANA;;\n\n Ouma', ['ouma']), ['Tate Buti', 'kapana']);
});

test('typed words respect the length and count limits', () => {
  assert.ok((readTypedWords('x'.repeat(200))[0] ?? '').length <= MAX_WORD_LENGTH);
  const many = Array.from({ length: 500 }, (_, i) => `word ${i}`).join('\n');
  assert.equal(readTypedWords(many).length, MAX_WORDS);
  assert.equal(readTypedWords('one more', Array.from({ length: MAX_WORDS }, (_, i) => `w${i}`)).length, 0);
});

test('a deck needs a name and enough words', () => {
  assert.deepEqual(deckProblems({ name: ' ', words: [] }), ['name-missing', 'too-few-words']);
  assert.deepEqual(deckProblems({ name: 'Family', words: ['a', 'b', 'c', 'd', 'e'] }), []);
});

test('a mark for adults counts even when it is typed carelessly', () => {
  for (const line of ['Shebeen | A bar | 18+', 'Shebeen | A bar |18+', 'Shebeen | A bar | 18 + ', 'Shebeen | A bar | 18']) {
    assert.deepEqual(parseWords([line]), [{ id: 'shebeen', text: 'Shebeen', meaning: 'A bar', grown: true }], line);
  }
  assert.deepEqual(parseWords(['Matric at 18']), [{ id: 'matric at 18', text: 'Matric at 18' }]);
});
