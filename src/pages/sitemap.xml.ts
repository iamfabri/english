import type { APIRoute } from 'astro';
import { areas } from '../lib/areas';
import { getPublishedLessons } from '../lib/lessons';
import { url } from '../lib/url';

/**
 * Sitemap of this portal only (https://iamfabri.com/english/sitemap.xml). A sitemap may list
 * only URLs inside its own folder, so the domain sitemap, which belongs to the hub project,
 * cannot replace it. It is announced through a `Sitemap:` line in the hub's robots.txt or in
 * Search Console.
 *
 * Left out on purpose: the 404 page and the contact page while it only says "Em breve".
 * No `lastmod`: the lessons carry no reliable modification date.
 */
export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://iamfabri.com/');
  const lessons = await getPublishedLessons();

  const paths = [
    url(),
    ...areas
      .filter((area) => area.id === 'gramatica' || lessons.some((lesson) => lesson.data.area === area.id))
      .map((area) => url(`${area.id}/`)),
    ...lessons.map((lesson) => url(`aulas/${lesson.id}/`)),
    url('sobre/'),
    url('privacidade/'),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${new URL(path, origin).href}</loc></url>`).join('\n')}
</urlset>
`;

  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
