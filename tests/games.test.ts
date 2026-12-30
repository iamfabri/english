import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { correct, currentWord, hasClue, hotSeatWords, isGuessable, isTypedRight, mask, newMatch, nextTeam, secondsLeft, skip } from '../src/lib/games/hot-seat.ts';
import { createDeck, flip, isMatch, isOver, newGame, settle, type Card } from '../src/lib/games/memory.ts';
import { notesAt, STEPS_PER_LOOP, tempo } from '../src/lib/games/music.ts';
import { MIN_PICTURES, picturePairs } from '../src/lib/games/pictures.ts';
import { buildQuestions, current as currentQuestion, expected, isRight, newRound, respond } from '../src/lib/games/practice.ts';
import { shuffle, winners } from '../src/lib/games/shared.ts';
import { answer, currentWord as scrambledWord, hint, isSpellable, lettersOf, newMatch as newSpelling, nextWord, passTurn, pick, scramble, undo, type UnscrambleState } from '../src/lib/games/unscramble.ts';
import { extractPairs, overlaps, sharesMeaning, uniquePairs } from '../src/lib/games/vocabulary.ts';

const lessonsDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'lessons');
const table = (header: string, ...rows: string[]) => [header, '| --- | --- |', ...rows].join('\n');
const en = (text: string) => `<i lang="en">${text}</i>`;
const words = (markdown: string) => extractPairs(markdown).map(({ en, pt }) => ({ en, pt }));

describe('words from the lessons', () => {
  test('reads word tables and ignores the others', () => {
    const markdown = [
      table('| Inglês | Tradução | Exemplo |', `| ${en('kitchen')} | cozinha | ${en('In the kitchen.')} (Na cozinha.) |`),
      '',
      table('| Palavra | Britânico | Americano |', `| ${en('chair')} | /tʃeə/ | /tʃer/ |`),
      '',
      table('| Número | Inglês | Número | Inglês |', `| 1 | ${en('one')} | 11 | ${en('eleven')} |`, `| 10 | ${en('ten')} |  |  |`),
    ].join('\n');

    assert.deepEqual(extractPairs(markdown).map((pair) => pair.group), ['1', '3', '3', '3']);
    assert.deepEqual(words(markdown), [
      { en: 'kitchen', pt: 'cozinha' },
      { en: 'one', pt: '1' },
      { en: 'eleven', pt: '11' },
      { en: 'ten', pt: '10' },
    ]);
  });

  test('splits alternatives only when both sides line up', () => {
    const markdown = table(
      '| Inglês | Tradução |',
      `| ${en('mum / dad')} | mãe / pai |`,
      `| ${en('long / short hair')} | cabelo comprido / curto |`,
      `| ${en("He's ... / She's ...")} | Ele tem ... / Ela tem ... |`,
      `| ${en('Good morning.')} | Bom dia. |`,
    );

    assert.deepEqual(words(markdown), [
      { en: 'mum', pt: 'mãe' },
      { en: 'dad', pt: 'pai' },
      { en: 'Good morning', pt: 'Bom dia' },
    ]);
  });

  test('never offers two matches for one card', () => {
    const pairs = [{ en: 'map', pt: 'mapa' }, { en: 'Map', pt: 'planta' }, { en: 'chart', pt: 'Mapa' }];
    assert.deepEqual(uniquePairs(pairs), [pairs[0]]);
  });

  test('every vocabulary lesson has enough words for every game', () => {
    const vocabulary = readdirSync(lessonsDir)
      .map((file) => ({ file, text: readFileSync(join(lessonsDir, file), 'utf8') }))
      .filter(({ text }) => /^area: vocabulario/m.test(text));
    assert.ok(vocabulary.length >= 8);

    for (const { file, text } of vocabulary) {
      const pairs = extractPairs(text);
      assert.ok(pairs.length >= 10, `${file}: ${pairs.length} pairs for the memory game`);
      assert.ok(hotSeatWords(pairs).length >= 10, `${file}: not enough words for Hot Seat`);
      assert.ok(pairs.filter(isSpellable).length >= 5, `${file}: not enough words to unscramble`);
      for (const { en: word, pt } of pairs) assert.ok(!/[<>*]|\.\./.test(word + pt), `${file}: ${word} = ${pt}`);
    }
  });
});

