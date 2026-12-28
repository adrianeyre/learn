import { z } from 'astro/zod';

/**
 * Content schemas shared by Astro content collections (`src/content.config.ts`)
 * and the build-time validator (`src/lib/content/validate.ts`), so a rule is
 * only ever written once. See PRD §5 and §13.1, ADR 0004.
 */

/** A lowercase, hyphenated identifier such as `why-containers`. */
export const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be lowercase words joined by hyphens');

/** A reference to a Lesson in any Course, written `<course>/<lesson>`. */
export const lessonRef = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'must be written as <course>/<lesson>, e.g. docker/why-containers',
  );

/**
 * A calendar date. YAML parsers disagree on whether `2026-12-02` is a string
 * or a Date, so accept either and reject anything that is not a real date.
 */
export const calendarDate = z.preprocess(
  (value) => (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : value),
  z.date({ error: 'must be a date written as YYYY-MM-DD' }).refine((d) => !Number.isNaN(d.getTime()), {
    message: 'must be a real date written as YYYY-MM-DD',
  }),
);

/**
 * The id of a video on YouTube, from its address: `https://www.youtube.com/watch?v=<id>` (ADR 0026). Set only once
 * the video's script is approved and its thumbnail is in `public/videos/` (checked by the validator).
 */
export const youtubeId = z
  .string()
  .regex(/^[A-Za-z0-9_-]{11}$/, 'must be the 11-character id from the video’s YouTube address, not the whole address');

export const subjectSchema = z.strictObject({
  title: z.string().min(1),
  summary: z.string().min(1),
  /** Position of the Subject on the home page; lower comes first. */
  order: z.number().int().nonnegative(),
  /**
   * Whether every Lesson needs a Terminal Lab (ADR 0019). Subjects that teach tools or code keep the default,
   * `required`; a people-skills Subject such as Leadership & Management is `optional`.
   */
  terminalLabs: z.enum(['required', 'optional']).default('required'),
  /**
   * Whether every Lesson needs exactly one Scenario Challenge as its main hands-on practice (ADR 0019).
   * Leadership & Management is `required`, where a Scenario takes the Terminal Lab's place.
   */
  scenarios: z.enum(['required', 'optional']).default('optional'),
});

export const courseSchema = z.strictObject({
  /** The one Subject this Course belongs to (id of a file in `src/content/subjects`). */
  subject: slug,
  title: z.string().min(1),
  summary: z.string().min(1),
  /**
   * Position of the Course within its Subject, as a learning path: lower comes first. Unique within the Subject,
   * and after any Recommended Course in the same Subject (checked by the validator).
   */
  order: z.number().int().positive(),
  topicTags: z.array(z.string().min(1)).min(1, 'needs at least one Topic Tag'),
  /** Advisory only: Courses that are helpful to take first. */
  recommendedCourses: z.array(slug).default([]),
  /** Optional hand-made Open Graph image in `public/`; otherwise one is generated. */
  ogImage: z
    .string()
    .regex(/^\/.+\.(png|jpe?g)$/, 'must be a path in public/ to a .png or .jpg')
    .optional(),
  /**
   * Lesson slugs in the order shown on the Course page. May be empty while a Course is a shell that isn't
   * released yet; a released Course needs at least one (see `checkRelease`).
   */
  lessons: z.array(slug).default([]),
  /** Cheatsheet slugs for this Course. */
  cheatsheets: z.array(slug).default([]),
  /** A Course appears on the site only once it is released (PRD §10). */
  released: z.boolean().default(false),
  /**
   * Lessons and Cheatsheets planned for this Course but not written yet, by title (PRD §10). A Course
   * is complete, and may be released, only when nothing is left here.
   */
  upcoming: z
    .strictObject({
      lessons: z.array(z.string().trim().min(1)).default([]),
      cheatsheets: z.array(z.string().trim().min(1)).default([]),
    })
    .default({ lessons: [], cheatsheets: [] }),
  /**
   * Why this Course is released before it is complete. Docker, the platform's first Course, used it while
   * every feature was built and proven on it; the build fails for any incomplete released Course without
   * one.
   */
  earlyRelease: z.string().trim().min(1).optional(),
  /**
   * A few paragraphs shown at the top of the Course page: what the Course covers, who it is for and what
   * you will be able to do by the end. Paragraphs are separated by a blank line; `inline code` is allowed.
   */
  overview: z.string().trim().min(1).optional(),
  /** The Course's video on YouTube, shown on the Course page. */
  youtubeId: youtubeId.optional(),
});

