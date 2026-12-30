import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { canSpell, leftOut, lessonWords, LEVELS, newRound, SEEDS, solutions, submit, wordPoints, type Round } from '../src/lib/games/builder.ts';
import { arrive, ERASER_POINTS, LANES, LIVES, moveTo, multiplier, newRun, PACES, runnerWords, travelSeconds, wordWave, type Run } from '../src/lib/games/runner.ts';
import { extractPairs, overlaps } from '../src/lib/games/vocabulary.ts';
import { COMMON_WORDS } from '../src/lib/games/words.ts';

const lessonsDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'lessons');
const themes = readdirSync(lessonsDir)
  .map((file) => readFileSync(join(lessonsDir, file), 'utf8'))
  .filter((markdown) => /^area: vocabulario/m.test(markdown))
  .map((markdown) => extractPairs(markdown));
const all = themes.flat();
const dictionary = new Set([...COMMON_WORDS, ...lessonWords(all)]);
const seeded = (seed: number) => () => ((seed = (seed * 48271) % 2147483647) - 1) / 2147483646;

describe('chalk dash', () => {
  const pairs = ['dog', 'cat', 'fish', 'bird', 'horse'].map((en) => ({ en, pt: `${en}-pt` }));
  /** Plays the wave on screen, rightly or wrongly. */
  const play = (run: Run, well: boolean) => {
    const { wave } = run;
    if (wave.kind === 'eraser') return arrive(run, well);
    return arrive(moveTo(run, well ? wave.answer : (wave.answer + 1) % LANES), false);
  };

  test('every theme gives words that can be read on the run', () => {
    for (const theme of themes) assert.ok(runnerWords(theme).length >= 10);
  });

  test('each wave has one right word and two that could not pass for it', () => {
    for (const theme of themes) {
      const words = runnerWords(theme);
      words.forEach((pair, index) => {
        const wave = wordWave(pair, words, seeded(index + 1));
        assert.ok(wave.kind === 'words');
        assert.equal(wave.words.length, LANES);
        assert.equal(new Set(wave.words).size, LANES);
        assert.equal(wave.words[wave.answer], pair.en);
        for (const other of wave.words.filter((word) => word !== pair.en)) {
          assert.ok(!overlaps(pair, words.find((item) => item.en === other)!), `${pair.en}: ${other}`);
        }
      });
    }
  });

  test('right words score more in a row, and a mistake costs a life and the streak', () => {
    let run = newRun(pairs, seeded(3));
    const gained: number[] = [];
    while (run.caught < 4) {
      const eraser = run.wave.kind === 'eraser';
      const result = play(run, true);
      if (!eraser) gained.push(result.points);
      run = result.run;
    }
    assert.deepEqual(gained, [10, 10, 10, 20]);
    while (run.wave.kind === 'eraser') run = play(run, true).run;
    const missed = run.wave.pair;
    const lost = play(run, false);
    assert.deepEqual([lost.good, lost.points, lost.run.lives, lost.run.streak, lost.run.bestStreak], [false, 0, LIVES - 1, 0, 4]);
    assert.deepEqual(lost.run.missed, [missed]);
  });

  test('an eraser comes now and then, and only a jump gets past it', () => {
    let run = newRun(pairs, () => 0);
    for (let wave = 0; wave < 3; wave += 1) run = play(run, true).run;
    assert.equal(run.wave.kind, 'eraser');
    const over = arrive(run, true);
    assert.deepEqual([over.good, over.points, over.run.lives, over.run.streak], [true, ERASER_POINTS, LIVES, 3]);
    assert.equal(over.run.wave.kind, 'words');
    assert.equal(arrive(run, false).run.lives, LIVES - 1);
  });

  test('the run ends when the lives are gone', () => {
    let run = newRun(pairs, seeded(5));
    for (let step = 0; step < LIVES; step += 1) run = play(run, false).run;
    assert.equal(run.lives, 0);
  });

  test('lanes have limits and the speed has a floor', () => {
    const run = newRun(pairs);
    assert.equal(moveTo(run, -4).lane, 0);
    assert.equal(moveTo(run, 9).lane, LANES - 1);
    assert.equal(moveTo(run, 1), run);
    assert.equal(multiplier(100), 4);
    for (const pace of ['calm', 'normal', 'fast'] as const) {
      assert.equal(travelSeconds(pace, 0), PACES[pace].start);
      assert.equal(travelSeconds(pace, 500), PACES[pace].fastest);
    }
  });
});

