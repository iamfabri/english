/**
 * Curriculum skills shown on the portal, with the official wording copied verbatim.
 * Codes ending in MG come from the Currículo Referência de Minas Gerais; the others from the BNCC.
 */
export const skillTexts = {
  EF06LI02: 'Coletar informações do grupo, perguntando e respondendo sobre a família, os amigos, a escola e a comunidade.',
  EF06LI05: 'Aplicar os conhecimentos da língua inglesa para falar de si e de outras pessoas, explicitando informações pessoais e características relacionadas a gostos, preferências e rotinas.',
  EF06LI09: 'Localizar informações específicas em texto.',
  EF06LI11: 'Explorar ambientes virtuais e/ou aplicativos para construir repertório lexical na língua inglesa.',
  EF06LI16: 'Construir repertório relativo às expressões usadas para o convívio social e o uso da língua inglesa em sala de aula.',
  EF06LI17: 'Construir repertório lexical relativo a temas familiares (escola, família, rotina diária, atividades de lazer, esportes, entre outros).',
  EF06LI18: 'Reconhecer semelhanças e diferenças na pronúncia de palavras da língua inglesa e da língua materna e/ou outras línguas conhecidas.',
  EF06LI19: 'Utilizar o presente do indicativo para identificar pessoas (verbo to be) e descrever rotinas diárias.',
  EF06LI20: 'Utilizar o presente contínuo para descrever ações em progresso.',
  EF06LI21: 'Reconhecer o uso do imperativo em enunciados de atividades, comandos e instruções.',
  EF06LI22: 'Descrever relações por meio do uso de apóstrofo (’) + s.',
  EF06LI23: 'Empregar, de forma inteligível, os adjetivos possessivos.',
  EF07LI01: 'Interagir em situações de intercâmbio oral para realizar as atividades em sala de aula, de forma respeitosa e colaborativa, trocando ideias e engajando-se em brincadeiras e jogos.',
  EF07LI09: 'Selecionar, em um texto, a informação desejada como objetivo de leitura.',
  EF07LI15: 'Construir repertório lexical relativo a verbos regulares e irregulares (formas no passado), preposições de tempo (in, on, at) e conectores (and, but, because, then, so, before, after, entre outros).',
  EF07LI16: 'Reconhecer a pronúncia de verbos regulares no passado (-ed).',
  EF07LI17: 'Explorar o caráter polissêmico de palavras de acordo com o contexto de uso.',
  EF07LI18: 'Utilizar o passado simples e o passado contínuo para produzir textos orais e escritos, mostrando relações de sequência e causalidade.',
  EF07LI19: 'Discriminar sujeito de objeto utilizando pronomes a eles relacionados.',
  EF07LI20: 'Empregar, de forma inteligível, o verbo modal can para descrever habilidades (no presente e no passado).',
  EF08LI05: 'Inferir informações e relações que não aparecem de modo explícito no texto para construção de sentidos.',
  EF08LI13: 'Reconhecer sufixos e prefixos comuns utilizados na formação de palavras em língua inglesa.',
  EF08LI14: 'Utilizar formas verbais do futuro para descrever planos e expectativas e fazer previsões.',
  EF08LI15: 'Utilizar, de modo inteligível, as formas comparativas e superlativas de adjetivos para comparar qualidades e quantidades.',
  EF08LI16: 'Utilizar, de modo inteligível, corretamente, some, any, many, much.',
  EF08LI17: 'Empregar, de modo inteligível, os pronomes relativos (who, which, that, whose) para construir períodos compostos por subordinação.',
  EF09LI07: 'Identificar argumentos principais e as evidências/exemplos que os sustentam.',
  EF09LI14: 'Utilizar conectores indicadores de adição, condição, oposição, contraste, conclusão e síntese como auxiliares na construção da argumentação e intencionalidade discursiva.',
  EF09LI15: 'Empregar, de modo inteligível, as formas verbais em orações condicionais dos tipos 1 e 2 (If-clauses).',
  EF09LI16: 'Empregar, de modo inteligível, os verbos should, must, have to, may e might para indicar recomendação, necessidade ou obrigação e probabilidade.',
  EM13LGG104: 'Utilizar as diferentes linguagens, levando em conta seus funcionamentos, para a compreensão e produção de textos e discursos em diversos campos de atuação social.',
  EM13LGG107MG: 'Reconhecer e usar, produtiva e autonomamente, estratégias de ordenação temporal do discurso nos diversos tipos e gêneros textuais/discursivos, mantendo a coesão e a coerência na produção.',
  EM13LGG109MG: 'Reconhecer e usar mecanismos de coesão verbal e nominal nos diversos tipos e gêneros textuais/discursivos.',
  EM13LGG110MG: 'Inferir informações presentes em textos de diferentes tipos e gêneros textuais/discursivos.',
  EM13LGG306MG: 'Reconhecer efeitos de sentido do uso de metáforas, neologismos, jargões, gírias nos diversos gêneros textuais/discursivos.',
  EM13LGG402: 'Empregar, nas interações sociais, a variedade e o estilo de língua adequados à situação comunicativa, ao(s) interlocutor(es) e ao gênero do discurso, respeitando os usos das línguas por esse(s) interlocutor(es) e sem preconceito linguístico.',
} as const;

export type SkillCode = keyof typeof skillTexts;

export const skillCodes = Object.keys(skillTexts) as [SkillCode, ...SkillCode[]];

export const isMinasSkill = (code: SkillCode): boolean => code.endsWith('MG');

/** Heading of the block, naming only the documents the listed codes really come from. */
export function skillsHeading(codes: readonly SkillCode[]): string {
  if (codes.every(isMinasSkill)) return 'Habilidades do Currículo Referência de Minas Gerais';
  if (codes.some(isMinasSkill)) return 'Habilidades da BNCC e do Currículo Referência de Minas Gerais';
  return 'Habilidades da BNCC';
}
