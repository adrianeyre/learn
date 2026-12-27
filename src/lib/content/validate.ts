import type { Root } from 'mdast';
import {
  challengeFileSchema,
  cheatsheetSchema,
  courseSchema,
  labFileSchema,
  lessonSchema,
  questionPoolSchema,
  subjectSchema,
  videoScriptSchema,
} from './schemas';
import type { CourseData, LessonData, SubjectData } from './schemas';
import { checkCodeCaptions, checkLessonBody, checkToolVersions, terminalLabs } from './rules';
import { checkScenario } from '../challenge/scenario';
import { checkVideos } from '../video/validate';

/**
 * Build-time content validation (PRD §13.1, ADR 0004). Takes every content
 * file already read and parsed, and returns every rule broken, each naming the
 * file and the rule, so authors can fix them all in one go.
 */

export interface SourceFile {
  /** Path shown in error messages, relative to the repository root. */
  file: string;
  /** Slug derived from the file name. */
  id: string;
  data: unknown;
}

export interface LessonSourceFile extends SourceFile {
  /** Course slug, taken from the Lesson's folder. */
  course: string;
  tree: Root;
}

/** A data file that belongs to one Lesson, e.g. its Question Pool: `<course>/<lesson>.yaml`. */
export interface LessonDataFile extends SourceFile {
  course: string;
}

/** A GLB model file anywhere in the project. */
export interface ModelFile {
  file: string;
  bytes: number;
}

/** GLB models are the exception and stay small (PRD §5.4, ADR 0005). */
export const GLB_BUDGET_BYTES = 2 * 1024 * 1024;

export interface ContentInput {
  subjects: SourceFile[];
  courses: SourceFile[];
  lessons: LessonSourceFile[];
  cheatsheets: LessonSourceFile[];
  questionPools: LessonDataFile[];
  challenges: LessonDataFile[];
  labs: LessonDataFile[];
  /** Narration scripts, for the Lessons that have one; optional so tests can leave them out. */
  videos?: LessonDataFile[];
  /** Narration scripts of Course overview videos. */
  courseVideos?: SourceFile[];
  /** Ids of the Lessons' 3D clips, `<course>-<lesson>`. */
  clips?: string[];
  /** Video thumbnails, as paths on the site, e.g. `/videos/git/branches.jpg`. */
  thumbnails?: string[];
  /** GLB models anywhere in the project; optional so tests can leave it out. */
  models?: ModelFile[];
  /** Files that could not be parsed at all, e.g. broken YAML. */
  parseErrors?: ContentError[];
}

export interface ContentError {
  file: string;
  rule: string;
  message: string;
  line?: number;
  /** A warning is reported but never fails the build. */
  severity?: 'warning';
}

export function formatError(error: ContentError): string {
  const where = error.line === undefined ? error.file : `${error.file}:${error.line}`;
  return `${where} [${error.rule}]${error.severity === 'warning' ? ' (warning)' : ''} ${error.message}`;
}

/** Problems that fail the build, and warnings that are only reported. */
export function splitBySeverity(found: readonly ContentError[]): { errors: ContentError[]; warnings: ContentError[] } {
  return {
    errors: found.filter((e) => e.severity !== 'warning'),
    warnings: found.filter((e) => e.severity === 'warning'),
  };
}

type Issues = readonly { path: readonly PropertyKey[]; message: string }[];

function schemaErrors(file: string, issues: Issues): ContentError[] {
  return issues.map((issue) => {
    const field = issue.path.map(String).join('.');
    const isDate = field.startsWith('lastVerified');
    return {
      file,
      rule: isDate ? 'last-verified' : 'frontmatter',
      message: field ? `${field}: ${issue.message}` : issue.message,
    };
  });
}

/** `questions.3.options` → `Question 4, options`, so authors can find the item. */
function listErrors(file: string, rule: string, list: string, noun: string, issues: Issues): ContentError[] {
  return issues.map((issue) => {
    const [head, index, ...rest] = issue.path.map(String);
    const where =
      head === list && index !== undefined && /^\d+$/.test(index)
        ? [`${noun} ${Number(index) + 1}`, ...rest].join(', ')
        : head === list && index === undefined
          ? ''
          : issue.path.map(String).join('.');
    return { file, rule, message: where ? `${where}: ${issue.message}` : issue.message };
  });
}

