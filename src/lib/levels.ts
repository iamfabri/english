/** The CEFR levels of the lessons, from the first steps to near-native. */
export const levelIds = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type LevelId = (typeof levelIds)[number];

export const levels: Record<LevelId, { name: string; nameEn: string; summary: string; summaryEn: string }> = {
  A1: { name: 'Iniciante', nameEn: 'Beginner', summary: 'Primeiras palavras, apresentações, rotina e frases curtas.', summaryEn: 'First words, introductions, routines and short sentences.' },
  A2: { name: 'Básico', nameEn: 'Elementary', summary: 'Situações do dia a dia, o passado e conversas simples.', summaryEn: 'Everyday situations, the past and simple conversations.' },
  B1: { name: 'Intermediário', nameEn: 'Intermediate', summary: 'Contar experiências, fazer planos e dar opinião.', summaryEn: 'Talking about experiences, making plans and giving opinions.' },
  B2: { name: 'Intermediário superior', nameEn: 'Upper intermediate', summary: 'Explicar, argumentar e entender textos mais longos.', summaryEn: 'Explaining, arguing and following longer texts.' },
  C1: { name: 'Avançado', nameEn: 'Advanced', summary: 'Falar e escrever com precisão, no registro certo.', summaryEn: 'Speaking and writing precisely, in the right register.' },
  C2: { name: 'Proficiente', nameEn: 'Proficient', summary: 'Nuances, ironia e estilo.', summaryEn: 'Nuance, irony and style.' },
};

export const levelAnchor = (id: LevelId) => `nivel-${id.toLowerCase()}`;