export const lastVerifiedSchema = z.strictObject({
  date: calendarDate,
  /** Tool name → version, e.g. `Docker Engine: "29.1"`. Required where the Lesson has code. */
  tools: z.record(z.string().min(1), z.string().min(1)).optional(),
});

export const lessonSchema = z.strictObject({
  title: z.string().min(1),
  description: z.string().min(1),
  estimatedMinutes: z.number().int().min(1).max(30),
  /** Advisory only, may be in another Course: `<course>/<lesson>`. */
  recommendedLessons: z.array(lessonRef).default([]),
  /** Cheatsheet slugs of this Lesson's Course. */
  relatedCheatsheets: z.array(slug).default([]),
  lastVerified: lastVerifiedSchema,
  /** A Lesson whose instructions create billable cloud resources. */
  cloud: z.boolean().default(false),
  /**
   * A Lesson touching employment policy or law, such as performance problems, grievances or conflict that may
   * involve misconduct. The build then requires an `<HrCallout />` at the Step where the topic arises (ADR 0019).
   */
  hrCallout: z.boolean().default(false),
  /** The Lesson's video on YouTube, shown on "About this Lesson". */
  youtubeId: youtubeId.optional(),
});

/**
 * One Learning Preference's explanation (PRD §8.3), authored as MDX in
 * `src/content/learning-preferences/<preference>.mdx`. The file name is the
 * preference: `visual`, `listening`, `reading-writing` or `hands-on`.
 */
export const learningPreferenceSchema = z.strictObject({
  name: z.string().trim().min(1),
  icon: z.string().trim().min(1),
  /** Position on the welcome screen and page. */
  order: z.number().int().nonnegative(),
  /** What it means, in one sentence. */
  means: z.string().trim().min(1),
  examples: z.array(z.string().trim().min(1)).length(3, 'needs exactly three "This might be you if…" examples'),
  /** What changes on this site (PRD §8.4). */
  changes: z.array(z.string().trim().min(1)).min(1, 'needs at least one change'),
  /** Text alternative describing the preview mock-up. */
  preview: z.string().trim().min(1),
});

export const cheatsheetSchema = z.strictObject({
  title: z.string().min(1),
  description: z.string().min(1),
  lastVerified: lastVerifiedSchema,
});

/**
 * A Question Pool (PRD §5.7, ADR 0007): one YAML file per Lesson in
 * `src/content/questions/<course>/<lesson>.yaml`. Prompts and Options may use
 * `inline code` and short fenced code blocks.
 */
export const MIN_POOL_SIZE = 8;

export const optionSchema = z.strictObject({
  text: z.string().trim().min(1, 'Option text is empty'),
  correct: z.boolean().default(false),
  /** Keeps "All of the above"-style Options last when Options are shuffled. */
  pinnedLast: z.boolean().default(false),
});

export const questionSchema = z
  .strictObject({
    prompt: z.string().trim().min(1, 'needs a prompt'),
    options: z.array(optionSchema).min(3, 'needs 3–4 Options').max(4, 'needs 3–4 Options'),
    explanation: z.string({ error: 'needs an Explanation' }).trim().min(1, 'needs an Explanation'),
  })
  .superRefine((question, ctx) => {
    const correct = question.options.filter((o) => o.correct).length;
    if (correct !== 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['options'],
        message: `needs exactly one correct Option (found ${correct})`,
      });
    }
    const texts = question.options.map((o) => o.text.trim());
    if (new Set(texts).size !== texts.length) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'has two Options with the same text' });
    }
  });

