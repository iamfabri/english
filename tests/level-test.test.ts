import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advice, current, levelLabel, LEVELS, newTest, nextLevel, PER_LEVEL, questions, respond, type LevelTest } from '../src/lib/level-test.ts';

const answerAll = (right: (index: number) => boolean): LevelTest => {
  let state = newTest();
  while (current(state)) state = respond(state, right(state.index) ? current(state)!.options[0] : null);
  return state;
};

test('the level test has five questions per level, in order, with distinct options', () => {
  assert.equal(questions.length, LEVELS.length * PER_LEVEL);
  questions.forEach((question, index) => {
    assert.equal(question.level, LEVELS[Math.floor(index / PER_LEVEL)]);
    assert.equal(new Set(question.options).size, 3, question.text);
    assert.equal(question.text.split('___').length, 2, question.text);
    assert.ok(question.explanation.endsWith('.'), question.text);
  });
  assert.equal(new Set(questions.map((question) => question.text)).size, questions.length);
});

test('three right answers move up; the test stops at the first level not passed', () => {
  const none = answerAll(() => false);
  assert.equal(none.index, PER_LEVEL);
  assert.equal(none.passed, null);
  assert.equal(nextLevel(none.passed), 'A1');

  const a2 = answerAll((index) => index % PER_LEVEL < 3 && index < PER_LEVEL * 2);
  assert.equal(a2.index, PER_LEVEL * 3);
  assert.equal(a2.passed, 'A2');
  assert.equal(nextLevel(a2.passed), 'B1');

  const all = answerAll(() => true);
  assert.equal(all.passed, 'C2');
  assert.equal(levelLabel(all.passed!), 'C1 ou acima');
  assert.equal(levelLabel('C1'), 'C1');
  assert.equal(nextLevel(all.passed), undefined);
  assert.equal(all.missed.length, 0);
});

test('the English site has its own explanations, level name and advice', () => {
  for (const question of questions) {
    assert.ok(question.explanationEn.endsWith('.'), question.text);
    assert.notEqual(question.explanationEn, question.explanation, question.text);
  }
  assert.equal(levelLabel('C2', 'en'), 'C1 or above');
  assert.equal(levelLabel('B1', 'en'), 'B1');
  assert.equal(advice(null, 'en'), 'Next step: study level A1.');
  assert.equal(advice('C1', 'en'), 'Next step: consolidate C1 and move on to C2.');
  assert.ok(!advice('C2', 'en').startsWith('Next step'));
});

test('the next step is always above the level passed', () => {
  assert.equal(advice(null), 'Próximo passo: estudar o nível A1.');
  assert.equal(advice('B1'), 'Próximo passo: estudar o nível B2.');
  assert.equal(advice('C1'), 'Próximo passo: consolidar o C1 e avançar para o C2.');
  assert.ok(!advice('C2').startsWith('Próximo passo'));
});
