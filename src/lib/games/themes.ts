/** Build-time only: the word themes come from the published vocabulary lessons. */
import type { Lang } from '../i18n';
import { getPublishedLessons } from '../lessons';
import { extractPairs, type Theme } from './vocabulary';

/** Fewer pairs than this is not enough for a game. */
const MIN_PAIRS = 6;

export async function getVocabularyThemes(lang: Lang): Promise<Theme[]> {
  const lessons = await getPublishedLessons('vocabulario', lang);
  return lessons
    .map((lesson) => ({
      id: lesson.id,
      title: lesson.data.title,
      pairs: extractPairs(lesson.body ?? '').map((pair) => ({ ...pair, group: `${lesson.id}:${pair.group}` })),
    }))
    .filter((theme) => theme.pairs.length >= MIN_PAIRS);
}
