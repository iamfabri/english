import { z } from 'astro/zod';
import { areaIds } from './areas.ts';

const text = z.string().trim().min(1);

const choiceExercise = z
  .strictObject({
    type: z.literal('choice'),
    question: text,
    options: z.array(text).min(2),
    answer: text,
    explanation: text,
  })
  .refine((exercise) => exercise.options.includes(exercise.answer), {
    message: 'answer must be exactly one of the options',
    path: ['answer'],
  })
  .refine((exercise) => new Set(exercise.options).size === exercise.options.length, {
    message: 'options must not repeat',
    path: ['options'],
  });

const gapExercise = z.strictObject({
  type: z.literal('gap'),
  question: text,
  answers: z.array(text).min(1),
  explanation: text,
});

// Strict on purpose: a typo such as "exercices" must fail the build, not be ignored.
export const lessonSchema = z.strictObject({
  title: text,
  // Optional, more specific text for the browser tab and search results; the h1 keeps `title`.
  seoTitle: text.max(50).optional(),
  description: text.max(160),
  area: z.enum(areaIds).default('gramatica'),
  level: z.enum(['A1', 'A2', 'B1', 'B2']),
  order: z.number().int().positive(),
  minutes: z.number().int().positive(),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  exercises: z.array(z.discriminatedUnion('type', [choiceExercise, gapExercise])).default([]),
});

export type Exercise = z.infer<typeof lessonSchema>['exercises'][number];