describe('words from the English lessons', () => {
  const folder = join(lessonsDir, '..', 'lessons-en');
  const vocabulary = (existsSync(folder) ? readdirSync(folder) : [])
    .map((file) => ({ file, text: readFileSync(join(folder, file), 'utf8') }))
    .filter(({ text }) => /^area: vocabulario/m.test(text));

  test('reads word and number tables, and marks the definitions', () => {
    const markdown = [
      table('| Word | Meaning |', `| ${en('kitchen')} | the room where you cook |`, `| ${en('mum / dad')} | your mother / your father |`),
      '',
      table('| Number | English |', `| 1 | ${en('one')} |`),
    ].join('\n');

    assert.deepEqual(
      extractPairs(markdown).map(({ en, pt, definition }) => [en, pt, Boolean(definition)]),
      [['kitchen', 'the room where you cook', true], ['mum', 'your mother', true], ['dad', 'your father', true], ['one', '1', false]],
    );
  });

  test('a definition is one meaning, with or without its article', () => {
    const word = (en: string, pt: string) => ({ en, pt, definition: true });
    assert.ok(sharesMeaning(word('sofa', 'A long, soft seat'), word('couch', 'long, soft seat')));
    assert.ok(!sharesMeaning(word('sofa', 'a long, soft seat'), word('pillow', 'a bag, soft')));
    assert.ok(!sharesMeaning(word('son', 'a boy or girl'), word('girl', 'girl')));
    assert.ok(overlaps(word('son', 'your male child'), word('child', 'a young person')));
  });

  test('the games keep the mark on the words they play with', () => {
    assert.deepEqual(hotSeatWords([{ en: 'Hello!', pt: 'a greeting', definition: true }]), [{ en: 'Hello', pt: 'a greeting', definition: true }]);
  });

  test('every vocabulary lesson has enough words, and no definition gives its word away', { skip: !vocabulary.length }, () => {
    for (const { file, text } of vocabulary) {
      const pairs = extractPairs(text);
      assert.ok(pairs.length >= 10, `${file}: ${pairs.length} pairs for the memory game`);
      assert.ok(hotSeatWords(pairs).length >= 10, `${file}: not enough words for Hot Seat`);
      assert.ok(pairs.filter(isSpellable).length >= 5, `${file}: not enough words to unscramble`);
      for (const { en: word, pt, definition } of pairs) {
        assert.ok(!/[<>*]|\.\./.test(word + pt), `${file}: ${word} = ${pt}`);
        const given = definition && new RegExp(`(^|[^a-z])${word.toLowerCase().replace(/[^a-z' -]/g, '')}($|[^a-z])`).test(pt.toLowerCase());
        assert.ok(!given, `${file}: ${word} = ${pt}`);
        for (const part of `${word} ${pt}`.split(/\s+/)) assert.ok(part.length <= 14, `${file}: ${part}`);
      }
    }
  });
});

describe('shared rules', () => {
  test('shuffle keeps every item and leaves the original alone', () => {
    const items = [1, 2, 3, 4, 5];
    assert.deepEqual(shuffle(items, () => 0).sort(), items);
    assert.deepEqual(items, [1, 2, 3, 4, 5]);
  });

  test('winners reports ties', () => {
    assert.deepEqual(winners([1, 3, 2]), [1]);
    assert.deepEqual(winners([2, 0, 2]), [0, 2]);
  });
});

