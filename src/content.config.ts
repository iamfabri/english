import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { lessonSchema } from './lib/lesson-schema';

const lessons = defineCollection({
  // Files starting with "_" are ignored.
  loader: glob({ base: './src/content/lessons', pattern: '**/[^_]*.md' }),
  schema: lessonSchema,
});

export const collections = { lessons };
