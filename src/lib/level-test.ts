/** Grammar level test, from A1 to C2. */
import type { Lang } from './i18n.ts';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Level = (typeof LEVELS)[number];

export const levelLabel = (level: Level, lang: Lang = 'pt'): string => (level === 'C2' ? (lang === 'en' ? 'C1 or above' : 'C1 ou acima') : level);

export const PER_LEVEL = 5;
export const PASS_MARK = 3;

export interface Question {
  level: Level;
  text: string;
  /** The first option is the right one; the page shuffles them. */
  options: [string, string, string];
  /** In Portuguese. */
  explanation: string;
  /** The same explanation, for the English site. */
  explanationEn: string;
  /** Lesson that covers the point, when there is one. */
  lesson?: string;
}

const q = (level: Level, text: string, options: Question['options'], explanation: string, explanationEn: string, lesson?: string): Question => ({
  level,
  text,
  options,
  explanation,
  explanationEn,
  lesson,
});

export const questions: Question[] = [
  q('A1', '___ you from Brazil?', ['Are', 'Is', 'Do'], 'Com you, o verb to be é are, e na pergunta ele vem na frente.', 'With “you”, the verb to be is “are”, and in a question it comes first.', 'verb-to-be'),
  q('A1', 'There ___ two windows in my room.', ['are', 'is', 'have'], 'Com um nome no plural usamos there are.', 'With a plural noun we use “there are”.', 'casa-e-objetos'),
  q('A1', 'My brother ___ football on Sundays.', ['plays', 'play', 'playing'], 'Com he, she e it o verbo recebe -s no Present Simple.', 'In the present simple, the verb takes -s after he, she and it.', 'simple-present'),
  q('A1', 'This is Ana, and this is ___ bag.', ['her', 'she', 'hers'], 'Antes do substantivo usamos o possessivo her.', 'Before a noun we use the possessive “her”.', 'possessivos'),
  q('A1', 'We have lunch ___ midday.', ['at', 'in', 'on'], 'Com horas usamos at.', 'We use “at” with clock times.', 'preposicoes-de-tempo-e-lugar'),

  q('A2', 'I ___ to the cinema last night.', ['went', 'go', 'have gone'], 'Last night é um tempo terminado: Past Simple.', '“Last night” is a finished time, so we use the past simple.', 'simple-past'),
  q('A2', 'Listen! Somebody ___ the piano.', ['is playing', 'plays', 'play'], 'Está acontecendo agora: Present Continuous.', 'It is happening now, so we use the present continuous.', 'present-continuous'),
  q('A2', 'A train is ___ than a bike.', ['faster', 'more fast', 'fastest'], 'Adjetivos curtos fazem o comparativo com -er.', 'Short adjectives form the comparative with -er.', 'comparativos'),
  q('A2', 'How ___ sugar do you want?', ['much', 'many', 'lot'], 'Sugar é incontável, então usamos much.', '“Sugar” is uncountable, so we use “much”.', 'artigos-e-quantificadores'),
  q('A2', 'We ___ visit my aunt tomorrow. We have already bought the tickets.', ['are going to', 'will to', 'going'], 'Plano já decidido: am, is ou are com going to.', 'For a plan already made, use am, is or are with “going to”.', 'future-simple'),

  q('B1', 'She ___ in this town since 2018.', ['has lived', 'lives', 'lived'], 'Começou no passado e continua: Present Perfect com since.', 'It began in the past and is still true: present perfect with “since”.', 'present-perfect'),
  q('B1', 'I did not hear the phone because I ___ a shower.', ['was having', 'have', 'am having'], 'Ação em andamento naquele momento do passado.', 'The action was in progress at that moment in the past.', 'past-continuous'),
  q('B1', 'If it rains, we ___ at home.', ['will stay', 'would stay', 'stayed'], 'Primeiro condicional: if com presente, depois will.', 'First conditional: “if” with the present, then “will”.', 'condicionais'),
  q('B1', 'You ___ wear a uniform at my school. It is optional.', ['don’t have to', 'mustn’t', 'haven’t to'], 'Don’t have to indica que não é obrigatório; mustn’t é proibição.', '“Don’t have to” means it is not necessary; “mustn’t” means it is forbidden.', 'modais'),
  q('B1', 'I ___ play the guitar, but I stopped years ago.', ['used to', 'use to', 'was used to'], 'Used to fala de um hábito antigo.', '“Used to” describes a past habit.', 'used-to'),

  q('B2', 'If I ___ more time, I would learn Italian.', ['had', 'have', 'would have'], 'Segundo condicional: if com passado, depois would.', 'Second conditional: “if” with the past, then “would”.', 'condicionais'),
  q('B2', 'This bridge ___ in 1890.', ['was built', 'built', 'has built'], 'Voz passiva no passado: was com particípio.', 'Past passive: “was” with the past participle.', 'voz-passiva'),
  q('B2', 'She asked me where ___.', ['I lived', 'did I live', 'do I live'], 'No discurso indireto a ordem é sujeito e depois verbo.', 'In reported questions the subject comes before the verb.', 'discurso-indireto'),
  q('B2', 'When the bus finally came, we ___ for an hour.', ['had been waiting', 'have been waiting', 'are waiting'], 'Quanto tempo algo vinha acontecendo antes de outro momento passado: Past Perfect Continuous.', 'For how long something had been going on before another past moment, use the past perfect continuous.', 'past-perfect-continuous'),
  q('B2', 'I wish I ___ speak French.', ['could', 'can', 'will'], 'Depois de wish o desejo sobre o presente vai para o passado.', 'After “wish”, a wish about the present moves into the past.', 'wish-e-if-only'),

  q('C1', 'Not only ___ late, but he also forgot the documents.', ['was he', 'he was', 'he has been'], 'Not only no começo da frase pede inversão.', '“Not only” at the start of a sentence needs inversion.', 'inversao'),
  q('C1', 'If she had taken that job, she ___ in London now.', ['would be living', 'will live', 'had lived'], 'Condicional misto: condição no passado, resultado no presente.', 'Mixed conditional: a past condition with a present result.', 'condicionais-mistas'),
  q('C1', 'He denied ___ the window.', ['having broken', 'to break', 'to have break'], 'Deny é seguido de verbo com -ing.', '“Deny” is followed by the -ing form.', 'gerundio-e-infinitivo'),
  q('C1', '___ the weather improve, we will have the party outside.', ['Should', 'Would', 'Might'], 'Should no começo da frase substitui if numa condição formal.', '“Should” at the start replaces “if” in a formal condition.', 'condicionais-formais'),
  q('C1', '___ all the evidence, the committee made its decision.', ['Having considered', 'Considering having', 'Having consider'], 'Having com particípio mostra a ação anterior.', '“Having” with a past participle shows the earlier action.', 'oracoes-participiais'),

  q('C2', 'Little ___ that his life was about to change.', ['did he know', 'he knew', 'he did know'], 'Little no começo da frase pede inversão.', '“Little” at the start of a sentence needs inversion.', 'inversao'),
  q('C2', 'It is high time we ___ something about it.', ['did', 'do', 'will do'], 'Depois de it is high time usamos o passado.', 'After “it is high time” we use the past.', 'wish-e-if-only'),
  q('C2', 'The doctor recommended that she ___ a week off work.', ['take', 'to take', 'will take'], 'Depois de recommend that pode vir o verbo base (subjuntivo).', 'After “recommend that” you can use the base verb (subjunctive).', 'subjuntivo'),
  q('C2', 'Hard ___ he tried, he couldn’t open it.', ['as', 'so', 'than'], 'Adjetivo ou advérbio com as quer dizer “por mais que”.', 'An adjective or adverb followed by “as” can mean “however much”.', 'concessao'),
  q('C2', 'Were it not for her help, we ___ lost.', ['would be', 'will be', 'had been'], 'Were it not for é um condicional formal, seguido de would.', '“Were it not for” is a formal condition, followed by “would”.', 'condicionais-formais'),
];

