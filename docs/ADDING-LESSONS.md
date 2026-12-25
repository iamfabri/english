# Como adicionar uma aula

1. Crie `src/content/lessons/nome-da-aula.md`. O nome do arquivo vira o endereço
   (`/aulas/nome-da-aula/`).
2. Copie o modelo abaixo.
3. Rode `npm test`.

Para substituir um tema "Em breve" da gramática, use exatamente um destes nomes:
`simple-present`, `present-continuous` ou `simple-past`.

```markdown
---
title: Present Simple
description: Rotinas e hábitos no presente.
level: A1
order: 2
minutes: 20
draft: true
exercises:
  - type: choice
    question: "Complete: She ___ coffee."
    options: [drink, drinks]
    answer: drinks
    explanation: Com she, o verbo recebe -s.
  - type: gap
    question: "Complete com a negativa: I ___ like it."
    answers: ["do not", "don't"]
    explanation: Com I, a negativa usa do not.
---

## Primeira seção

Exemplo: <i lang="en">I wake up early.</i> (Eu acordo cedo.)
```

## Metadados

| Campo | Obrigatório | Regra |
| --- | --- | --- |
| `title` | sim | Texto |
| `description` | sim | Até 160 caracteres |
| `area` | não | `gramatica` (padrão), `vocabulario`, `classroom-games`, `reading` |
| `level` | sim | `A1`, `A2`, `B1` ou `B2` |
| `order` | sim | Inteiro positivo; define a ordem |
| `minutes` | sim | Inteiro positivo |
| `featured` | não | `true` coloca em destaque na home (deixe só uma) |
| `draft` | não | `true` não publica a aula |
| `exercises` | não | Lista de `choice` ou `gap` |

## Britânico e americano

A base é o inglês britânico. Cada aula deve ter uma seção `## Britânico e americano` (se não
houver diferença relevante, diga isso nela). Marque os exemplos com `<i lang="en-GB">` e
`<i lang="en-US">`. Nos exercícios de lacuna, aceite as duas grafias.

A `area` de uma aula é `gramatica` (padrão), `vocabulario`, `classroom-games` ou `reading`. A
primeira aula publicada de uma área cria a página dela e ativa o card na home.

## Cuidados

- Em `choice`, `answer` precisa ser idêntica a uma das opções. A pergunta pode ser em
  português; as opções são marcadas como inglês.
- Em `gap`, liste todas as respostas aceitas. Maiúsculas, ponto final e tipo de apóstrofo são
  ignorados.
- Coloque frases em inglês em `<i lang="en">...</i>`, para o leitor de tela pronunciar certo.
- Use `##` para seções (entram no índice "Nesta aula").
- Link para outra aula dentro do texto: evite. O teste de build exige que todo link comece
  com a pasta do site (`/english/...`), e o Markdown não conhece essa pasta. Cite o nome da
  aula; "Próxima aula" é gerada sozinha.
- Correção de erro: use `gap`, com a frase inteira em `answers`
  (ex.: `answers: ["She is very smart", "She's very smart"]`).
- `seoTitle` (opcional, até 50 caracteres): título específico da aba e do Google; o h1 continua
  `title`.
- Toda aula tem objetivo, diálogo, erros comuns e resumo.
- Arquivos começados por `_` são ignorados.

## Aulas de vocabulário: A1 introdutórias e A2 temáticas

- **A1 introdutória** (modelo: `cumprimentos-e-apresentacoes.md`): para quem começa do zero. Poucas
  expressões (cerca de 20), organizadas por situação, com formal x informal, ligação explícita
  com a gramática (ex.: am, is e are) e exercícios de reconhecimento e preenchimento.
- **A2 aprofundamento temático** (modelo: `ingles-para-gamers.md`): vocabulário de um interesse
  específico, com palavras de vários sentidos e mais termos. Indique na abertura que pede a
  base A1 e aponte a aula A1 em `related`.
- **Trilha:** `vocabularyPath` em `src/lib/areas.ts` lista as aulas planejadas, na ordem. Uma
  entrada aparece como "Em breve" até existir o arquivo com o mesmo id; ao criar a aula, use
  exatamente esse id. Cada aula resolve uma necessidade própria; evite aulas quase iguais.
- **Próxima aula:** por padrão é a seguinte da mesma área (por `order`). Use `next: id` no
  frontmatter para indicar outra (ex.: cumprimentos A1 → `verb-to-be`, em vez do A2 de gamers)
  ou `next: null` para nenhuma (aparece "Voltar para a área"). O build falha se o id não existir.
  Aulas A2 de aprofundamento ficam em `related`, que mostra o nível de cada aula.
- **Pronúncia:** use IPA de dicionário, rotule "britânico padrão" e "americano geral" e lembre
  que o "r" final varia por sotaque. Dê dicas em português só como apoio. Ainda não há áudio:
  mande o aluno ouvir a palavra em um dicionário online.
- **Respostas abertas:** se o enunciado não define a pessoa ou a forma, aceite as variantes
  válidas ou especifique a tradução pedida (ex.: "Meu nome é Leo" para esperar My).
- **Ligações:** gramática aponta para vocabulário e vice-versa por `related` (ex.: Verb to be →
  cumprimentos; Present Simple → rotina diária quando existir).

- **Estrutura (vale para A1 e A2):** Objetivo da aula (nível CEFR e o que a pessoa vai conseguir fazer) → Pronúncia
  (tabela com britânico e americano) → uma seção "Situação N" por contexto de uso, cada uma com
  tabela palavra, tradução e exemplo com tradução → palavras com mais de um sentido → diálogo
  original com tradução por fala → erros comuns → britânico e americano (só diferenças reais) →
  desafio de aplicação (resposta modelo em `<details>`) → resumo.
- **Título em português:** use `titleLang: pt-BR` (o padrão é `en`) e um `seoTitle` de até 50
  caracteres. O idioma vale para h1, breadcrumb, listas e botão "Próxima aula".
- **Aulas relacionadas:** campo `related: [id, id]` no frontmatter. O bloco aparece no fim da
  aula, com a base certa. O build falha se o id não existir ou for rascunho. Não ponha link
  dentro do texto (a regra da base continua valendo).
- **Menu:** uma área entra no menu e na home quando tem a primeira aula publicada; não há
  configuração extra.
- **Conteúdo:** exemplos e personagens originais, sem trechos, falas, nomes ou mapas de jogos.
  Citar um jogo só como exemplo de gênero e só com fato verificado (data, plataforma).
  Nada do Farol VII em outro conteúdo, exceto uma recomendação verificada e discreta.

## Palavras dos jogos

Os jogos de Classroom Games não têm lista própria: cada aula de vocabulário publicada vira um tema.
Entram as linhas de tabelas com as colunas `Inglês` (ou `Palavra`) e `Tradução`, nessa ordem, ou
`Número` e `Inglês`, com a célula em inglês escrita só como `<i lang="en">word</i>`. Frases com
reticências, com mais de quatro palavras ou com tradução longa ficam de fora. O teste
`tests/games.test.ts` falha se uma aula de vocabulário não render palavras suficientes.
