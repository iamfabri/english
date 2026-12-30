import type { SkillCode } from '../curriculum.ts';

/** Games listed in the Classroom Games area. `path` is a page of this portal; `href` is external. */
export interface Game {
  id: string;
  title: string;
  lang: 'pt-BR' | 'en';
  summary: string;
  path?: string;
  href?: string;
  skills?: SkillCode[];
  /** Text of the English version of the site. */
  en: { title: string; summary: string };
}

export const games: Game[] = [
  {
    id: 'memory',
    title: 'Memória em inglês',
    lang: 'pt-BR',
    summary: 'Vire duas cartas e junte a palavra em inglês à tradução ou à figura. Sozinho ou em equipes.',
    path: 'classroom-games/memory/',
    skills: ['EF06LI11'],
    en: { title: 'Memory game', summary: 'Turn over two cards and match the English word with its meaning or picture. Play alone or in teams.' },
  },
  {
    id: 'hot-seat',
    title: 'Hot Seat',
    lang: 'en',
    summary: 'Adivinhe a palavra contra o relógio: em equipes, pelas dicas dos colegas; sozinho, pela tradução e pela primeira letra.',
    path: 'classroom-games/hot-seat/',
    skills: ['EF07LI01', 'EF06LI11'],
    en: { title: 'Hot Seat', summary: 'Guess the word against the clock: in teams, from your classmates’ clues; alone, from the meaning and the first letter.' },
  },
  {
    id: 'unscramble',
    title: 'Palavra embaralhada',
    lang: 'pt-BR',
    summary: 'Coloque as letras em ordem e monte a palavra em inglês, com a tradução como pista. Sozinho ou em equipes.',
    path: 'classroom-games/unscramble/',
    skills: ['EF06LI11'],
    en: { title: 'Word scramble', summary: 'Put the letters in order to build the English word, with its meaning as a clue. Play alone or in teams.' },
  },
  {
    id: 'practice',
    title: 'Treino rápido',
    lang: 'pt-BR',
    summary: 'Para praticar sozinho: dez perguntas com áudio, correção na hora e revisão do que errar.',
    path: 'classroom-games/practice/',
    skills: ['EF06LI11'],
    en: { title: 'Quick practice', summary: 'Practise on your own: ten questions with audio, instant feedback and a review of what you missed.' },
  },
  {
    id: 'chalk-dash',
    title: 'Corrida do Giz',
    lang: 'pt-BR',
    summary: 'Corra pelo quadro, troque de faixa para pegar a palavra certa e pule o apagador. A corrida acelera a cada acerto.',
    path: 'classroom-games/chalk-dash/',
    skills: ['EF06LI11'],
    en: { title: 'Chalk Dash', summary: 'Run across the board, change lanes to grab the right word and jump over the rubber. You speed up with every right word.' },
  },
  {
    id: 'word-workshop',
    title: 'Oficina de Palavras',
    lang: 'pt-BR',
    summary: 'Forme o máximo de palavras em inglês com as letras da tela antes de o tempo acabar. Três níveis.',
    path: 'classroom-games/word-workshop/',
    skills: [],
    en: { title: 'Word Workshop', summary: 'Make as many English words as you can from the letters on screen before time runs out. Three levels.' },
  },
  {
    id: 'exchange-program',
    title: 'Exchange Program Game',
    lang: 'en',
    summary: 'Um intercâmbio em forma de jogo: escolha o destino, converse em inglês e guarde as palavras na mochila. Para turmas do 6º ao 9º ano. Funciona melhor no computador.',
    href: 'https://iamfabri.com/exchange-program-game/',
    en: { title: 'Exchange Program Game', summary: 'A school exchange as a game: choose a destination, chat in English and keep new words in your backpack. For ages 11 to 15. Works best on a computer.' },
  },
];