/**
 * A Course appears on the site only when it is complete (PRD §10, §16.2): every planned Lesson and
 * Cheatsheet is written. `earlyRelease` (with a reason) is the one, explicit, exception.
 */
export function checkRelease(file: string, course: CourseData): ContentError[] {
  if (course.released && course.lessons.length === 0) {
    return [{ file, rule: 'release', message: 'a released Course needs at least one Lesson; set released: false' }];
  }
  const { lessons, cheatsheets } = course.upcoming;
  const missing = [
    lessons.length ? `${lessons.length} upcoming Lesson${lessons.length === 1 ? '' : 's'}` : '',
    cheatsheets.length ? `${cheatsheets.length} upcoming Cheatsheet${cheatsheets.length === 1 ? '' : 's'}` : '',
  ].filter(Boolean);
  if (course.released && missing.length > 0 && !course.earlyRelease) {
    return [
      {
        file,
        rule: 'release',
        message: `Course is released but still has ${missing.join(' and ')}; write them first, or set released: false`,
      },
    ];
  }
  if (course.earlyRelease && !course.released) {
    return [{ file, rule: 'release', message: 'earlyRelease only applies to a released Course' }];
  }
  if (course.earlyRelease && missing.length === 0) {
    return [{ file, rule: 'release', message: 'Course is complete: remove earlyRelease' }];
  }
  return [];
}

/**
 * The Course Quiz draws from every Lesson's pool (ADR 0007), so no two Questions in one Course may share
 * a prompt: the Learner could be asked the same thing twice.
 */
export function checkUniquePrompts(pools: readonly LessonDataFile[]): ContentError[] {
  const errors: ContentError[] = [];
  const seen = new Map<string, string>();
  for (const pool of pools) {
    const parsed = questionPoolSchema.safeParse(pool.data);
    if (!parsed.success) continue;
    parsed.data.questions.forEach((q, i) => {
      const key = `${pool.course}\u0000${q.prompt.replace(/\s+/g, ' ').trim().toLowerCase()}`;
      const first = seen.get(key);
      if (first) {
        errors.push({
          file: pool.file,
          rule: 'question-pool',
          message: `Question ${i + 1}: the same prompt is already in ${first}; the Course Quiz could ask it twice`,
        });
      } else {
        seen.set(key, `${pool.file} (Question ${i + 1})`);
      }
    });
  }
  return errors;
}

