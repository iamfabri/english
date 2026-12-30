import { games } from './games/catalog.ts';

export const areaIds = ['gramatica', 'vocabulario', 'classroom-games', 'reading'] as const;
export type AreaId = (typeof areaIds)[number];

interface AreaText {
  title: string;
  summary: string;
  seoTitle: string;
}

export const areas: (AreaText & { id: AreaId; lang: 'pt-BR' | 'en'; en: AreaText })[] = [
  { id: 'gramatica', title: 'Gramática', lang: 'pt-BR', summary: 'A estrutura da língua, um tema por vez, do básico em diante.', seoTitle: 'Gramática inglesa explicada em português', en: { title: 'Grammar', summary: 'How the language works, one topic at a time, starting from the basics.', seoTitle: 'English grammar explained clearly' } },
  { id: 'vocabulario', title: 'Vocabulário', lang: 'pt-BR', summary: 'Palavras e expressões em inglês organizadas por tema, do básico em diante.', seoTitle: 'Vocabulário em inglês por tema', en: { title: 'Vocabulary', summary: 'English words and expressions grouped by theme, starting from the basics.', seoTitle: 'English vocabulary by theme' } },
  { id: 'classroom-games', title: 'Games', lang: 'en', summary: 'Jogos para praticar inglês na sala de aula ou sozinho, com as palavras das aulas.', seoTitle: 'Jogos para aprender inglês', en: { title: 'Games', summary: 'Games for practising English in class or on your own, with the words from the lessons.', seoTitle: 'Games for learning English' } },
  { id: 'reading', title: 'Reading', lang: 'en', summary: 'Textos em inglês por nível, com tradução e perguntas, para treinar a compreensão.', seoTitle: 'Textos em inglês do A1 ao C2', en: { title: 'Reading', summary: 'English texts by level, with questions to check your understanding.', seoTitle: 'English reading texts from A1 to C2' } },
];

/**
 * An area gets a page, a menu entry and an active home card once it has something to show.
 * Grammar always does, because of its list of topics.
 */
export function hasContent(area: AreaId, lessons: readonly { data: { area: AreaId } }[]): boolean {
  if (area === 'gramatica' || (area === 'classroom-games' && games.length > 0)) return true;
  return lessons.some((lesson) => lesson.data.area === area);
}

/** The grammar page groups the topics by subject. */
export const grammarGroups = [
  { id: 'base', name: 'Base', nameEn: 'Basics' },
  { id: 'tempos', name: 'Tempos verbais', nameEn: 'Tenses' },
  { id: 'modais', name: 'Modais e condicionais', nameEn: 'Modals and conditionals' },
  { id: 'comparar', name: 'Comparar', nameEn: 'Comparing' },
  { id: 'pronuncia', name: 'Pronúncia', nameEn: 'Pronunciation' },
  { id: 'estruturas', name: 'Montagem de frases', nameEn: 'Building sentences' },
  { id: 'expressoes', name: 'Expressões e phrasal verbs', nameEn: 'Idioms and phrasal verbs' },
  { id: 'avancado', name: 'Avançado (C1 e C2)', nameEn: 'Advanced (C1 and C2)' },
  { id: 'consulta', name: 'Tabelas para consultar', nameEn: 'Reference tables' },
] as const;

