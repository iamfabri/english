import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { skillCodes, skillsHeading } from '../src/lib/curriculum.ts';
import { games } from '../src/lib/games/catalog.ts';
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

test('accepts known curriculum skills and rejects unknown, repeated or too many codes', () => {
  assert.equal(accepts({ ...valid, skills: ['EF06LI19', 'EM13LGG107MG'] }), true);
  assert.equal(accepts({ ...valid, skills: ['EF06LI99'] }), false);
  assert.equal(accepts({ ...valid, skills: ['EF06LI19', 'EF06LI19'] }), false);
  assert.equal(accepts({ ...valid, skills: ['EF06LI19', 'EF06LI20', 'EF06LI21', 'EF06LI22'] }), false);
});

test('lists only known curriculum skills in lessons and games, and keeps no unused one', () => {
  const folder = new URL('../src/content/lessons/', import.meta.url);
  const used = readdirSync(folder).flatMap((file) => {
    const list = readFileSync(new URL(file, folder), 'utf8').match(/^skills: \[(.*)\]\r?$/m);
    return list ? list[1]!.split(',').map((code) => code.trim()) : [];
  });
  used.push(...games.flatMap((game) => game.skills ?? []));
  const known: readonly string[] = skillCodes;
  assert.deepEqual(used.filter((code) => !known.includes(code)), []);
  assert.deepEqual(known.filter((code) => !used.includes(code)), []);
});

test('names only the curriculum documents the listed skills come from', () => {
  assert.equal(skillsHeading(['EF06LI19']), 'Habilidades da BNCC');
  assert.equal(skillsHeading(['EM13LGG107MG']), 'Habilidades do Currículo Referência de Minas Gerais');
  assert.equal(skillsHeading(['EF09LI14', 'EM13LGG107MG']), 'Habilidades da BNCC e do Currículo Referência de Minas Gerais');
});
