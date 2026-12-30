import type { APIRoute } from 'astro';
import { areas, hasContent } from '../lib/areas';
import { games } from '../lib/games/catalog';
import { pageUrl, type Lang } from '../lib/i18n';
import { getPublishedLessons } from '../lib/lessons';
import { inSchoolYear, schoolYears } from '../lib/school-years';

/** Sitemap of this portal only: a sitemap may list only addresses inside its own folder. */
export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://iamfabri.com/');
  const pathsIn = async (lang: Lang) => {
    const lessons = await getPublishedLessons(undefined, lang);
    return [
      '',
      ...areas.filter((area) => hasContent(area.id, lessons)).map((area) => `${area.id}/`),
      ...games.flatMap((game) => (game.path ? [game.path] : [])),
      ...lessons.map((lesson) => `aulas/${lesson.id}/`),
      'level-test/',
      'niveis/',
      'bncc/',
      'anos/',
      ...schoolYears.filter((year) => lessons.some((lesson) => inSchoolYear(lesson.data.skills, year.prefix))).map((year) => `anos/${year.slug}/`),
      'busca/',
      'sobre/',
      'contato/',
      'privacidade/',
    ].map((path) => pageUrl(lang, path));
  };
  const paths = [...(await pathsIn('pt')), ...(await pathsIn('en'))];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${new URL(path, origin).href}</loc></url>`).join('\n')}
</urlset>
`;

  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