describe('memory game', () => {
  const cards: Card[] = [
    { pair: 0, lang: 'en', text: 'dog' },
    { pair: 1, lang: 'en', text: 'cat' },
    { pair: 0, lang: 'pt-BR', text: 'cachorro' },
    { pair: 1, lang: 'pt-BR', text: 'gato' },
  ];
  const play = (first: number, second: number, state = newGame(cards, 2)) => flip(flip(state, first), second);

  test('a deck has both cards of each chosen pair', () => {
    const pairs = Array.from({ length: 12 }, (_, index) => ({ en: `word${index}`, pt: `palavra${index}` }));
    const deck = createDeck(pairs, 8);
    assert.equal(deck.length, 16);
    for (let pair = 0; pair < 8; pair += 1) {
      assert.deepEqual(deck.filter((card) => card.pair === pair).map((card) => card.lang).sort(), ['en', 'pt-BR']);
    }
  });

  test('a pair scores and the same team plays again', () => {
    const move = play(0, 2);
    assert.ok(isMatch(move));
    const state = settle(move);
    assert.deepEqual(state.scores, [1, 0]);
    assert.equal(state.team, 0);
    assert.deepEqual(state.matched, [0, 2]);
    assert.ok(!isOver(state));
    assert.ok(isOver(settle(play(1, 3, state))));
  });

  test('a miss turns the cards down and passes the turn', () => {
    const state = settle(play(0, 1));
    assert.deepEqual([state.scores, state.team, state.open, state.matched], [[0, 0], 1, [], []]);
  });

  test('ignores a third card, the same card and a card already matched', () => {
    const two = play(0, 1);
    assert.equal(flip(two, 2), two);
    const one = flip(newGame(cards, 2), 0);
    assert.equal(flip(one, 0), one);
    const matched = settle(play(0, 2));
    assert.equal(flip(matched, 0), matched);
    assert.equal(settle(one), one);
  });
});

describe('hot seat', () => {
  const pairs = [{ en: 'dog', pt: 'cachorro' }, { en: 'cat', pt: 'gato' }, { en: 'fish', pt: 'peixe' }];

  test('a right guess scores and changes the word; a skip only changes the word', () => {
    const start = newMatch(pairs, 3, () => 0);
    const scored = correct(start);
    assert.deepEqual([scored.scores, scored.turnPoints], [[1, 0, 0], 1]);
    assert.notEqual(currentWord(scored).en, currentWord(start).en);
    const skipped = skip(scored);
    assert.deepEqual(skipped.scores, [1, 0, 0]);
    assert.notEqual(currentWord(skipped).en, currentWord(scored).en);
  });

  test('the next team starts from zero with a new word, and the turns go round', () => {
    const first = correct(newMatch(pairs, 2));
    const second = nextTeam(first);
    assert.deepEqual([second.team, second.turnPoints, second.position], [1, 0, first.position + 1]);
    assert.equal(nextTeam(second).team, 0);
  });

  test('no word repeats until the deck runs out, and the next pass does not repeat the last one', () => {
    for (const random of [() => 0, () => 0.5, () => 0.999999]) {
      let state = newMatch(pairs, 2, random);
      const seen: string[] = [];
      for (let step = 0; step < pairs.length * 2; step += 1) {
        seen.push(currentWord(state).en);
        state = skip(state, random);
      }
      assert.equal(new Set(seen.slice(0, pairs.length)).size, pairs.length);
      assert.equal(new Set(seen.slice(pairs.length)).size, pairs.length);
      assert.notEqual(seen[pairs.length], seen[pairs.length - 1]);
    }
  });

  test('keeps sentences out of the guessing', () => {
    for (const word of ['kitchen', 'living room', 'rice and beans']) assert.ok(isGuessable({ en: word, pt: '' }), word);
    for (const text of ['How are you?', 'Yes, I do', 'He is wearing glasses', "He's from Recife", "I'm from Brazil", "I'm Ana"]) assert.ok(!isGuessable({ en: text, pt: '' }), text);
    assert.deepEqual(hotSeatWords([{ en: 'Hello!', pt: 'Olá!' }]), [{ en: 'Hello', pt: 'Olá' }]);
  });

  test('counts whole seconds down to zero', () => {
    assert.equal(secondsLeft(60_000, 0), 60);
    assert.equal(secondsLeft(60_000, 59_001), 1);
    assert.equal(secondsLeft(60_000, 61_000), 0);
  });
});

