import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grade, normalizeAnswer, stopAfter } from '../src/lib/quiz.ts';

test('normalizes case, spaces, punctuation and apostrophes', () => {
  assert.equal(normalizeAnswer('  Aren\u2019t  '), "aren't");
  assert.equal(normalizeAnswer('She   is tired .'), 'she is tired');
});

test('accepts any of the listed answers', () => {
  assert.equal(grade('ARE NOT', ['are not', "aren't"]), 'correct');
  assert.equal(grade('aren´t', ['are not', "aren't"]), 'correct');
});

test('separates wrong answers from empty ones', () => {
  assert.equal(grade('is', ['are']), 'incorrect');
  assert.equal(grade('   ', ['are']), 'empty');
  assert.equal(grade('.', ['are']), 'empty');
});

test('does not accept partial matches', () => {
  assert.equal(grade('a', ['am']), 'incorrect');
  assert.equal(grade('arent', ["aren't"]), 'incorrect');
});

test('accepts typographic apostrophes, capitals, extra spaces and final punctuation', () => {
  const accepted = ["She isn't tired", 'She is not tired'];
  assert.equal(grade('  she   ISN\u2019T tired. ', accepted), 'correct');
  assert.equal(grade('She is not tired!', accepted), 'correct');
});

test('rejects incomplete and wrong sentences', () => {
  assert.equal(grade('She is', ['She is very smart']), 'incorrect');
  assert.equal(grade('She is very smarts', ['She is very smart']), 'incorrect');
  assert.equal(grade("Yes, I'm", ['am']), 'incorrect');
});

test('adds a full stop only to answers that do not end a sentence', () => {
  assert.equal(stopAfter('am'), '.');
  assert.equal(stopAfter('Yes, he is.'), '');
  assert.equal(stopAfter('Are you tired?'), '');
  assert.equal(stopAfter('Watch out!'), '');
});
