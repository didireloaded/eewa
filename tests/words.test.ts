import assert from 'node:assert/strict';
import test from 'node:test';

import { deckProblems, MAX_WORD_LENGTH, MAX_WORDS, parseWords, readTypedWords, wordKey } from '../src/game/words.ts';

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