export function validateContent(input: ContentInput): ContentError[] {
  const errors: ContentError[] = [...(input.parseErrors ?? [])];

  const subjects = new Map<string, SubjectData>();
  for (const subject of input.subjects) {
    const result = subjectSchema.safeParse(subject.data);
    if (!result.success) errors.push(...schemaErrors(subject.file, result.error.issues));
    else subjects.set(subject.id, result.data);
  }
  const subjectIds = new Set(input.subjects.map((s) => s.id));

  for (const sheet of input.cheatsheets) {
    const result = cheatsheetSchema.safeParse(sheet.data);
    if (!result.success) errors.push(...schemaErrors(sheet.file, result.error.issues));
    const tools = result.success ? result.data.lastVerified.tools : undefined;
    for (const v of [...checkCodeCaptions(sheet.tree), ...checkToolVersions(sheet.tree, tools)]) {
      errors.push({ file: sheet.file, ...v });
    }
  }
  const cheatsheetIds = new Set(input.cheatsheets.map((c) => `${c.course}/${c.id}`));

  const courses = new Map<string, { file: string; data: CourseData }>();
  const seenCourseIds = new Map<string, string>();
  for (const course of input.courses) {
    const duplicate = seenCourseIds.get(course.id);
    if (duplicate) {
      errors.push({
        file: course.file,
        rule: 'unique-course',
        message: `Course slug "${course.id}" is already used by ${duplicate}`,
      });
      continue;
    }
    seenCourseIds.set(course.id, course.file);
    const result = courseSchema.safeParse(course.data);
    if (!result.success) {
      errors.push(...schemaErrors(course.file, result.error.issues));
      continue;
    }
    courses.set(course.id, { file: course.file, data: result.data });
  }

  /** The Subject a Lesson's Course belongs to, for its Subject-level rules (ADR 0019). */
  const subjectOf = (course: string): SubjectData | undefined => {
    const subject = courses.get(course)?.data.subject;
    return subject === undefined ? undefined : subjects.get(subject);
  };
  const needsTerminalLabs = (course: string) => (subjectOf(course)?.terminalLabs ?? 'required') === 'required';
  const needsScenario = (course: string) => subjectOf(course)?.scenarios === 'required';

  const lessons = new Map<string, { file: string; data: LessonData; course: string }>();
  for (const lesson of input.lessons) {
    const result = lessonSchema.safeParse(lesson.data);
    if (!result.success) {
      errors.push(...schemaErrors(lesson.file, result.error.issues));
    }
    const tools = result.success ? result.data.lastVerified.tools : undefined;
    const cloud = result.success ? result.data.cloud : false;
    const hrCallout = result.success ? result.data.hrCallout : false;
    for (const v of checkLessonBody(lesson.tree, tools, {
      cloud,
      hrCallout,
      terminalLabs: needsTerminalLabs(lesson.course),
    })) {
      errors.push({ file: lesson.file, ...v });
    }
    if (result.success) {
      lessons.set(`${lesson.course}/${lesson.id}`, { file: lesson.file, data: result.data, course: lesson.course });
    }
  }
  // Lessons with invalid frontmatter still exist for reference checks.
  const lessonIds = new Set(input.lessons.map((l) => `${l.course}/${l.id}`));

  for (const [id, { file, data }] of courses) {
    if (!subjectIds.has(data.subject)) {
      errors.push({
        file,
        rule: 'subject',
        message: `subject "${data.subject}" is not a known Subject (known: ${[...subjectIds].join(', ') || 'none'})`,
      });
    }
    const sameOrder = [...courses].find(
      ([other, o]) => other < id && o.data.subject === data.subject && o.data.order === data.order,
    );
    if (sameOrder) {
      errors.push({
        file,
        rule: 'order',
        message: `order ${data.order} is also used by "${sameOrder[0]}" in the same Subject; give each Course its own place`,
      });
    }
    for (const ref of data.recommendedCourses) {
      const recommended = courses.get(ref);
      if (
        ref !== id &&
        recommended &&
        recommended.data.subject === data.subject &&
        recommended.data.order >= data.order
      ) {
        errors.push({
          file,
          rule: 'order',
          message: `Recommended Course "${ref}" (order ${recommended.data.order}) should come before this Course (order ${data.order})`,
        });
      }
      if (ref === id) {
        errors.push({ file, rule: 'reference', message: 'a Course cannot recommend itself' });
      } else if (!seenCourseIds.has(ref)) {
        errors.push({ file, rule: 'reference', message: `Recommended Course "${ref}" does not exist` });
      }
    }
    const listed = new Set<string>();
    for (const lesson of data.lessons) {
      if (listed.has(lesson)) {
        errors.push({ file, rule: 'lessons', message: `Lesson "${lesson}" is listed more than once` });
      }
      listed.add(lesson);
      if (!lessonIds.has(`${id}/${lesson}`)) {
        errors.push({
          file,
          rule: 'lessons',
          message: `Lesson "${lesson}" is listed but src/content/lessons/${id}/${lesson}.mdx does not exist`,
        });
      }
    }
    for (const sheet of data.cheatsheets) {
      if (!cheatsheetIds.has(`${id}/${sheet}`)) {
        errors.push({ file, rule: 'reference', message: `Cheatsheet "${sheet}" does not exist in this Course` });
      }
    }
    errors.push(...checkRelease(file, data));
  }

  for (const lesson of input.lessons) {
    const course = courses.get(lesson.course);
    if (!seenCourseIds.has(lesson.course)) {
      errors.push({
        file: lesson.file,
        rule: 'lessons',
        message: `Lesson is in folder "${lesson.course}" but there is no Course with that slug`,
      });
    } else if (course && !course.data.lessons.includes(lesson.id)) {
      errors.push({
        file: lesson.file,
        rule: 'lessons',
        message: `Lesson is not listed in ${course.file} under lessons`,
      });
    }
  }

  for (const sheet of input.cheatsheets) {
    const course = courses.get(sheet.course);
    if (!seenCourseIds.has(sheet.course)) {
      errors.push({
        file: sheet.file,
        rule: 'reference',
        message: `Cheatsheet is in folder "${sheet.course}" but there is no Course with that slug`,
      });
    } else if (course && !course.data.cheatsheets.includes(sheet.id)) {
      errors.push({
        file: sheet.file,
        rule: 'reference',
        message: `Cheatsheet is not listed in ${course.file} under cheatsheets`,
      });
    }
  }

  for (const [id, { file, data, course }] of lessons) {
    for (const ref of data.recommendedLessons) {
      if (ref === id) {
        errors.push({ file, rule: 'reference', message: 'a Lesson cannot recommend itself' });
      } else if (!lessonIds.has(ref)) {
        errors.push({ file, rule: 'reference', message: `Recommended Lesson "${ref}" does not exist` });
      }
    }
    for (const sheet of data.relatedCheatsheets) {
      if (!cheatsheetIds.has(`${course}/${sheet}`)) {
        errors.push({
          file,
          rule: 'reference',
          message: `related Cheatsheet "${sheet}" does not exist in this Course`,
        });
      }
    }
  }

  errors.push(
    ...lessonDataErrors(input.questionPools, lessonIds, 'question-pool', 'questions', 'Question Pool', (pool) =>
      listErrors(
        pool.file,
        'question-pool',
        'questions',
        'Question',
        questionPoolSchema.safeParse(pool.data).error?.issues ?? [],
      ),
    ),
  );
  errors.push(...checkUniquePrompts(input.questionPools));
  errors.push(
    ...lessonDataErrors(input.challenges, lessonIds, 'challenge', 'challenges', 'Challenge', (file) =>
      listErrors(
        file.file,
        'challenge',
        'challenges',
        'Challenge',
        challengeFileSchema.safeParse(file.data).error?.issues ?? [],
      ),
    ),
  );
  errors.push(...checkScenarios(input, needsScenario));

  errors.push(
    ...lessonDataErrors(
      input.labs,
      lessonIds,
      'terminal-lab',
      'labs',
      'Terminal Lab',
      (file) =>
        listErrors(file.file, 'terminal-lab', 'labs', 'Lab', labFileSchema.safeParse(file.data).error?.issues ?? []),
      (lesson) => needsTerminalLabs(lesson.course),
    ),
  );
  errors.push(...checkLabReferences(input));

  errors.push(
    ...lessonDataErrors(
      input.videos ?? [],
      lessonIds,
      'video',
      'videos',
      'narration script',
      (file) =>
        listErrors(file.file, 'video', 'scenes', 'Scene', videoScriptSchema.safeParse(file.data).error?.issues ?? []),
      () => false,
    ),
    ...checkVideos(input),
  );

  for (const model of input.models ?? []) {
    if (model.bytes > GLB_BUDGET_BYTES) {
      errors.push({
        file: model.file,
        rule: 'glb-size',
        message: `GLB model is ${(model.bytes / 1024 / 1024).toFixed(2)} MB; the budget is 2 MB per model. Simplify it or build the shape in code`,
      });
    }
  }

  return errors;

  /** Checks a per-Lesson data file collection: valid, belongs to a Lesson, and every Lesson has one. */
  function lessonDataErrors(
    files: readonly LessonDataFile[],
    known: ReadonlySet<string>,
    rule: string,
    folder: string,
    noun: string,
    validate: (file: LessonDataFile) => ContentError[],
    /** Whether a Lesson must have one of these files; every Lesson does unless this says otherwise. */
    required: (lesson: LessonSourceFile) => boolean = () => true,
  ): ContentError[] {
    const found: ContentError[] = [];
    const have = new Set<string>();
    for (const file of files) {
      const id = `${file.course}/${file.id}`;
      have.add(id);
      found.push(...validate(file));
      if (!known.has(id)) {
        found.push({
          file: file.file,
          rule,
          message: `there is no Lesson src/content/lessons/${id}.mdx for this ${noun} file`,
        });
      }
    }
    for (const lesson of input.lessons) {
      const id = `${lesson.course}/${lesson.id}`;
      if (!have.has(id) && required(lesson)) {
        found.push({
          file: lesson.file,
          rule,
          message:
            rule === 'question-pool'
              ? `Lesson has no Question Pool; add src/content/${folder}/${id}.yaml with at least 8 Questions`
              : rule === 'terminal-lab'
                ? `Lesson has no Terminal Labs; add src/content/${folder}/${id}.yaml with at least one Lab`
                : `Lesson has no Challenge; add src/content/${folder}/${id}.yaml with at least one`,
        });
      }
    }
    return found;
  }
}