/** Grammar path, in reading order. */
export const grammarPath = [
  { id: 'verb-to-be', group: 'base', title: 'Verb to be', summary: 'Ser e estar: am, is e are.' },
  { id: 'pronomes-pessoais', group: 'base', title: 'Pronomes: sujeito e objeto', summary: 'I e me, he e him: quem faz e quem recebe.' },
  { id: 'possessivos', group: 'base', title: 'Possessivos: my, mine e o ’s', summary: 'My, mine, whose e o ’s de posse.' },
  { id: 'artigos-e-quantificadores', group: 'base', title: 'Artigos e quantificadores', summary: 'A, an, the, some, any, much e many.' },
  { id: 'plurais-e-demonstrativos', group: 'base', title: 'Plurais e this / that', summary: 'Plurais, this, that, these e those.' },
  { id: 'preposicoes-de-tempo-e-lugar', group: 'base', title: 'Preposições de tempo e lugar', summary: 'In, on, at e onde as coisas estão.' },
  { id: 'imperativo', group: 'base', title: 'Imperativo', summary: 'Instruções, pedidos, don’t e let’s.' },
  { id: 'preposicoes-com-verbos', group: 'base', title: 'Verbos com preposição', summary: 'Listen to, wait for, depend on e outros.' },
  { id: 'simple-present', group: 'tempos', title: 'Present Simple', summary: 'Rotinas, hábitos e verdades gerais.' },
  { id: 'adverbios-de-frequencia', group: 'tempos', title: 'Advérbios de frequência', summary: 'Always, never, how often e onde colocar.' },
  { id: 'perguntas-com-wh', group: 'tempos', title: 'Perguntas com what, where e how', summary: 'What, where, why, how e a ordem na pergunta.' },
  { id: 'present-continuous', group: 'tempos', title: 'Present Continuous', summary: 'O que está acontecendo agora.' },
  { id: 'present-simple-ou-continuous', group: 'tempos', title: 'Present Simple ou Continuous?', summary: 'Quando usar cada um.' },
  { id: 'simple-past', group: 'tempos', title: 'Past Simple', summary: 'Ações terminadas no passado.' },
  { id: 'past-continuous', group: 'tempos', title: 'Past Continuous', summary: 'O que estava acontecendo no passado.' },
  { id: 'future-simple', group: 'tempos', title: 'Future Simple', summary: 'Will e going to.' },
  { id: 'present-perfect', group: 'tempos', title: 'Present Perfect Simple', summary: 'O passado ligado ao presente.' },
  { id: 'present-perfect-continuous', group: 'tempos', title: 'Present Perfect Continuous', summary: 'Há quanto tempo algo vem acontecendo.' },
  { id: 'past-perfect', group: 'tempos', title: 'Past Perfect Simple', summary: 'O que já tinha acontecido.' },
  { id: 'past-simple-ou-present-perfect', group: 'tempos', title: 'Past Simple ou Present Perfect?', summary: 'Quando usar cada um.' },
  { id: 'past-perfect-continuous', group: 'tempos', title: 'Past Perfect Continuous', summary: 'Há quanto tempo algo vinha acontecendo.' },
  { id: 'future-continuous', group: 'tempos', title: 'Future Continuous', summary: 'O que estará acontecendo.' },
  { id: 'future-perfect', group: 'tempos', title: 'Future Perfect Simple', summary: 'O que já terá acontecido.' },
  { id: 'future-perfect-continuous', group: 'tempos', title: 'Future Perfect Continuous', summary: 'Por quanto tempo algo já estará acontecendo.' },
  { id: 'modais', group: 'modais', title: 'Verbos modais', summary: 'Can, must, have to e should.' },
  { id: 'condicionais', group: 'modais', title: 'Condicionais 0, 1 e 2', summary: 'Se isso acontecer, aquilo acontece.' },
  { id: 'comparativos', group: 'comparar', title: 'Comparativos', summary: 'Maior, menor, mais caro, melhor.' },
  { id: 'superlativos', group: 'comparar', title: 'Superlativos', summary: 'O maior, o mais caro, o melhor.' },
  { id: 'make-do-say-tell', group: 'estruturas', title: 'Make, do, say e tell', summary: 'Os quatro verbos que mais confundem.' },
  { id: 'gerundio-e-infinitivo', group: 'estruturas', title: 'Gerúndio e infinitivo', summary: 'Enjoy doing, want to do.' },
  { id: 'used-to', group: 'estruturas', title: 'Used to, be used to e get used to', summary: 'Costumava, estar acostumado e acostumar-se.' },
  { id: 'voz-passiva', group: 'estruturas', title: 'Voz passiva', summary: 'Quando quem faz a ação fica em segundo plano.' },
  { id: 'oracoes-relativas', group: 'estruturas', title: 'Orações relativas', summary: 'Who, which, that, where e whose.' },
  { id: 'discurso-indireto', group: 'estruturas', title: 'Discurso indireto', summary: 'Contar o que alguém disse.' },
  { id: 'perguntas-indiretas', group: 'estruturas', title: 'Perguntas indiretas', summary: 'Perguntas mais educadas: Could you tell me...?' },
  { id: 'question-tags', group: 'estruturas', title: 'Question tags', summary: 'O “né?” do inglês: isn’t it, don’t you.', lang: 'en' as const },
  { id: 'tempos-narrativos', group: 'avancado', title: 'Tempos narrativos', summary: 'Contar uma história, e o used to.' },
  { id: 'modais-no-passado', group: 'avancado', title: 'Modais no passado', summary: 'Must have, might have e should have.' },
  { id: 'condicionais-mistas', group: 'avancado', title: 'Terceiro condicional e mistas', summary: 'O que teria acontecido se.' },
  { id: 'wish-e-if-only', group: 'avancado', title: 'Wish e if only', summary: 'Desejos, arrependimentos e it’s time.' },
  { id: 'voz-passiva-avancada', group: 'avancado', title: 'Voz passiva avançada', summary: 'He is said to, e have something done.' },
  { id: 'oracoes-participiais', group: 'avancado', title: 'Orações participiais', summary: 'Having finished, seen from here.' },
  { id: 'frases-clivadas', group: 'avancado', title: 'Ênfase com cleft sentences', summary: 'It was Ana who, what I need is.' },
  { id: 'conectores', group: 'avancado', title: 'Conectores', summary: 'However, whereas, nevertheless.' },
  { id: 'inversao', group: 'avancado', title: 'Inversão', summary: 'Never have I, not only did they.' },
  { id: 'condicionais-formais', group: 'avancado', title: 'Condicionais formais', summary: 'Should you, were it not for, provided that.' },
  { id: 'subjuntivo', group: 'avancado', title: 'Subjuntivo', summary: 'I suggest that she be there.' },
  { id: 'concessao', group: 'avancado', title: 'Concessão avançada', summary: 'Hard as he tried, however much.' },
  { id: 'pronuncia-ed-e-s', group: 'pronuncia', title: 'Os finais -ed e -s', summary: 'Os sons do -ed e do -s no fim das palavras.' },
  { id: 'pronuncia-th', group: 'pronuncia', title: 'Os dois sons do th', summary: 'Os sons de think e de this.' },
  { id: 'pronuncia-vogais', group: 'pronuncia', title: 'Ship, sheep e outras vogais', summary: 'Ship ou sheep, full ou fool, bad ou bed.' },
  { id: 'prefixos-e-sufixos', group: 'estruturas', title: 'Prefixos e sufixos', summary: 'Como formar palavras: un-, -ful, -ness e -ly.' },
  { id: 'participios', group: 'estruturas', title: 'Particípios', summary: 'Bored ou boring, e o particípio depois de have e be.' },
  { id: 'phrasal-verbs-do-dia-a-dia', group: 'expressoes', title: 'Phrasal verbs do dia a dia', summary: 'Get up, turn off, look for e outros.' },
  { id: 'phrasal-verbs-trabalho-e-estudo', group: 'expressoes', title: 'Phrasal verbs de trabalho e estudo', summary: 'Os mais usados no escritório e na escola.' },
  { id: 'idioms-corpo', group: 'expressoes', title: 'Idioms com partes do corpo', summary: 'Expressões com mãos, pés, cabeça e mais.' },
  { id: 'idioms-comida-e-animais', group: 'expressoes', title: 'Idioms com comida e animais', summary: 'Piece of cake e outras.' },
  { id: 'idioms-trabalho-e-dinheiro', group: 'expressoes', title: 'Idioms de trabalho e dinheiro', summary: 'Expressões para o trabalho e as contas.' },
  { id: 'idioms-sentimentos', group: 'expressoes', title: 'Idioms para falar de sentimentos', summary: 'Alegria, nervosismo, raiva e tristeza.' },
  { id: 'idioms-conversa', group: 'expressoes', title: 'Idioms para a conversa', summary: 'Para soar mais natural no dia a dia.' },
  { id: 'falsos-cognatos', group: 'expressoes', title: 'Falsos cognatos', summary: 'Actually, pretend, parents e outras.' },
  { id: 'os-12-tempos', group: 'consulta', title: 'Quadro dos 12 tempos', summary: 'Todos os tempos verbais lado a lado.' },
  { id: 'verbos-irregulares', group: 'consulta', title: 'Verbos irregulares', summary: 'Lista com tradução, áudio e treino.' },
];

