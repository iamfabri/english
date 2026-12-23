# Teacher Fabri

[Português](#português) · [English](#english)

## Português

Aulas de inglês explicadas em português do Brasil. Site estático feito com Astro e TypeScript:
sem backend, sem contas, sem rastreamento.

### Requisitos

Node.js 22.23.4 ou mais novo.

### Comandos

| Comando | O que faz |
| --- | --- |
| `npm install` | Instala as dependências |
| `npm run dev` | Servidor de desenvolvimento em http://localhost:4321 |
| `npm run build` | Build estático em `dist/` |
| `npm run preview` | Serve o último build |
| `npm test` | Confere tipos, roda os testes unitários e os de build |

### Documentação

- [Arquitetura e decisões](docs/ARCHITECTURE.md)
- [Como adicionar aulas](docs/ADDING-LESSONS.md)

### Publicação

Todo push na `main` roda os testes e publica no GitHub Pages.

### Licença

Todos os direitos reservados. Veja [LICENSE](LICENSE). Sugestões somente por issues.

---

## English

English lessons explained in Brazilian Portuguese. Static site built with Astro and TypeScript:
no backend, no accounts, no tracking.

### Requirements

Node.js 22.23.4 or newer.

### Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Development server at http://localhost:4321 |
| `npm run build` | Static build into `dist/` |
| `npm run preview` | Serve the last build |
| `npm test` | Type check, unit tests and build tests |

### Documentation (in Portuguese)

- [Architecture and decisions](docs/ARCHITECTURE.md)
- [Adding lessons](docs/ADDING-LESSONS.md)

### Publishing

Every push to `main` runs the tests and deploys to GitHub Pages.

### License

All rights reserved. See [LICENSE](LICENSE). Suggestions through issues only.
