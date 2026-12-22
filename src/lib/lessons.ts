import { getCollection, type CollectionEntry } from 'astro:content';
import type { AreaId } from './areas';

export type Lesson = CollectionEntry<'lessons'>;

export async function getPublishedLessons(area?: AreaId) {
  const lessons = await getCollection(
    'lessons',
    ({ data }) => !data.draft && (!area || data.area === area),
  );
  return lessons.sort((a, b) => a.data.order - b.data.order);
}
