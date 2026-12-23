import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lessonSchema } from '../src/lib/lesson-schema.ts';

const valid = { title: 'T', description: 'D', level: 'A1', order: 1, minutes: 10 };
const choice = { type: 'choice', question: 'Q', options: ['am', 'is'], answer: 'am', explanation: 'E' };
const accepts = (data: unknown) => lessonSchema.safeParse(data).success;

test('accepts a minimal lesson and fills the defaults', () => {
  const lesson = lessonSchema.parse(valid);
  assert.deepEqual([lesson.draft, lesson.featured, lesson.exercises], [false, false, []]);
});

test('rejects missing or invalid metadata', () => {
  assert.equal(accepts({ ...valid, title: '  ' }), false);
  assert.equal(accepts({ ...valid, level: 'Z9' }), false);
  assert.equal(accepts({ ...valid, area: 'music' }), false);
  assert.equal(accepts({ ...valid, order: 0 }), false);
  assert.equal(accepts({ ...valid, description: 'x'.repeat(161) }), false);
});

test('rejects misspelled fields instead of ignoring them', () => {
  assert.equal(accepts({ ...valid, exercices: [choice] }), false);
});

test('rejects broken exercises', () => {
  assert.equal(accepts({ ...valid, exercises: [choice] }), true);
  assert.equal(accepts({ ...valid, exercises: [{ ...choice, answer: 'are' }] }), false);
  assert.equal(accepts({ ...valid, exercises: [{ ...choice, options: ['am', 'am'] }] }), false);
  assert.equal(accepts({ ...valid, exercises: [{ type: 'gap', question: 'Q', answers: [], explanation: 'E' }] }), false);
});

test('accepts an optional seoTitle up to 50 characters', () => {
  assert.equal(accepts({ ...valid, seoTitle: 'Verb to be: am, is e are (aula A1)' }), true);
  assert.equal(accepts({ ...valid, seoTitle: 'x'.repeat(51) }), false);
});

test('accepts related lessons and a Portuguese title language, and rejects other languages', () => {
  assert.equal(accepts({ ...valid, related: ['verb-to-be'], titleLang: 'pt-BR' }), true);
  assert.equal(accepts({ ...valid, titleLang: 'fr' }), false);
  assert.equal(lessonSchema.parse(valid).titleLang, 'en');
});

test('accepts an explicit next lesson, null for none, and rejects other types', () => {
  assert.equal(accepts({ ...valid, next: 'verb-to-be' }), true);
  assert.equal(accepts({ ...valid, next: null }), true);
  assert.equal(accepts({ ...valid, next: 3 }), false);
});