describe('unscramble', () => {
  const pairs = [{ en: 'living room', pt: 'sala' }, { en: 'cat', pt: 'gato' }];
  /** Places every letter in the right order. */
  const solve = (state: UnscrambleState) => {
    for (const letter of lettersOf(scrambledWord(state).en)) {
      state = pick(state, state.tiles.findIndex((tile, index) => tile === letter && !state.picked.includes(index)));
    }
    return state;
  };

  test('keeps words that can be rebuilt letter by letter', () => {
    for (const word of ['cat', 'living room', 'T-shirt', "o'clock"]) assert.ok(isSpellable({ en: word, pt: '' }), word);
    for (const text of ['ox', 'How are you?', 'rice and beans', 'twenty-one thousand', '10']) assert.ok(!isSpellable({ en: text, pt: '' }), text);
  });

  test('mixes every letter and never leaves the answer on screen', () => {
    assert.deepEqual(scramble('Living room').sort(), lettersOf('livingroom').sort());
    for (const random of [() => 0, () => 0.999999]) assert.notEqual(scramble('cat', random).join(''), 'cat');
  });

  test('the right word scores once for the team in turn', () => {
    const solved = solve(newSpelling(pairs, 2));
    assert.ok(solved.solved);
    assert.deepEqual(solved.scores, [1, 0]);
    assert.equal(undo(solved), solved);
    assert.equal(passTurn(solved), solved);
    const next = nextWord(solved);
    assert.deepEqual([next.team, next.solved, next.picked], [1, false, []]);
    assert.notEqual(scrambledWord(next).en, scrambledWord(solved).en);
  });

  test('a tile is used once and can be taken back', () => {
    const one = pick(newSpelling(pairs, 2), 0);
    assert.equal(pick(one, 0), one);
    assert.equal(pick(one, 99), one);
    assert.deepEqual(undo(one).picked, []);
  });

  test('passing keeps the word for the next team', () => {
    const start = pick(newSpelling(pairs, 3), 0);
    const passed = passTurn(start);
    assert.deepEqual([passed.team, passed.picked, passed.position], [1, [], start.position]);
  });

  test('hints fix mistakes and always leave the last letter', () => {
    let state = newSpelling(pairs, 2);
    const target = lettersOf(scrambledWord(state).en).join('');
    state = pick(state, state.tiles.findIndex((tile) => tile !== target[0]));
    state = hint(state);
    assert.equal(answer(state), target.slice(0, 1));
    for (let times = 0; times < 20; times += 1) state = hint(state);
    assert.equal(answer(state), target.slice(0, -1));
    assert.ok(!state.solved);
  });
});

describe('soundtrack', () => {
  test('the loop opens with a low hit, repeats and speeds up near the end', () => {
    assert.ok(notesAt(0, false).some((note) => note.voice === 'thump'));
    assert.deepEqual(notesAt(STEPS_PER_LOOP, false), notesAt(0, false));
    assert.ok(tempo(true) > tempo(false));
    for (let step = 0; step < STEPS_PER_LOOP; step += 1) for (const note of notesAt(step, true)) assert.ok(note.frequency > 0);
  });
});

describe('pictures', () => {
  const pictured = (lesson: string) => picturePairs(extractPairs(readFileSync(join(lessonsDir, `${lesson}.md`), 'utf8')));

  test('listed themes meet the picture minimum', () => {
    for (const lesson of ['casa-e-objetos', 'comida-e-bebidas', 'cores-e-roupas', 'familia', 'numeros-e-idade', 'rotina-diaria']) {
      assert.ok(pictured(lesson).length >= MIN_PICTURES, `${lesson}: ${pictured(lesson).length}`);
    }
  });

  test('words without a picture are left out and no picture repeats', () => {
    const words = [{ en: 'Apple', pt: 'maçã' }, { en: 'between', pt: 'entre' }, { en: 'apple', pt: 'maçã' }];
    assert.deepEqual(picturePairs(words), [{ en: 'Apple', pt: '🍎' }]);
  });
});

