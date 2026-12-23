# Como adicionar uma aula

1. Crie `src/content/lessons/nome-da-aula.md`. O nome do arquivo vira o endereço
   (`/aulas/nome-da-aula/`).
2. Copie o modelo abaixo.
3. Rode `npm test`.

Para substituir um tema "Em breve" da gramática, use exatamente um destes nomes:
`simple-present`, `present-continuous` ou `simple-past`.

```markdown
---
title: Simple Present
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
- Arquivos começados por `_` são ignorados.
