/** Games listed in the Classroom Games area. `path` is a page of this portal; `href` is external. */
export interface Game {
  id: string;
  title: string;
  lang: 'pt-BR' | 'en';
  summary: string;
  path?: string;
  href?: string;
}

export const games: Game[] = [
  {
    id: 'memory',
    title: 'Memória em inglês',
    lang: 'pt-BR',
    summary: 'Vire duas cartas e junte a palavra em inglês à tradução ou à figura. Sozinho ou em equipes.',
    path: 'classroom-games/memory/',
  },
  {
    id: 'hot-seat',
    title: 'Hot Seat',
    lang: 'en',
    summary: 'Adivinhe a palavra contra o relógio: em equipes, pelas dicas dos colegas; sozinho, pela tradução e pela primeira letra.',
    path: 'classroom-games/hot-seat/',
  },
  {
    id: 'unscramble',
    title: 'Palavra embaralhada',
    lang: 'pt-BR',
    summary: 'Coloque as letras em ordem e monte a palavra em inglês, com a tradução como pista. Sozinho ou em equipes.',
    path: 'classroom-games/unscramble/',
  },
  {
    id: 'practice',
    title: 'Treino rápido',
    lang: 'pt-BR',
    summary: 'Para praticar sozinho: dez perguntas com áudio, correção na hora e revisão do que errar.',
    path: 'classroom-games/practice/',
  },
  {
    id: 'exchange-program',
    title: 'Exchange Program Game',
    lang: 'en',
    summary: 'Um intercâmbio em forma de jogo: escolha o destino, converse em inglês e guarde as palavras na mochila. Para turmas do 6º ao 9º ano. Funciona melhor no computador.',
    href: 'https://iamfabri.com/exchange-program-game/',
  },
];
