import { getCollection, type CollectionEntry } from 'astro:content';
import type { AreaId } from './areas';
import type { Lang } from './i18n';

export type Lesson = CollectionEntry<'lessons'> | CollectionEntry<'lessonsEn'>;

export async function getPublishedLessons(area?: AreaId, lang: Lang = 'pt') {
  const lessons: Lesson[] = await getCollection(lang === 'en' ? 'lessonsEn' : 'lessons');
  return lessons
    .filter(({ data }) => !data.draft && (!area || data.area === area))
    .sort((a, b) => a.data.order - b.data.order);
}
