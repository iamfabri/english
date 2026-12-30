import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { lessonSchema } from './lib/lesson-schema';

// Files starting with "_" are ignored.
const lessonFolder = (folder: string) =>
  defineCollection({
    loader: glob({ base: `./src/content/${folder}`, pattern: '**/[^_]*.md' }),
    schema: lessonSchema,
  });

// The English versions use the same file names, so both languages share the same addresses.
export const collections = { lessons: lessonFolder('lessons'), lessonsEn: lessonFolder('lessons-en') };