export const questionPoolSchema = z.strictObject({
  questions: z.array(questionSchema).min(MIN_POOL_SIZE, `a Question Pool needs at least ${MIN_POOL_SIZE} Questions`),
});

/**
 * Challenges (PRD §5.5): one YAML file per Lesson in
 * `src/content/challenges/<course>/<lesson>.yaml`, configured rather than
 * coded. Four types: put-in-order, drag-to-place, connect and scenario.
 */
/** Challenge text is shown as plain text, so Markdown such as `code` would appear with its backticks. */
const plainText = z
  .string()
  .trim()
  .min(1)
  .refine((s) => !s.includes('`'), 'is shown as plain text: remove the backticks');

const labelled = z.strictObject({ id: slug, label: plainText });

function uniqueIds(items: readonly { id: string }[], ctx: z.RefinementCtx, path: string): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) ctx.addIssue({ code: 'custom', path: [path], message: `id "${item.id}" is used twice` });
    seen.add(item.id);
  }
}

const challengeBase = {
  /** Unique within the Lesson; used to record points in Progress. */
  id: slug,
  title: plainText,
  /** What to do, in one or two plain sentences. */
  instructions: plainText,
  /** Points for completing it (best Attempt kept). */
  points: z.number().int().min(1).max(100).default(20),
};

export const orderChallengeSchema = z
  .strictObject({
    ...challengeBase,
    type: z.literal('order'),
    /** Items written in the correct order; the Learner sees them shuffled. */
    items: z.array(plainText).min(3, 'needs 3–8 items').max(8, 'needs 3–8 items'),
  })
  .superRefine((c, ctx) => {
    if (new Set(c.items).size !== c.items.length) {
      ctx.addIssue({ code: 'custom', path: ['items'], message: 'has two items with the same text' });
    }
  });

export const placeChallengeSchema = z
  .strictObject({
    ...challengeBase,
    type: z.literal('place'),
    targets: z.array(labelled).min(2, 'needs at least 2 targets').max(6, 'needs at most 6 targets'),
    /** Each item names the target it belongs on. */
    items: z
      .array(labelled.extend({ target: slug }))
      .min(2, 'needs 2–8 items')
      .max(8, 'needs 2–8 items'),
  })
  .superRefine((c, ctx) => {
    uniqueIds([...c.targets, ...c.items], ctx, 'items');
    const targets = new Set(c.targets.map((t) => t.id));
    for (const item of c.items) {
      if (!targets.has(item.target)) {
        ctx.addIssue({
          code: 'custom',
          path: ['items'],
          message: `item "${item.id}" names unknown target "${item.target}"`,
        });
      }
    }
  });

export const connectChallengeSchema = z
  .strictObject({
    ...challengeBase,
    type: z.literal('connect'),
    from: z.array(labelled).min(1).max(6),
    to: z.array(labelled).min(2).max(6),
    /** The correct connections, as `[from-id, to-id]` pairs. */
    connections: z.array(z.tuple([slug, slug])).min(1, 'needs at least one correct connection'),
  })
  .superRefine((c, ctx) => {
    uniqueIds([...c.from, ...c.to], ctx, 'from');
    const from = new Set(c.from.map((f) => f.id));
    const to = new Set(c.to.map((t) => t.id));
    const seen = new Set<string>();
    for (const [a, b] of c.connections) {
      if (!from.has(a) || !to.has(b)) {
        ctx.addIssue({
          code: 'custom',
          path: ['connections'],
          message: `connection [${a}, ${b}] must join an id in "from" to an id in "to"`,
        });
      }
      const key = `${a}>${b}`;
      if (seen.has(key))
        ctx.addIssue({ code: 'custom', path: ['connections'], message: `[${a}, ${b}] is listed twice` });
      seen.add(key);
    }
  });