/**
 * Scenario Challenges (ADR 0019): every Scenario keeps the graph rules, naming the node that breaks one, and a
 * Lesson whose Subject has `scenarios: required` has exactly one Scenario.
 */
export function checkScenarios(input: ContentInput, required: (course: string) => boolean): ContentError[] {
  const errors: ContentError[] = [];
  const files = new Map(input.challenges.map((f) => [`${f.course}/${f.id}`, f]));
  for (const file of input.challenges) {
    const parsed = challengeFileSchema.safeParse(file.data);
    if (!parsed.success) continue;
    parsed.data.challenges.forEach((challenge, i) => {
      if (challenge.type !== 'scenario') return;
      for (const v of checkScenario(challenge)) {
        const where = v.node ? `node "${v.node}" ` : '';
        errors.push({
          file: file.file,
          rule: 'scenario',
          message: `Challenge ${i + 1} ("${challenge.id}"): ${where}${v.message}`,
        });
      }
    });
  }
  for (const lesson of input.lessons) {
    if (!required(lesson.course)) continue;
    const file = files.get(`${lesson.course}/${lesson.id}`);
    const parsed = file ? challengeFileSchema.safeParse(file.data) : undefined;
    if (file && !parsed?.success) continue; // already reported
    const count = parsed?.data?.challenges.filter((c) => c.type === 'scenario').length ?? 0;
    if (count !== 1) {
      errors.push({
        file: file?.file ?? lesson.file,
        rule: 'scenario',
        message:
          count === 0
            ? `Lesson has no Scenario; its Subject has scenarios: required, so add one Challenge with type: scenario`
            : `Lesson has ${count} Scenarios; its Subject has scenarios: required, which means exactly one`,
      });
    }
  }
  return errors;
}

