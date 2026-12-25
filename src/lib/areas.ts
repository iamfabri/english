import { games } from './games/catalog.ts';

export const areaIds = ['gramatica', 'vocabulario', 'classroom-games', 'reading'] as const;
export type AreaId = (typeof areaIds)[number];

export const areas: { id: AreaId; title: string; lang: 'pt-BR' | 'en'; summary: string }[] = [
  { id: 'gramatica', title: 'Gramática', lang: 'pt-BR', summary: 'A estrutura da língua, um tema por vez, do básico em diante.' },
  { id: 'vocabulario', title: 'Vocabulário', lang: 'pt-BR', summary: 'Palavras e expressões organizadas por tema.' },
  { id: 'classroom-games', title: 'Classroom Games', lang: 'en', summary: 'Jogos para praticar inglês, em grupo ou sozinho.' },
  { id: 'reading', title: 'Reading', lang: 'en', summary: 'Textos curtos para treinar a compreensão.' },
];

/**
 * An area gets a page, a menu entry and an active home card once it has something to show.
 * Grammar always does, because of its planned path.
 */
export function hasContent(area: AreaId, lessons: readonly { data: { area: AreaId } }[]): boolean {
  if (area === 'gramatica' || (area === 'classroom-games' && games.length > 0)) return true;
  return lessons.some((lesson) => lesson.data.area === area);
}

/** Grammar path. A topic is "Em breve" until a lesson file with the same id exists. */
export const grammarPath = [
  { id: 'verb-to-be', title: 'Verb to be', summary: 'Ser e estar: am, is e are.' },
  { id: 'simple-present', title: 'Present Simple', summary: 'Rotinas, hábitos e verdades gerais.' },
  { id: 'present-continuous', title: 'Present Continuous', summary: 'O que está acontecendo agora.' },
  { id: 'simple-past', title: 'Past Simple', summary: 'Ações terminadas no passado.' },
];

/**
 * Vocabulary path: A1 introductory lessons first, then A2 thematic deep dives. A topic is
 * "Em breve" until a lesson file with the same id exists.
 */
export const vocabularyPath = [
  { id: 'cumprimentos-e-apresentacoes', title: 'Cumprimentos e apresentações em inglês', summary: 'Dizer olá, o nome, de onde você é e se despedir.' },
  { id: 'numeros-e-idade', title: 'Números, idade e informações pessoais', summary: 'Contar, dizer a idade e dar dados pessoais.' },
  { id: 'familia', title: 'Família e descrição de pessoas', summary: 'Falar de parentes e descrever pessoas.' },
  { id: 'rotina-diaria', title: 'Rotina diária e horários', summary: 'Falar do dia a dia e dizer as horas.' },
  { id: 'casa-e-objetos', title: 'Casa, objetos e localização', summary: 'Cômodos, objetos e onde as coisas estão.' },
  { id: 'comida-e-bebidas', title: 'Comida e bebidas', summary: 'Pedir e falar do que você come e bebe.' },
  { id: 'cores-e-roupas', title: 'Cores, roupas e aparência', summary: 'Cores, roupas e como as pessoas se parecem.' },
  { id: 'ingles-para-gamers', title: 'Inglês para gamers: vocabulário de jogos de mundo aberto', summary: 'Mapa, missões, progresso e personagens em jogos de mundo aberto.' },
].map((topic) => ({ ...topic, lang: 'pt-BR' as const }));