/**
 * Scenario (ADR 0019): a short branching conversation. A graph of nodes, starting at the first. Each node is a
 * line said by a `speaker`, then either the Learner's `options` or an `ending`. The graph rules (reachable, no
 * loops, a `best` Option at every decision, at most 5 decisions deep) are checked by `checkScenario` in
 * `src/lib/challenge/scenario.ts`, so they can name the node that breaks them.
 */
export const SCENARIO_GRADES = ['best', 'okay', 'poor'] as const;
export const SCENARIO_OUTCOMES = ['good', 'mixed', 'poor'] as const;

export const scenarioOptionSchema = z.strictObject({
  /** What the Learner says or does, in their own voice. */
  text: plainText,
  grade: z.enum(SCENARIO_GRADES),
  /** Shown straight after the choice: why it was best, okay or poor. Explain the trade-off, never just "wrong". */
  feedback: plainText,
  /** The id of the node this choice leads to. */
  next: slug,
});

export const scenarioEndingSchema = z.strictObject({
  outcome: z.enum(SCENARIO_OUTCOMES),
  /** Closing text: how things turned out, and what made the difference. */
  text: plainText,
});

export const scenarioNodeSchema = z
  .strictObject({
    id: slug,
    /** Who says this line, e.g. "Kwame (app developer)", or "What happens" for narration. */
    speaker: plainText,
    text: plainText,
    options: z.array(scenarioOptionSchema).optional(),
    ending: scenarioEndingSchema.optional(),
  })
  .superRefine((node, ctx) => {
    if (node.options && node.ending) {
      ctx.addIssue({ code: 'custom', message: `node "${node.id}" has both options and an ending; give it one` });
    }
    if (!node.options && !node.ending) {
      ctx.addIssue({
        code: 'custom',
        message: `node "${node.id}" has neither options nor an ending, so the conversation would stop dead`,
      });
    }
  });

export const scenarioChallengeSchema = z
  .strictObject({
    ...challengeBase,
    type: z.literal('scenario'),
    /** The conversation, starting at the first node. */
    nodes: z.array(scenarioNodeSchema).min(3, 'needs at least 3 nodes: a decision and two endings'),
  })
  .superRefine((c, ctx) => uniqueIds(c.nodes, ctx, 'nodes'));

export const challengeSchema = z.discriminatedUnion('type', [
  orderChallengeSchema,
  placeChallengeSchema,
  connectChallengeSchema,
  scenarioChallengeSchema,
]);

export const challengeFileSchema = z
  .strictObject({
    challenges: z.array(challengeSchema).min(1, 'a Lesson needs at least one Challenge'),
  })
  .superRefine((file, ctx) => uniqueIds(file.challenges, ctx, 'challenges'));

/**
 * Terminal Labs: one YAML file per Lesson in `src/content/labs/<course>/<lesson>.yaml`.
 * A Lab is a simulated terminal that walks the Learner through a task step by
 * step. Each Lab Step asks for a command; when the Learner types one that is
 * accepted, the terminal prints what a real terminal would print. Lessons place
 * a Lab with `<TerminalLab id="…" />` inside a Step.
 */
const command = z
  .string()
  .trim()
  .min(1)
  .refine((s) => !s.includes('\n'), 'must be a single line');

/** A command the Learner may run at any time in a Lab, e.g. `ls`. It prints output but never moves the Lab on. */
export const labCommandSchema = z.strictObject({
  /** Accepted spellings, compared after collapsing whitespace and treating ' and " alike. */
  accept: z.array(command).min(1),
  output: z.string().default(''),
});