/** Vocabulary path, in reading order. */
export const vocabularyPath = [
  { id: 'cumprimentos-e-apresentacoes', title: 'Cumprimentos e apresentações em inglês', summary: 'Dizer olá, o nome, de onde você é e se despedir.' },
  { id: 'numeros-e-idade', title: 'Números, idade e informações pessoais', summary: 'Contar, dizer a idade e dar dados pessoais.' },
  { id: 'familia', title: 'Família e descrição de pessoas', summary: 'Falar de parentes e descrever pessoas.' },
  { id: 'dias-da-semana', title: 'Dias da semana', summary: 'Os dias, hoje, amanhã e quando usar on e at.' },
  { id: 'rotina-diaria', title: 'Rotina diária e horários', summary: 'Falar do dia a dia e dizer as horas.' },
  { id: 'casa-e-objetos', title: 'Casa, objetos e localização', summary: 'Cômodos, objetos e onde as coisas estão.' },
  { id: 'comida-e-bebidas', title: 'Comida e bebidas', summary: 'Pedir e falar do que você come e bebe.' },
  { id: 'cores-e-roupas', title: 'Cores, roupas e aparência', summary: 'Cores, roupas e como as pessoas se parecem.' },
  { id: 'cidade-e-direcoes', title: 'Cidade e direções', summary: 'Lugares da cidade e como pedir e dar direções.' },
  { id: 'compras-e-precos', title: 'Compras e preços', summary: 'Perguntar preços, experimentar e pagar.' },
  { id: 'clima-e-estacoes', title: 'Clima e estações', summary: 'Falar do tempo e das estações do ano.' },
  { id: 'escola-e-trabalho', title: 'Escola e trabalho', summary: 'Matérias, profissões e rotina de estudo e trabalho.' },
  { id: 'saude-e-farmacia', title: 'Saúde: no médico e na farmácia', summary: 'Sintomas, partes do corpo, médico e farmácia.' },
  { id: 'viagem-e-transporte', title: 'Viagem: aeroporto, hotel e transporte', summary: 'Aeroporto, hotel e como se locomover.' },
  { id: 'ingles-para-gamers', title: 'Inglês para gamers: vocabulário de jogos de mundo aberto', summary: 'Mapa, missões, progresso e personagens em jogos de mundo aberto.' },
  { id: 'animais', title: 'Animais: de estimação, da fazenda e selvagens', summary: 'Bichos de estimação, da fazenda, selvagens e o veterinário.' },
  { id: 'esportes-e-exercicios', title: 'Esportes e exercícios', summary: 'Esportes com play, go e do, academia e partidas.' },
  { id: 'tempo-livre-e-hobbies', title: 'Tempo livre e hobbies', summary: 'Do que você gosta, com que frequência e como convidar.' },
  { id: 'cozinha-e-receitas', title: 'Cozinha e receitas', summary: 'Utensílios, verbos de preparo e medidas.' },
  { id: 'restaurante-e-cafe', title: 'Restaurante e café', summary: 'Reservar, pedir, reclamar e pagar.' },
  { id: 'celular-e-internet', title: 'Celular e internet', summary: 'Aparelho, mensagens, senhas e conexão.' },
  { id: 'sentimentos-e-personalidade', title: 'Sentimentos e personalidade', summary: 'Como você se sente e como as pessoas são.' },
  { id: 'tarefas-de-casa', title: 'Tarefas de casa', summary: 'Limpar, lavar, arrumar e dividir o serviço.' },
  { id: 'festas-e-comemoracoes', title: 'Festas e comemorações', summary: 'Aniversários, casamentos, datas do ano e bons desejos.' },
].map((topic) => ({ ...topic, lang: 'pt-BR' as const }));

