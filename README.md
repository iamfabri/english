# Teacher Fabri

English lessons explained in Brazilian Portuguese. Static site built with Astro and TypeScript:
no backend, no accounts, no tracking.

## Requirements

Node.js 22.23.4 or newer.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Development server at http://localhost:4321 |
| `npm run build` | Static build into `dist/` |
| `npm run preview` | Serve the last build |
| `npm test` | Type check, unit tests and build tests |

## Documentation (in Portuguese)

- [Architecture and decisions](docs/ARCHITECTURE.md)
- [Adding lessons](docs/ADDING-LESSONS.md)

## Publishing

Every push to `main` runs the tests and deploys to GitHub Pages.

## License

All rights reserved. See [LICENSE](LICENSE). Suggestions through issues only.