export const labStepSchema = z.strictObject({
  /**
   * The teaching, shown before the Learner types: what this command does and what each part of it means,
   * so nobody is asked to type something they haven't been shown. One to four sentences; `inline code`
   * allowed. Paragraphs are separated by a blank line.
   */
  guide: z.string().trim().min(1, 'needs a guide: explain the command before asking for it'),
  /** What to type, naming the exact command, e.g. "Type `docker --version` and press Enter." */
  task: z.string().trim().min(1),
  /** Extra help shown on request or after two wrong tries, e.g. a common typo to check for. */
  hint: z.string().trim().min(1),
  /** Accepted spellings of the command. The first is the model answer shown by "Show me". */
  accept: z.array(command).min(1),
  /** What a real terminal prints for the command, exactly. Empty for commands that print nothing. */
  output: z.string().default(''),
  /** Why it worked or what the output means, shown after the command runs. */
  explain: z.string().trim().min(1),
  /** The prompt from this Step on, e.g. after `cd` or opening a shell in a container. */
  prompt: z.string().min(1).optional(),
  /**
   * The Step the Course page's Terminal Lab picture shows (src/lib/stageshow/lab-scene.ts): typed, run and ticked,
   * with the Step before it already run. Mark one Step per Course; without one, a short Step is picked for you.
   */
  featured: z.boolean().optional(),
});

export const labSchema = z
  .strictObject({
    /** Unique within the Lesson; used in `<TerminalLab id="…">` and to record points. */
    id: slug,
    title: z.string().trim().min(1),
    /** The scenario: where the Learner is and what they are about to do. */
    intro: z.string().trim().min(1),
    /** The starting prompt. */
    prompt: z.string().min(1).default('$'),
    steps: z.array(labStepSchema).min(3, 'needs at least 3 Steps').max(15, 'needs at most 15 Steps'),
    /** Commands that work at any time, for exploring, e.g. `ls` or `cat Dockerfile`. */
    extras: z.array(labCommandSchema).default([]),
    points: z.number().int().min(1).max(100).default(30),
  })
  .superRefine((lab, ctx) => {
    const seen = new Map<string, string>();
    const normal = (c: string) => normaliseCommand(c);
    lab.extras.forEach((extra, i) => {
      for (const c of extra.accept) {
        if (seen.has(normal(c))) {
          ctx.addIssue({ code: 'custom', path: ['extras', i], message: `"${c}" is accepted twice` });
        }
        seen.set(normal(c), `extras.${i}`);
      }
    });
  });

export const labFileSchema = z
  .strictObject({
    labs: z.array(labSchema).min(1, 'a Lesson needs at least one Terminal Lab'),
  })
  .superRefine((file, ctx) => uniqueIds(file.labs, ctx, 'labs'));

/**
 * What the narrator says: plain text, exactly as it appears in the subtitles and the transcript. Terms the voice gets
 * wrong go in the pronunciation list, never here.
 */
