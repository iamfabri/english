/**
 * Builds the site at the domain root and under a subdirectory,
 * then checks that every internal link and asset exists.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const astro = join(root, 'node_modules', 'astro', 'bin', 'astro.mjs');
const outRoot = join(root, '.astro', 'test-dist');
const upcoming = ['Present Continuous', 'Simple Past', 'Classroom Games', 'Reading'];

after(() => rmSync(outRoot, { recursive: true, force: true }));

for (const base of ['/', '/fabri-english/']) {
  describe(`build with base ${base}`, () => {
    const outDir = join(outRoot, base === '/' ? 'root' : 'subdir');

    execFileSync(process.execPath, [astro, 'build', '--outDir', outDir], {
      cwd: root,
      env: { ...process.env, BASE_PATH: base, SITE_URL: 'https://example.com', ASTRO_TELEMETRY_DISABLED: '1' },
      stdio: 'pipe',
    });

    const pages = readdirSync(outDir, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'));
    const read = (file: string) => readFileSync(join(outDir, file), 'utf8');

    test('generates the expected pages', () => {
      for (const file of ['index.html', '404.html', 'gramatica/index.html', 'aulas/verb-to-be/index.html', 'aulas/ingles-para-gamers/index.html', 'aulas/cumprimentos-e-apresentacoes/index.html', 'vocabulario/index.html', 'sobre/index.html', 'contato/index.html', 'privacidade/index.html']) {
        assert.ok(existsSync(join(outDir, file)), `missing ${file}`);
      }
    });

    test('has no broken internal links, assets or anchors', () => {
      for (const page of pages) {
        const html = read(page);
        for (const [, target] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
          if (/^(https?:|data:)/.test(target)) continue;
          if (target.startsWith('#')) {
            assert.ok(html.includes(`id="${target.slice(1)}"`), `${page}: missing anchor ${target}`);
            continue;
          }
          assert.ok(target.startsWith(base), `${page}: ${target} ignores base ${base}`);
          const path = target.slice(base.length);
          const file = path === '' || path.endsWith('/') ? `${path}index.html` : path;
          assert.ok(existsSync(join(outDir, file)), `${page}: broken link ${target}`);
        }
      }
    });

    test('every page is in Portuguese, has one h1 and unique ids', () => {
      for (const page of pages) {
        const html = read(page);
        assert.match(html, /<html lang="pt-BR"/);
        assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${page}: h1 count`);
        const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
        assert.equal(new Set(ids).size, ids.length, `${page}: duplicated id`);
      }
    });

    test('keeps upcoming topics out of the header and never links them', () => {
      const header = read('index.html').match(/<header class="site-header"[\s\S]*?<\/header>/)![0];
      assert.ok(!header.includes('Em breve'));

      for (const page of ['index.html', 'gramatica/index.html']) {
        const html = read(page);
        const links = [...html.matchAll(/<a\s[^>]*>([\s\S]*?)<\/a>/g)].map((match) => match[1]);
        for (const topic of upcoming.filter((name) => page === 'index.html' || name.startsWith('Simple') || name.startsWith('Present'))) {
          assert.ok(html.includes(topic), `${page}: missing ${topic}`);
          assert.ok(!links.some((label) => label.includes(topic)), `${topic} should not be a link`);
        }
      }
    });

    test('publishes a sitemap with every public lesson and nothing else', () => {
      const xml = read('sitemap.xml');
      const origin = base === '/' ? 'https://example.com/' : 'https://example.com/fabri-english/';
      const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
      for (const path of ['', 'gramatica/', 'vocabulario/', 'aulas/verb-to-be/', 'aulas/simple-present/', 'aulas/ingles-para-gamers/', 'aulas/cumprimentos-e-apresentacoes/', 'sobre/', 'privacidade/']) {
        assert.ok(locs.includes(origin + path), `sitemap: missing ${origin + path}`);
      }
      assert.ok(locs.every((loc) => loc.startsWith(origin) && existsSync(join(outDir, loc.slice(origin.length), 'index.html'))), 'sitemap: every address is a built page');
      assert.ok(!locs.some((loc) => loc.includes('404') || loc.includes('contato')));
      assert.equal(new Set(locs).size, locs.length);
    });

    test('vocabulary lesson: Portuguese title language, menu entry, related lessons and area page', () => {
      const html = read('aulas/ingles-para-gamers/index.html');
      assert.match(html, /<h1 lang="pt-BR">Inglês para gamers/);
      assert.match(html, /<title>Inglês para gamers: vocabulário de mundo aberto \| Teacher Fabri<\/title>/);
      assert.match(html, /Nível A2 \(CEFR\)/);
      assert.ok(!html.includes('Farol'), 'no Farol VII link or mention until a verified pedagogical connection exists');
      const related = html.match(/<aside class="related"[\s\S]*?<\/aside>/)![0];
      for (const slug of ['simple-present', 'verb-to-be']) assert.ok(related.includes(`href="${base}aulas/${slug}/"`), `related: ${slug}`);
      const header = read('index.html').match(/<header class="site-header"[\s\S]*?<\/header>/)![0];
      assert.ok(header.includes(`href="${base}vocabulario/"`), 'menu links to the vocabulary area');
      assert.ok(read('vocabulario/index.html').includes(`href="${base}aulas/ingles-para-gamers/"`));
      assert.ok(read('index.html').includes('card-link'), 'home card is active');
    });

    test('A1 greetings lesson: level, language, related lessons and vocabulary path order', () => {
      const html = read('aulas/cumprimentos-e-apresentacoes/index.html');
      assert.match(html, /<h1 lang="pt-BR">Cumprimentos e apresentações em inglês/);
      assert.match(html, /<title>Cumprimentos e apresentações em inglês \(A1\) \| Teacher Fabri<\/title>/);
      assert.match(html, /Nível A1/);
      assert.equal((html.match(/<fieldset/g) ?? []).length, 14);
      const related = html.match(/<aside class="related"[\s\S]*?<\/aside>/)![0];
      for (const slug of ['verb-to-be', 'ingles-para-gamers']) assert.ok(related.includes(`href="${base}aulas/${slug}/"`), `related: ${slug}`);
      assert.ok(read('aulas/verb-to-be/index.html').includes(`href="${base}aulas/cumprimentos-e-apresentacoes/"`), 'grammar links to vocabulary');
      const nextLink = html.match(/<p class="next-step">[\s\S]*?<\/p>/)![0];
      assert.ok(nextLink.includes(`href="${base}aulas/verb-to-be/"`), 'beginner next step is Verb to be, not the A2 lesson');
      assert.ok(!nextLink.includes('ingles-para-gamers'));
      assert.ok(read('aulas/ingles-para-gamers/index.html').match(/<p class="next-step">[\s\S]*?<\/p>/)![0].includes(`href="${base}vocabulario/"`), 'last vocabulary lesson goes back to the area');
      const area = read('vocabulario/index.html');
      const order = ['cumprimentos-e-apresentacoes', 'ingles-para-gamers'].map((slug) => area.indexOf(`aulas/${slug}/`));
      assert.ok(order[0] > 0 && order[0] < order[1], 'A1 lesson comes before the A2 deep dive');
      for (const planned of ['Números, idade', 'Família e descrição', 'Comida e bebidas']) assert.ok(area.includes(planned), planned);
      assert.ok(area.includes('Em breve'), 'planned A1 lessons are marked');
      assert.ok(!area.includes('aulas/familia/'), 'no link to a lesson that does not exist yet');
    });

    test('has no empty area pages', () => {
      for (const area of ['classroom-games', 'reading']) {
        assert.ok(!existsSync(join(outDir, area, 'index.html')), `${area} should not exist yet`);
      }
    });

    test('renders the lesson tables and all exercises', () => {
      const lesson = read('aulas/verb-to-be/index.html');
      assert.ok(lesson.includes('<table>'));
      assert.equal(lesson.match(/<fieldset/g)?.length, 12);
    });

    test('lessons have a specific title, one breadcrumb trail and a CEFR objective', () => {
      for (const slug of ['verb-to-be', 'simple-present']) {
        const html = read(`aulas/${slug}/index.html`);
        assert.match(html, /<title>[^<]*\(aula A1\) \| Teacher Fabri<\/title>/);
        assert.match(html, /Nível A1 \(CEFR\)/);
        const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
        assert.equal(data.length, 1, `${slug}: structured data blocks`);
        assert.equal(data[0]['@type'], 'BreadcrumbList');
        assert.equal(data[0].itemListElement.length, 3);
        assert.ok(data[0].itemListElement.every((item: { item: string }) => item.item.startsWith('https://')), `${slug}: breadcrumb urls`);
      }
    });
  });
}