export interface LevelTest {
  /** Position in `questions`. */
  index: number;
  rightInLevel: number;
  /** Highest level passed so far. */
  passed: Level | null;
  missed: Question[];
  done: boolean;
}

export const newTest = (): LevelTest => ({ index: 0, rightInLevel: 0, passed: null, missed: [], done: false });

export const current = (state: LevelTest): Question | undefined => (state.done ? undefined : questions[state.index]);

/** Records an answer; `null` is "I don't know". */
export function respond(state: LevelTest, answer: string | null): LevelTest {
  const question = current(state);
  if (!question) return state;

  const right = answer === question.options[0];
  const rightInLevel = state.rightInLevel + (right ? 1 : 0);
  const missed = right ? state.missed : [...state.missed, question];
  const index = state.index + 1;
  if (index % PER_LEVEL !== 0) return { ...state, index, rightInLevel, missed };

  const passedThis = rightInLevel >= PASS_MARK;
  const passed = passedThis ? question.level : state.passed;
  return { index, rightInLevel: 0, passed, missed, done: !passedThis || index === questions.length };
}

/** The level to study next, or nothing when every level was passed. */
export const nextLevel = (passed: Level | null): Level | undefined => LEVELS[passed ? LEVELS.indexOf(passed) + 1 : 0];

/** What the result tells the learner to do next. */
export function advice(passed: Level | null, lang: Lang = 'pt'): string {
  const en = lang === 'en';
  if (passed === 'C2') {
    return en
      ? 'You passed every block, including the hardest one. This test cannot tell C1 and C2 apart.'
      : 'Você passou em todos os blocos, inclusive o mais difícil. Este teste não separa o C1 do C2.';
  }
  if (passed === 'C1') return en ? 'Next step: consolidate C1 and move on to C2.' : 'Próximo passo: consolidar o C1 e avançar para o C2.';
  return en ? `Next step: study level ${nextLevel(passed)}.` : `Próximo passo: estudar o nível ${nextLevel(passed)}.`;
}