const narration = z
  .string()
  .trim()
  .min(1, 'needs something to say')
  .regex(/^[^`]*$/, 'is read aloud, so write it without backticks');

/** Term → how to say it, in plain letters the voice reads well, e.g. `kubectl: cube control`. */
export const pronunciationSchema = z.record(z.string().trim().min(1), z.string().trim().min(1));

const videoCues = z
  .array(
    z.strictObject({
      say: narration,
      /** Some text on the page: the paragraph, list item, table row or code block holding it is brought into view and marked. */
      show: z.string().trim().min(1).optional(),
    }),
  )
  .min(1);

/** One of a Lesson's pages: "About this Lesson" (`overview`) or a Step, by its id. */
const videoPageSceneSchema = z.strictObject({ page: slug, cues: videoCues });

/** The Lesson's 3D clip, shot by shot. The narrator reads each shot's own caption, so there's nothing to write. */
const videoClipSceneSchema = z.strictObject({ clip: z.literal(true) });

/** One of the Lesson's Challenges, shown before anyone has tried it. */
const videoChallengeSceneSchema = z.strictObject({
  challenge: slug,
  /** Introduces it, without giving the answer away. */
  say: narration,
  /** For a Scenario, and only a Scenario: plays it through along its best path. */
  walkthrough: z
    .strictObject({
      /** One for each decision on the best path, in order. */
      choices: z
        .array(
          z.strictObject({
            /** Said while the question and its Options are on screen; the best Option is chosen as it ends. */
            before: narration,
            /** Said while the choice's grade and feedback are on screen: why it's the best one. */
            after: narration,
          }),
        )
        .min(1),
      /** Said over the ending. */
      ending: narration,
    })
    .optional(),
});

/** One of a Lesson's Terminal Labs, each command typed into the practice terminal. */
const videoLabSceneSchema = z.strictObject({
  lab: slug,
  /** Said as the Lab comes into view. */
  intro: narration,
  /** One for every Lab Step, in order. */
  steps: z
    .array(
      z.strictObject({
        /** Said while the command is typed; Enter is pressed as it ends. */
        before: narration,
        /** Said while the output is on screen. */
        after: narration,
      }),
    )
    .min(1),
});

/**
 * A video's narration script (ADR 0025): `src/content/videos/<course>/<lesson>.yaml`. It drives the recording, and
 * is the video's subtitles and its transcript on the site.
 */
export const videoScriptSchema = z.strictObject({
  /** The day the site owner watched the rendered video and approved it. Nobody else sets this. */
  approved: calendarDate.optional(),
  /** This video's own pronunciations, on top of `src/content/videos/_pronunciation.yaml`. */
  pronunciation: pronunciationSchema.default({}),
  /** Said over the title card. */
  opening: narration,
  scenes: z
    .array(z.union([videoPageSceneSchema, videoClipSceneSchema, videoLabSceneSchema, videoChallengeSceneSchema]))
    .min(1),
  /** Said over the closing card, which shows the credits. */
  closing: narration,
});

/** A Course overview video's narration script: `src/content/videos/<course>.yaml`. It shows the Course page. */
export const courseVideoScriptSchema = videoScriptSchema.omit({ scenes: true }).extend({ cues: videoCues });

/**
 * How a typed command is compared with the accepted ones: surrounding space
 * trimmed, a leading `$ ` dropped, runs of whitespace collapsed, and single
 * quotes treated as double quotes.
 */
export function normaliseCommand(input: string): string {
  return input
    .trim()
    .replace(/^\$\s+/, '')
    .replace(/\s+/g, ' ')
    .replace(/'/g, '"')
    .replace(/\s*;$/, '');
}

export type LabData = z.infer<typeof labSchema>;
export type LabStepData = z.infer<typeof labStepSchema>;
export type LabFileData = z.infer<typeof labFileSchema>;
export type SubjectData = z.infer<typeof subjectSchema>;
export type CourseData = z.infer<typeof courseSchema>;
export type LessonData = z.infer<typeof lessonSchema>;
export type CheatsheetData = z.infer<typeof cheatsheetSchema>;
export type LearningPreferenceData = z.infer<typeof learningPreferenceSchema>;
export type QuestionData = z.infer<typeof questionSchema>;
export type OptionData = z.infer<typeof optionSchema>;
export type ChallengeData = z.infer<typeof challengeSchema>;
export type OrderChallengeData = z.infer<typeof orderChallengeSchema>;
export type PlaceChallengeData = z.infer<typeof placeChallengeSchema>;
export type ConnectChallengeData = z.infer<typeof connectChallengeSchema>;
export type ScenarioChallengeData = z.infer<typeof scenarioChallengeSchema>;
export type ScenarioNodeData = z.infer<typeof scenarioNodeSchema>;
export type ScenarioOptionData = z.infer<typeof scenarioOptionSchema>;
export type ScenarioGrade = (typeof SCENARIO_GRADES)[number];
export type ScenarioOutcome = (typeof SCENARIO_OUTCOMES)[number];
export type ChallengeFileData = z.infer<typeof challengeFileSchema>;
export type QuestionPoolData = z.infer<typeof questionPoolSchema>;
export type VideoScriptData = z.infer<typeof videoScriptSchema>;
export type CourseVideoScriptData = z.infer<typeof courseVideoScriptSchema>;
