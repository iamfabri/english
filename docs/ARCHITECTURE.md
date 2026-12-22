# Arquitetura

## Visão geral

```
src/content/lessons/*.md  → aulas (Markdown + metadados)
src/content.config.ts     → liga a pasta de aulas ao esquema
src/lib/lesson-schema.ts  → regras dos metadados e exercícios
src/lib/quiz.ts           → correção (função pura, testável)
src/lib/lessons.ts        → aulas publicadas
src/lib/areas.ts          → áreas e trilha de gramática (temas "Em breve")
src/lib/site.ts           → nome provisório da marca
src/lib/url.ts            → links internos com o subdiretório certo
src/layouts, components, pages, styles
tests/                    → testes com o test runner do Node
```

No build, o Astro lê as aulas, valida os metadados e gera HTML puro em `dist/`. O JavaScript
enviado ao navegador é pouco: correção e progresso dos exercícios e o índice da aula.

## Decisões

| Decisão | Motivo | Custo |
| --- | --- | --- |
| Astro estático | Hospeda em qualquer lugar, sem servidor | Sem contas nem progresso salvo |
| Exercícios no frontmatter | Uma aula é um só arquivo, validado no build | Só múltipla escolha e lacuna |
| Esquema estrito | Campo digitado errado derruba o build em vez de sumir | Campo novo exige mudar o esquema |
| Gabarito dentro do HTML | Não há backend; é prática, não prova | Quem inspecionar a página vê as respostas |
| `SITE_URL` e `BASE_PATH` por ambiente | O mesmo código serve em subdiretório e em domínio próprio | Todo link interno usa `url()` |
| CSS próprio; só os títulos em Fraunces, hospedada no portal | Identidade sem requisições a terceiros | Um pacote e cerca de 36 KB de fonte |
| Testes com `node --test` | Nenhuma biblioteca extra | Comportamento no navegador é testado à mão |
| TypeScript 6 | `@astrojs/check` ainda não aceita o 7 | Atualizar depois |

Dependências: `astro` (gera o site), `@astrojs/check` e `typescript` (checagem de tipos),
`@types/node` (tipos usados pela configuração e pelos testes) e `@fontsource-variable/fraunces`
(fonte dos títulos).

## Acessibilidade

Link para pular ao conteúdo, foco visível, navegação por teclado com elementos HTML nativos,
resultado anunciado por leitor de tela (`role="status"`), acerto e erro indicados por texto além
da cor, e `lang="en"` nos trechos em inglês. Ainda não houve teste com leitor de tela real.
