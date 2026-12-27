import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  challengeFileSchema,
  cheatsheetSchema,
  courseSchema,
  labFileSchema,
  learningPreferenceSchema,
  lessonSchema,
  questionPoolSchema,
  subjectSchema,
  courseVideoScriptSchema,
  videoScriptSchema,
} from './lib/content/schemas';

/**
 * Content collections (ADR 0004). Schemas live in `src/lib/content/schemas.ts`
 * and cross-file rules in `src/lib/content/validate.ts`, which runs before
 * every build (see `src/integrations/content-validation.ts`).
 */
export const collections = {
  subjects: defineCollection({
    loader: glob({ pattern: '*.{yaml,yml}', base: './src/content/subjects' }),
    schema: subjectSchema,
  }),
  courses: defineCollection({
    loader: glob({ pattern: '*.{yaml,yml}', base: './src/content/courses' }),
    schema: courseSchema,
  }),
  lessons: defineCollection({
    // Lesson ids are `<course>/<lesson>`.
    loader: glob({ pattern: '*/*.mdx', base: './src/content/lessons' }),
    schema: lessonSchema,
  }),
  cheatsheets: defineCollection({
    // Cheatsheet ids are `<course>/<cheatsheet>`.
    loader: glob({ pattern: '*/*.mdx', base: './src/content/cheatsheets' }),
    schema: cheatsheetSchema,
  }),
  learningPreferences: defineCollection({
    // One file per Learning Preference; `_`-prefixed files (e.g. the evidence note) are imported by the page.
    loader: glob({ pattern: '[!_]*.mdx', base: './src/content/learning-preferences' }),
    schema: learningPreferenceSchema,
  }),
  questions: defineCollection({
    // Question Pool ids are `<course>/<lesson>`, one per Lesson.
    loader: glob({ pattern: '*/*.{yaml,yml}', base: './src/content/questions' }),
    schema: questionPoolSchema,
  }),
  challenges: defineCollection({
    // Challenge file ids are `<course>/<lesson>`, one per Lesson.
    loader: glob({ pattern: '*/*.{yaml,yml}', base: './src/content/challenges' }),
    schema: challengeFileSchema,
  }),
  labs: defineCollection({
    // Terminal Lab file ids are `<course>/<lesson>`, one per Lesson.
    loader: glob({ pattern: '*/*.{yaml,yml}', base: './src/content/labs' }),
    schema: labFileSchema,
  }),
  videos: defineCollection({
    // Narration scripts, `<course>/<lesson>`, for the Lessons that have one (ADR 0025).
    loader: glob({ pattern: '*/*.{yaml,yml}', base: './src/content/videos' }),
    schema: videoScriptSchema,
  }),
  courseVideos: defineCollection({
    // Narration scripts of the Course overview videos, `<course>`. `_pronunciation.yaml` isn't one.
    loader: glob({ pattern: '[!_]*.{yaml,yml}', base: './src/content/videos' }),
    schema: courseVideoScriptSchema,
  }),
};