/** Every `<TerminalLab id>` names a Lab in the Lesson's labs file, and every Lab is placed exactly once. */
export function checkLabReferences(input: ContentInput): ContentError[] {
  const errors: ContentError[] = [];
  for (const lesson of input.lessons) {
    const labFile = input.labs.find((l) => l.course === lesson.course && l.id === lesson.id);
    const parsed = labFile ? labFileSchema.safeParse(labFile.data) : undefined;
    if (!labFile || !parsed?.success) continue;
    const defined = new Set(parsed.data.labs.map((l) => l.id));
    const used = new Map<string, number>();
    for (const ref of terminalLabs(lesson.tree)) {
      used.set(ref.id, (used.get(ref.id) ?? 0) + 1);
      if (ref.id && !defined.has(ref.id)) {
        errors.push({
          file: lesson.file,
          rule: 'terminal-lab',
          message: `<TerminalLab id="${ref.id}"> names a Lab that is not in ${labFile.file}`,
          ...(ref.line === undefined ? {} : { line: ref.line }),
        });
      }
    }
    for (const id of defined) {
      const count = used.get(id) ?? 0;
      if (count !== 1) {
        errors.push({
          file: labFile.file,
          rule: 'terminal-lab',
          message:
            count === 0
              ? `Lab "${id}" is not placed in the Lesson; add <TerminalLab id="${id}" /> inside a Step`
              : `Lab "${id}" is placed ${count} times in the Lesson; place it once`,
        });
      }
    }
  }
  return errors;
}
