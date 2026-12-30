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
      for (const file of ['index.html', '404.html', 'gramatica/index.html', 'aulas/verb-to-be/index.html', 'aulas/present-continuous/index.html', 'aulas/simple-past/index.html', 'aulas/ingles-para-gamers/index.html', 'aulas/cumprimentos-e-apresentacoes/index.html', 'aulas/numeros-e-idade/index.html', 'aulas/familia/index.html', 'aulas/dias-da-semana/index.html', 'aulas/rotina-diaria/index.html', 'aulas/casa-e-objetos/index.html', 'aulas/comida-e-bebidas/index.html', 'aulas/cores-e-roupas/index.html', 'aulas/mr-hills-bakery/index.html', 'aulas/video-call-from-the-park/index.html', 'aulas/anas-saturday/index.html', 'aulas/leos-lost-bag/index.html', 'aulas/past-continuous/index.html', 'aulas/future-simple/index.html', 'aulas/present-perfect/index.html', 'aulas/present-perfect-continuous/index.html', 'aulas/past-perfect/index.html', 'aulas/past-perfect-continuous/index.html', 'aulas/future-continuous/index.html', 'aulas/future-perfect/index.html', 'aulas/future-perfect-continuous/index.html', 'aulas/cidade-e-direcoes/index.html', 'aulas/compras-e-precos/index.html', 'aulas/clima-e-estacoes/index.html', 'aulas/escola-e-trabalho/index.html', 'aulas/a-very-hungry-cat/index.html', 'aulas/toms-cooking-class/index.html', 'aulas/a-voice-at-night/index.html', 'aulas/the-wrong-sandwich/index.html', 'aulas/the-missing-tortoise/index.html', 'aulas/the-power-cut/index.html', 'aulas/the-wrong-train/index.html', 'aulas/the-new-dog-walker/index.html', 'classroom-games/chalk-dash/index.html', 'classroom-games/word-workshop/index.html', 'level-test/index.html', 'vocabulario/index.html', 'classroom-games/index.html', 'classroom-games/memory/index.html', 'classroom-games/hot-seat/index.html', 'classroom-games/unscramble/index.html', 'classroom-games/practice/index.html', 'reading/index.html', 'sobre/index.html', 'contato/index.html', 'privacidade/index.html']) {
        assert.ok(existsSync(join(outDir, file)), `missing ${file}`);
      }
    });

    test('lists the five school years in both languages', () => {
      for (const prefix of ['', 'en/']) {
        const html = read(`${prefix}anos/index.html`);
        for (const year of ['6-ano', '7-ano', '8-ano', '9-ano', 'ensino-medio']) {
          assert.ok(html.includes(`href="${base}${prefix}anos/${year}/"`), `${prefix}anos/: ${year}`);
          assert.ok(existsSync(join(outDir, `${prefix}anos/${year}/index.html`)), `missing ${prefix}anos/${year}/`);
        }
      }
    });

    test('has no broken internal links, assets or anchors', () => {
      for (const page of pages) {
        const html = read(page);
        for (const [, target] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
          if (/^(https?:|data:|mailto:)/.test(target)) continue;
          if (target.startsWith('#')) {
            assert.ok(html.includes(`id="${target.slice(1)}"`), `${page}: missing anchor ${target}`);
            continue;
          }
          assert.ok(target.startsWith(base), `${page}: ${target} ignores base ${base}`);
          const [path = '', anchor] = target.slice(base.length).split('#');
          const file = path === '' || path.endsWith('/') ? `${path}index.html` : path;
          assert.ok(existsSync(join(outDir, file)), `${page}: broken link ${target}`);
          if (anchor) assert.ok(read(file).includes(`id="${anchor}"`), `${page}: missing anchor ${target}`);
        }
      }
    });

    const isEnglish = (page: string) => /^en[\\/]/.test(page);

    test('every page declares its language, has one h1 and unique ids', () => {
      for (const page of pages) {
        const html = read(page);
        assert.match(html, isEnglish(page) ? /<html lang="en-GB"/ : /<html lang="pt-BR"/, page);
        assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${page}: h1 count`);
        const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
        assert.equal(new Set(ids).size, ids.length, `${page}: duplicated id`);
      }
    });

    test('every page has its English twin, linked both ways', () => {
      const all = new Set(pages.map((page) => page.replaceAll('\\', '/')));
      for (const page of all) {
        if (page.startsWith('en/') || page === '404.html') continue;
        assert.ok(all.has(`en/${page}`), `missing English version of ${page}`);
        const address = base + page.replace(/index\.html$/, '');
        const english = `${base}en/${page.replace(/index\.html$/, '')}`;
        const button = (html: string) => html.match(/<a class="lang-switch" href="([^"]*)"/)![1];
        assert.equal(button(read(page)), english, `${page}: language button`);
        assert.equal(button(read(`en/${page}`)), address, `en/${page}: language button`);
      }
      for (const page of all) if (page.startsWith('en/')) assert.ok(all.has(page.slice(3)), `no Portuguese version of ${page}`);
    });

    test('English pages show no Portuguese interface words and no curriculum text', () => {
      const words = /\b(você|não|aulas?|exercícios?|nível|jogar|próxima|início|em breve)\b/i;
      for (const page of pages.filter(isEnglish)) {
        const visible = read(page)
          .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
          .replace(/<a class="lang-switch"[\s\S]*?<\/a>/, ' ')
          .replace(/<[^>]*lang="pt[^"]*"[^>]*>[^<]*<\/[^>]+>/g, ' ')
          .replace(/<(?!\/)[^>]*?\s(?:href|src|id|class)="[^"]*"/g, '<')
          .replace(/<[^>]+>/g, ' ');
        assert.doesNotMatch(visible, words, page);
        assert.ok(!read(page).includes('class="skills"'), `${page}: curriculum skills`);
      }
    });

    test('classroom games: menu entry, home card and every game listed', () => {
      const home = read('index.html');
      const header = home.match(/<header class="site-header"[\s\S]*?<\/header>/)![0];
      assert.ok(header.includes(`href="${base}classroom-games/"`), 'menu links to the games area');
      assert.ok(!header.includes('Em breve'));
      assert.ok(header.includes(`href="${base}level-test/"`), 'menu links to the level test');

      const area = read('classroom-games/index.html');
      for (const game of ['memory', 'hot-seat', 'unscramble', 'practice', 'chalk-dash', 'word-workshop']) assert.ok(area.includes(`href="${base}classroom-games/${game}/"`), game);
      assert.ok(area.includes('href="https://iamfabri.com/exchange-program-game/" target="_blank" rel="noopener"'));
    });

    test('word games offer the vocabulary lessons as themes', () => {
      for (const game of ['memory', 'hot-seat', 'unscramble']) {
        const html = read(`classroom-games/${game}/index.html`);
        const themes = JSON.parse(html.match(/<script type="application\/json" id="game-themes">([\s\S]*?)<\/script>/)![1]);
        assert.ok(themes.length >= 8, `${game}: ${themes.length} themes`);
        const house = themes.find((theme: { id: string }) => theme.id === 'casa-e-objetos');
        assert.ok(house.pairs.some((pair: { en: string; pt: string }) => pair.en === 'kitchen' && pair.pt === 'cozinha'));
      }
    });

    test('publishes a sitemap with every public lesson and nothing else', () => {
      const xml = read('sitemap.xml');
      const origin = base === '/' ? 'https://example.com/' : 'https://example.com/fabri-english/';
      const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
      for (const path of ['', 'gramatica/', 'vocabulario/', 'aulas/verb-to-be/', 'aulas/simple-present/', 'aulas/present-continuous/', 'aulas/simple-past/', 'aulas/ingles-para-gamers/', 'level-test/', 'aulas/cumprimentos-e-apresentacoes/', 'aulas/numeros-e-idade/', 'aulas/familia/', 'aulas/dias-da-semana/', 'aulas/rotina-diaria/', 'aulas/casa-e-objetos/', 'aulas/comida-e-bebidas/', 'aulas/cores-e-roupas/', 'classroom-games/', 'classroom-games/memory/', 'classroom-games/hot-seat/', 'classroom-games/unscramble/', 'classroom-games/practice/', 'reading/', 'aulas/mr-hills-bakery/', 'aulas/video-call-from-the-park/', 'aulas/anas-saturday/', 'aulas/leos-lost-bag/', 'aulas/past-continuous/', 'aulas/future-simple/', 'aulas/present-perfect/', 'aulas/present-perfect-continuous/', 'aulas/past-perfect/', 'aulas/past-perfect-continuous/', 'aulas/future-continuous/', 'aulas/future-perfect/', 'aulas/future-perfect-continuous/', 'aulas/cidade-e-direcoes/', 'aulas/compras-e-precos/', 'aulas/clima-e-estacoes/', 'aulas/escola-e-trabalho/', 'aulas/a-very-hungry-cat/', 'aulas/toms-cooking-class/', 'aulas/a-voice-at-night/', 'aulas/the-wrong-sandwich/', 'aulas/the-missing-tortoise/', 'aulas/the-power-cut/', 'aulas/the-wrong-train/', 'aulas/the-new-dog-walker/', 'classroom-games/chalk-dash/', 'classroom-games/word-workshop/', 'sobre/', 'contato/', 'privacidade/']) {
        assert.ok(locs.includes(origin + path), `sitemap: missing ${origin + path}`);
      }
      assert.ok(locs.every((loc) => loc.startsWith(origin) && existsSync(join(outDir, loc.slice(origin.length), 'index.html'))), 'sitemap: every address is a built page');
      assert.ok(!locs.some((loc) => loc.includes('404')));
      assert.equal(new Set(locs).size, locs.length);
    });

    test('vocabulary lesson: Portuguese title language, menu entry, related lessons and area page', () => {
      const html = read('aulas/ingles-para-gamers/index.html');
      assert.match(html, /<h1 lang="pt-BR">Inglês para gamers/);
      assert.match(html, /<title>Inglês para gamers: vocabulário de mundo aberto \| Teacher Fabri<\/title>/);
      assert.match(html, /Nível A2 \(CEFR\)/);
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
      assert.ok(nextLink.includes(`href="${base}aulas/verb-to-be/"`), 'next step');
      assert.ok(!nextLink.includes('ingles-para-gamers'));
      assert.ok(read('aulas/festas-e-comemoracoes/index.html').match(/<p class="next-step">[\s\S]*?<\/p>/)![0].includes(`href="${base}vocabulario/"`), 'last vocabulary lesson goes back to the area');
      const area = read('vocabulario/index.html');
      const order = ['cumprimentos-e-apresentacoes', 'numeros-e-idade', 'familia', 'dias-da-semana', 'rotina-diaria', 'casa-e-objetos', 'comida-e-bebidas', 'cores-e-roupas', 'cidade-e-direcoes', 'compras-e-precos', 'clima-e-estacoes', 'escola-e-trabalho', 'ingles-para-gamers'].map((slug) => area.indexOf(`aulas/${slug}/`));
      assert.ok(order[0] > 0 && order[0] < order[1], 'order of the first two lessons');
      assert.ok(order.every((position, index) => position > (order[index - 1] ?? 0)), 'lessons follow the path order');
      assert.ok(!area.includes('Em breve'), 'every lesson in the vocabulary path is published');
    });

    test('renders the lesson tables and all exercises', () => {
      const lesson = read('aulas/verb-to-be/index.html');
      assert.ok(lesson.includes('<table>'));
      assert.equal(lesson.match(/<fieldset/g)?.length, 12);
    });

    test('choice answers do not sit in a predictable position', () => {
      const decode = (text: string) =>
        text.replace(/&(quot|#34|#39|lt|gt|amp);/g, (_, name: string) => ({ quot: '"', '#34': '"', '#39': "'", lt: '<', gt: '>', amp: '&' })[name]!);
      const failures: string[] = [];

      for (const page of pages.filter((file) => /^(en[\\/])?aulas[\\/]/.test(file))) {
        const positions: number[] = [];
        let width = 0;
        for (const [, answers, body] of read(page).matchAll(/<fieldset[^>]*data-answers="([^"]*)"[^>]*>([\s\S]*?)<\/fieldset>/g)) {
          const options = [...body.matchAll(/type="radio"[^>]*value="([^"]*)"/g)].map((match) => decode(match[1]));
          if (options.length === 0) continue; // gap question
          const position = options.indexOf(JSON.parse(decode(answers))[0]) + 1;
          assert.ok(position > 0, `${page}: right answer not found among the options`);
          positions.push(position);
          width = Math.max(width, options.length);
        }
        if (positions.length < 3) continue;

        const counts = Array.from({ length: width }, (_, index) => positions.filter((position) => position === index + 1).length);
        const balanced = positions.length < 6
          ? new Set(positions).size > 1
          : counts.every((count) => count > 0 && count / positions.length <= 0.6);
        if (!balanced) failures.push(`${page}: right answers at positions ${positions.join(',')}`);
      }

      assert.deepEqual(failures, []);
    });

    test('lesson pages carry their title, breadcrumb and level data', () => {
      const levels = { 'verb-to-be': 'A1', 'simple-present': 'A1', 'present-continuous': 'A1', 'simple-past': 'A2', 'mr-hills-bakery': 'A1', 'video-call-from-the-park': 'A1', 'anas-saturday': 'A1', 'leos-lost-bag': 'A2', 'a-very-hungry-cat': 'A1', 'toms-cooking-class': 'A1', 'a-voice-at-night': 'A1', 'the-wrong-sandwich': 'A1', 'the-missing-tortoise': 'A2', 'the-power-cut': 'A2', 'the-wrong-train': 'A2', 'the-new-dog-walker': 'A2', 'the-last-ferry': 'B1', 'the-tuesday-flowers': 'B1', 'finding-the-way-south': 'B2', 'in-praise-of-boredom': 'B2', 'regarding-biscuit': 'C1', 'the-answer-machine': 'C1', 'the-spare-key': 'C2', 'rate-your-experience': 'C2' };
      for (const [slug, level] of Object.entries(levels)) {
        const html = read(`aulas/${slug}/index.html`);
        assert.match(html, new RegExp(`<title>[^<]*\\(aula ${level}\\) \\| Teacher Fabri</title>`));
        assert.match(html, new RegExp(`Nível ${level} \\(CEFR\\)`));
        const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
        assert.deepEqual(data.map((block) => block['@type']), ['BreadcrumbList', 'LearningResource'], `${slug}: structured data blocks`);
        assert.equal(data[0].itemListElement.length, 3);
        assert.equal(data[1].educationalLevel, `CEFR ${level}`);
        assert.ok(data[0].itemListElement.every((item: { item: string }) => item.item.startsWith('https://')), `${slug}: breadcrumb urls`);
      }
    });

    test('shows the curriculum skills, closed, only where a lesson or game lists them', () => {
      const lesson = read('aulas/verb-to-be/index.html');
      assert.match(lesson, /<details class="skills">\s*<summary>Habilidades da BNCC<\/summary>[\s\S]*EF06LI19/);
      assert.match(read('aulas/idioms-corpo/index.html'), /Habilidades da BNCC e do Currículo Referência de Minas Gerais/);
      assert.match(read('classroom-games/hot-seat/index.html'), /class="skills"[\s\S]*EF07LI01/);
      assert.doesNotMatch(read('aulas/plurais-e-demonstrativos/index.html'), /class="skills"/);
    });
  });
}