describe('word workshop', () => {
  const round = (letters: string): Round => ({ letters: [...letters], secret: null, shortest: 3, found: [], score: 0 });

  test('the list is large, clean and knows everyday words', () => {
    assert.ok(dictionary.size > 10_000);
    for (const word of COMMON_WORDS) assert.match(word, /^[a-z]{3,9}$/);
    for (const word of 'cat tea eat ate the hen ten net tie hit chin think knit neck nick itch kite bed red rod room bore more mode rode robe orb mob rob art rat tar star rats arts ear era are care race acre reach teach cheat heat hate colour color favourite'.split(' ')) {
      assert.ok(dictionary.has(word), word);
    }
  });

  test('the words of the lessons count, and names inside a sentence do not', () => {
    assert.deepEqual(lessonWords([{ en: "I'm Ana", pt: '' }, { en: 'Good morning!', pt: '' }]), ['good', 'morning']);
    for (const word of lessonWords(all)) assert.ok(dictionary.has(word), word);
  });

  test('each letter is used once per word', () => {
    assert.ok(canSpell('tea', [...'eatx']));
    assert.ok(!canSpell('tee', [...'eatx']));
  });

  test('every seed word is in the list and gives plenty to find', () => {
    for (const level of Object.values(LEVELS)) {
      for (const seed of SEEDS[level.letters]) {
        assert.equal(seed.length, level.letters, seed);
        assert.ok(dictionary.has(seed), seed);
        const found = solutions([...seed], dictionary, level.shortest);
        const best = found.reduce((total, word) => total + wordPoints(word, { letters: [...seed], secret: null }), 0);
        assert.ok(found.length >= 20 && best >= level.goal * 2, `${seed}: ${found.length} words, ${best} points`);
      }
    }
  });

  test('a round has the letters of its level, whatever the theme', () => {
    for (const level of Object.values(LEVELS)) {
      for (const [index, theme] of [...themes, all, []].entries()) {
        const made = newRound(level, theme, dictionary, seeded(index + 1));
        assert.equal(made.letters.length, level.letters);
        assert.ok(solutions(made.letters, dictionary, level.shortest).length >= 20);
        if (made.secret) assert.ok(canSpell(made.secret.en, made.letters), made.secret.en);
      }
    }
  });

  test('a theme word of the right size is hidden in the letters', () => {
    const made = newRound(LEVELS.easy, [{ en: 'bedroom', pt: 'quarto' }], dictionary, seeded(2));
    assert.equal(made.secret?.en, 'bedroom');
    assert.notEqual(made.letters.join(''), 'bedroom');
  });

  test('scores right words once and refuses the rest', () => {
    const start = round('teacher');
    const first = submit(start, ' Tea ', dictionary);
    assert.deepEqual([first.verdict, first.points, first.round.score, first.round.found], ['right', 1, 1, ['tea']]);
    assert.equal(submit(first.round, 'tea', dictionary).verdict, 'repeated');
    assert.equal(submit(start, 'at', dictionary).verdict, 'short');
    assert.equal(submit(start, 'dog', dictionary).verdict, 'letters');
    assert.equal(submit(start, 'tce', dictionary).verdict, 'unknown');
    assert.equal(submit(start, 'tce', dictionary).round, start);
  });

  test('longer words are worth more, with bonuses for all letters and the hidden word', () => {
    const letters = [...'teacher'];
    assert.ok(wordPoints('reach', { letters, secret: null }) > wordPoints('each', { letters, secret: null }));
    assert.equal(wordPoints('teacher', { letters, secret: null }), 14);
    assert.equal(wordPoints('teacher', { letters, secret: { en: 'teacher', pt: '' } }), 24);
  });

  test('suggests the longest words still to be found', () => {
    const missed = leftOut({ ...round('teacher'), found: ['teacher'] }, dictionary, 5);
    assert.equal(missed.length, 5);
    assert.ok(!missed.includes('teacher'));
    assert.ok(missed.every((word, index) => index === 0 || word.length <= missed[index - 1].length));
  });
});
