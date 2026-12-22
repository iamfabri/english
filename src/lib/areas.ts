export const areaIds = ['gramatica', 'vocabulario', 'classroom-games', 'reading'] as const;
export type AreaId = (typeof areaIds)[number];

export const areas: { id: AreaId; title: string; lang: 'pt-BR' | 'en'; summary: string }[] = [
  { id: 'gramatica', title: 'Gramática', lang: 'pt-BR', summary: 'A estrutura da língua, um tema por vez, do básico em diante.' },
  { id: 'vocabulario', title: 'Vocabulário', lang: 'pt-BR', summary: 'Palavras e expressões organizadas por tema.' },
  { id: 'classroom-games', title: 'Classroom Games', lang: 'en', summary: 'Jogos para praticar inglês em grupo.' },
  { id: 'reading', title: 'Reading', lang: 'en', summary: 'Textos curtos para treinar a compreensão.' },
];

/** Grammar path. A topic is "Em breve" until a lesson file with the same id exists. */
export const grammarPath = [
  { id: 'verb-to-be', title: 'Verb to be', summary: 'Ser e estar: am, is e are.' },
  { id: 'simple-present', title: 'Simple Present', summary: 'Rotinas, hábitos e verdades gerais.' },
  { id: 'present-continuous', title: 'Present Continuous', summary: 'O que está acontecendo agora.' },
  { id: 'simple-past', title: 'Simple Past', summary: 'Ações terminadas no passado.' },
];
