import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fold, score } from '../src/lib/search.ts';

test('ignores accents and capital letters', () => {
  assert.equal(fold('Gramática'), 'gramatica');
  assert.ok(score('PRONUNCIA', 'Pronúncia das vogais', '') > 0);
});

test('matches the start of words, not their middle', () => {
  assert.ok(score('conti', 'Present Continuous', '') > 0);
  assert.equal(score('tinuous', 'Present Continuous', ''), 0);
});

test('needs every word typed', () => {
  assert.ok(score('present perfect', 'Present Perfect Simple', '') > 0);
  assert.equal(score('present animals', 'Present Perfect Simple', ''), 0);
});

test('puts title matches before matches elsewhere', () => {
  assert.ok(score('food', 'Food and drink', '') > score('food', 'Shopping', 'prices of food'));
  assert.ok(score('verb to be', 'Verb to be', '') > score('verb to be', 'To be or not: a verb', ''));
});

test('finds singular, plural, gender and American spellings', () => {
  assert.ok(score('modal', 'Verbos modais', '') > 0);
  assert.ok(score('condicional', 'Condicionais mistas', '') > 0);
  assert.ok(score('relativo', 'Orações relativas', '') > 0);
  assert.ok(score('oração', 'Orações relativas', '') > 0);
  assert.ok(score('lessons', 'Lesson', '') > 0);
  assert.ok(score('colors', 'Colours and clothes', '') > 0);
  assert.equal(score('gato', 'Gramática', ''), 0);
  assert.ok(score('hobby', 'Free time and hobbies', '') > 0);
  assert.ok(score('families', 'Family', '') > 0);
  assert.ok(score('cities', 'City and directions', '') > 0);
});

test('takes a single letter as a whole word only', () => {
  assert.ok(score("'s", 'Possessive: apostrophe s', '') > 0);
  assert.equal(score("'s", 'Simple Past', ''), 0);
});

test('skips little words unless there is nothing else', () => {
  assert.ok(score('jogo da memoria', 'Memória em inglês', '', 'jogo jogos') > 0);
  assert.ok(score('the food', 'Food and drink', '') > 0);
  assert.ok(score('do', 'Do e make', '') > 0);
});

test('lists the kind of entry asked for first', () => {
  assert.ok(score('jogo', 'Hot Seat', '', 'jogo jogos') > score('jogo', 'Vocabulário de jogos', ''));
});

test('finds nothing for an empty search', () => {
  assert.equal(score('  ', 'Verb to be', 'am is are'), 0);
});
