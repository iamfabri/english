import { z } from 'astro/zod';
import { areaIds } from './areas.ts';
import { skillCodes } from './curriculum.ts';

const text = z.string().trim().min(1);

const choiceExercise = z
  .strictObject({
    type: z.literal('choice'),
    question: text,
    options: z.array(text).min(2),
    // Set when the options are Portuguese; they are read as English otherwise.
    optionsLang: z.literal('pt-BR').optional(),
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
  // Language of the title: lessons are named in English unless this says otherwise.
  titleLang: z.enum(['en', 'pt-BR']).default('en'),
  description: text.max(160),
  area: z.enum(areaIds).default('gramatica'),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  order: z.number().int().positive(),
  minutes: z.number().int().positive(),
  // Curriculum skill codes, listed in curriculum.ts.
  skills: z
    .array(z.enum(skillCodes))
    .max(3)
    .refine((codes) => new Set(codes).size === codes.length, { message: 'skills must not repeat' })
    .default([]),
  // Ids of related lessons, shown at the end of the lesson. The build fails if one is missing.
  related: z.array(text).default([]),
  // Recommended next lesson. Omit for the next one in the same area (by `order`); null for none.
  next: text.nullable().optional(),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  exercises: z.array(z.discriminatedUnion('type', [choiceExercise, gapExercise])).default([]),
});

export type Exercise = z.infer<typeof lessonSchema>['exercises'][number];