describe('solo practice', () => {
  const pairs = ['kitchen', 'bedroom', 'garden', 'table', 'chair'].map((word) => ({ en: word, pt: `${word}-pt` }));

  test('one question per word, with the answer among the options', () => {
    const questions = buildQuestions(pairs, 4, true);
    assert.equal(new Set(questions.map((question) => question.pair.en)).size, 4);
    assert.deepEqual(questions.map((question) => question.kind), ['meaning', 'english', 'listen', 'write']);
    for (const question of questions.filter((item) => item.kind !== 'write')) {
      assert.equal(question.options.length, 3);
      assert.ok(question.options.includes(expected(question)));
    }
    assert.ok(buildQuestions(pairs, 5, false).every((question) => question.kind !== 'listen'));
  });

  test('the wrong options are of the same kind as the right one', () => {
    const mixed = [
      { en: 'red', pt: 'vermelho', group: 'colours' },
      { en: 'blue', pt: 'azul', group: 'colours' },
      { en: 'green', pt: 'verde', group: 'colours' },
      { en: 'shirt', pt: 'camisa', group: 'clothes' },
      { en: 'What are you wearing?', pt: 'O que você está vestindo?', group: 'talk' },
    ];
    for (const random of [() => 0, () => 0.999999]) {
      const question = buildQuestions(mixed, mixed.length, false, random).find((item) => item.pair.en === 'red' && item.kind !== 'write');
      if (question) assert.deepEqual(question.options.map((text) => text).sort(), question.kind === 'meaning' ? ['azul', 'verde', 'vermelho'] : ['blue', 'green', 'red']);
    }
  });

  test('accepts case, spacing and apostrophe differences in typed answers', () => {
    const question = { kind: 'write' as const, pair: { en: "o'clock", pt: 'em ponto' }, options: [] };
    assert.ok(isRight(question, '  O’Clock. '));
    assert.ok(!isRight(question, 'oclock'));
  });

  test('a missed question comes back once and does not count as right', () => {
    let state = newRound(buildQuestions(pairs, 2, false));
    const first = currentQuestion(state)!;
    state = respond(state, 'wrong');
    assert.deepEqual([state.done, state.queue.length, state.missed], [0, 2, [first.pair]]);
    state = respond(state, expected(currentQuestion(state)!));
    state = respond(state, expected(currentQuestion(state)!));
    assert.deepEqual([state.done, state.right, state.queue.length], [2, 1, 0]);
    const failed = respond(respond(newRound([first]), 'wrong'), 'wrong');
    assert.deepEqual([failed.done, failed.right, failed.queue.length], [1, 0, 0]);
  });
});

