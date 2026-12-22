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
const upcoming = ['Simple Present', 'Present Continuous', 'Simple Past', 'Vocabulário', 'Classroom Games', 'Reading'];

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
      for (const file of ['index.html', '404.html', 'gramatica/index.html', 'aulas/verb-to-be/index.html', 'sobre/index.html', 'contato/index.html', 'privacidade/index.html']) {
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

    test('has no empty area pages', () => {
      for (const area of ['vocabulario', 'classroom-games', 'reading']) {
        assert.ok(!existsSync(join(outDir, area, 'index.html')), `${area} should not exist yet`);
      }
    });

    test('renders the lesson tables and all exercises', () => {
      const lesson = read('aulas/verb-to-be/index.html');
      assert.ok(lesson.includes('<table>'));
      assert.equal(lesson.match(/<fieldset/g)?.length, 8);
    });
  });
}