describe('no wrong answer is also right', () => {
  const alike = [
    ['Hello!', 'Hi!'],
    ['Goodbye', 'Bye!'],
    ["I'm fine, thanks", "I'm good, thanks"],
    ['My name is Ana', "I'm Ana"],
    ['mission', 'quest'],
    ['son', 'child'],
    ['daughter', 'child'],
    ['husband', 'partner'],
    ['wife', 'partner'],
    ['in', 'on'],
    ['trousers', 'jeans'],
    ['shoes', 'trainers'],
    ['kind', 'friendly'],
    ['waypoint', 'marker'],
  ];
  const themes = readdirSync(lessonsDir)
    .map((file) => readFileSync(join(lessonsDir, file), 'utf8'))
    .filter((markdown) => /^area: vocabulario/m.test(markdown))
    .map((markdown) => extractPairs(markdown));
  const all = themes.flat();
  const pools = [...themes, all];
  const rivals = (english: string) => alike.flatMap(([a, b]) => (a === english ? [b] : b === english ? [a] : []));
  const seeded = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

  test('the listed words still exist in the lessons', () => {
    for (const english of alike.flat()) assert.ok(all.some((pair) => pair.en === english), english);
  });

  test('solo practice never offers a second right answer', () => {
    for (const pool of pools) {
      for (let seed = 1; seed <= 60; seed += 1) {
        for (const question of buildQuestions(pool, pool.length, true, seeded(seed))) {
          const side = question.kind === 'meaning' ? 'pt' : 'en';
          const unfair = pool.filter((other) => rivals(question.pair.en).includes(other.en)).map((other) => other[side]);
          for (const text of unfair) assert.ok(!question.options.includes(text), `${question.pair.en}: ${text}`);
          assert.equal(new Set(question.options).size, question.options.length);
        }
      }
    }
  });

  test('memory never deals two words that mean the same', () => {
    for (const pool of pools) {
      for (let seed = 1; seed <= 60; seed += 1) {
        const dealt = createDeck(pool, 10, seeded(seed)).filter((card) => card.lang === 'en').map((card) => card.text);
        for (const english of dealt) assert.ok(!rivals(english).some((other) => dealt.includes(other)), english);
      }
    }
  });

  test('typing another word for the same thing counts', () => {
    const question = { kind: 'write' as const, pair: { en: 'Goodbye', pt: 'Adeus, tchau' }, options: [] };
    assert.ok(isRight(question, 'bye'));
    assert.ok(!isRight(question, 'hello'));
  });
});

describe('solo hot seat', () => {
  const deck = [{ en: 'Goodbye', pt: 'Adeus, tchau' }, { en: 'Bye', pt: 'Tchau' }, { en: 'living room', pt: 'sala' }, { en: 'T-shirt', pt: 'camiseta' }];

  test('the word starts as blanks with only its first letters', () => {
    const gap = '\u00a0';
    assert.equal(mask('living room', 1), ['l', '_', '_', '_', '_', '_'].join(gap) + '   ' + ['_', '_', '_', '_'].join(gap));
    assert.equal(mask('T-shirt', 2), ['T', '-', 's', '_', '_', '_', '_'].join(gap));
  });

  test('any word that fits the clue counts, and no other', () => {
    assert.ok(isTypedRight(deck[0], '  bye ', deck));
    assert.ok(isTypedRight(deck[2], 'Living  Room', deck));
    assert.ok(!isTypedRight(deck[2], 'bye', deck));
  });

  test('a word equal to its translation is not asked', () => {
    assert.ok(!hasClue({ en: 'banana', pt: 'Banana' }));
    assert.ok(!hasClue({ en: 'sofa', pt: 'sofá' }));
    assert.ok(!hasClue({ en: 'jeans', pt: 'calça jeans' }));
    assert.ok(hasClue(deck[3]));
  });
});

describe('cards on a small screen', () => {
  const vocabulary = readdirSync(lessonsDir)
    .map((file) => readFileSync(join(lessonsDir, file), 'utf8'))
    .filter((markdown) => /^area: vocabulario/m.test(markdown))
    .flatMap((markdown) => extractPairs(markdown));

  // The page shrinks a card's text until its longest word fits, down to a 320px screen.
  test('no word is longer than what was checked on the narrowest phone', () => {
    for (const { en, pt } of vocabulary) {
      for (const word of `${en} ${pt}`.split(/\s+/)) assert.ok(word.length <= 14, word);
    }
  });

  test('memory never deals two identical cards', () => {
    const deck = createDeck([{ en: 'banana', pt: 'Banana' }, { en: 'apple', pt: 'maçã' }], 2);
    assert.deepEqual(deck.map((card) => card.text).sort(), ['apple', 'maçã']);
  });

  test('listed words have no picture', () => {
    const pictured = picturePairs(vocabulary);
    const pictureOf = (word: string) => pictured.find((pair) => pair.en.toLowerCase() === word)?.pt;
    assert.equal(pictureOf('bedroom'), undefined);
    assert.equal(pictureOf('have dinner'), undefined);
    assert.equal(pictureOf('dad'), '🧔');
  });
});
