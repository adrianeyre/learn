import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseMdx } from '../../src/lib/content/parse';
import { loadContent } from '../../src/lib/content/load';
import { formatError, validateContent } from '../../src/lib/content/validate';
import { parseYamlFile } from '../../src/lib/content/parse';
import { GLB_BUDGET_BYTES } from '../../src/lib/content/validate';
import type { ContentInput, LessonDataFile, LessonSourceFile } from '../../src/lib/content/validate';

/** The site's real content, read once for the whole file: reading it takes seconds, and these tests only look. */
let realContent: Promise<ContentInput> | undefined;
const loadRealContent = (): Promise<ContentInput> =>
  (realContent ??= loadContent(fileURLToPath(new URL('../../', import.meta.url))));
// Read before the tests start, with time to spare, so no single test's 5-second timeout pays for it.
beforeAll(() => loadRealContent(), 60_000);

const GOOD_BODY = `<Overview>
First paragraph about the Lesson.

Second paragraph about the Lesson.
</Overview>

<Step id="one" title="One">
Hello

<TerminalLab id="lab-one" />
</Step>

<KeyPoints>
- A
- B
- C
</KeyPoints>`;

function lesson(id: string, course: string, data: Record<string, unknown> = {}, body = GOOD_BODY): LessonSourceFile {
  return {
    file: `src/content/lessons/${course}/${id}.mdx`,
    id,
    course,
    data: {
      title: 'T',
      description: 'D',
      estimatedMinutes: 5,
      lastVerified: { date: '2026-12-02' },
      ...data,
    },
    tree: parseMdx(body).tree,
  };
}

const question = (n: number) => ({
  prompt: `Question ${n}?`,
  options: [{ text: 'Right', correct: true }, { text: 'Wrong' }, { text: 'Also wrong' }],
  explanation: 'Because.',
});

function pool(
  id: string,
  course: string,
  questions: unknown[] = Array.from({ length: 8 }, (_, n) => question(n)),
): LessonDataFile {
  return { file: `src/content/questions/${course}/${id}.yaml`, id, course, data: { questions } };
}

const orderChallenge = { id: 'order-it', type: 'order', title: 'T', instructions: 'I', items: ['a', 'b', 'c'] };

function challenges(id: string, course: string, list: unknown[] = [orderChallenge]): LessonDataFile {
  return { file: `src/content/challenges/${course}/${id}.yaml`, id, course, data: { challenges: list } };
}

const labStep = {
  guide: 'Echo prints text.',
  task: 'Type `echo hi`.',
  hint: 'Like this.',
  accept: ['echo hi'],
  output: 'hi',
  explain: 'It printed hi.',
};

function labs(
  id: string,
  course: string,
  list: unknown[] = [{ id: 'lab-one', title: 'L', intro: 'I', steps: [labStep, labStep, labStep] }],
): LessonDataFile {
  return { file: `src/content/labs/${course}/${id}.yaml`, id, course, data: { labs: list } };
}

function input(overrides: Partial<ContentInput> = {}): ContentInput {
  return {
    subjects: [
      {
        file: 'src/content/subjects/technology.yaml',
        id: 'technology',
        data: { title: 'Tech', summary: 'S', order: 1 },
      },
    ],
    courses: [
      {
        file: 'src/content/courses/docker.yaml',
        id: 'docker',
        data: {
          subject: 'technology',
          title: 'Docker',
          order: 1,
          summary: 'S',
          topicTags: ['Containers'],
          lessons: ['one'],
        },
      },
    ],
    lessons: [lesson('one', 'docker')],
    cheatsheets: [],
    questionPools: [pool('one', 'docker')],
    challenges: [challenges('one', 'docker')],
    labs: [labs('one', 'docker')],
    ...overrides,
  };
}

const rules = (i: ContentInput) => validateContent(i).map((e) => e.rule);

describe('validateContent', () => {
  it('accepts valid content', () => {
    expect(validateContent(input())).toEqual([]);
  });

  it('fails a missing or invalid Last Verified date', () => {
    const missing = input({ lessons: [lesson('one', 'docker', { lastVerified: undefined })] });
    const invalid = input({ lessons: [lesson('one', 'docker', { lastVerified: { date: '2026-13-45' } })] });
    expect(rules(missing)).toContain('last-verified');
    expect(rules(invalid)).toContain('last-verified');
  });

  it('fails code without tool versions, and code without a caption', () => {
    const body = `${GOOD_BODY}\n\n\`\`\`bash\nls\n\`\`\``;
    expect(rules(input({ lessons: [lesson('one', 'docker', {}, body)] }))).toEqual(
      expect.arrayContaining(['last-verified', 'code-caption']),
    );
  });

  it('fails a Course with an unknown Subject', () => {
    const i = input();
    (i.courses[0]!.data as Record<string, unknown>)['subject'] = 'cooking';
    expect(rules(i)).toContain('subject');
  });

  it('fails a Course with no Subject, or with more than one (#143)', () => {
    const none = input();
    delete (none.courses[0]!.data as Record<string, unknown>)['subject'];
    expect(validateContent(none)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ rule: 'frontmatter', message: expect.stringContaining('subject') }),
      ]),
    );
    const two = input();
    (two.courses[0]!.data as Record<string, unknown>)['subject'] = ['technology', 'leadership'];
    expect(validateContent(two)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ rule: 'frontmatter', message: expect.stringContaining('subject') }),
      ]),
    );
  });

  it('passes a Course in a second, Leadership & Management, Subject added as content only (#143)', () => {
    const i = input();
    i.subjects.push({
      file: 'src/content/subjects/leadership-and-management.yaml',
      id: 'leadership-and-management',
      data: { title: 'Leadership & Management', summary: 'S', order: 2 },
    });
    (i.courses[0]!.data as Record<string, unknown>)['subject'] = 'leadership-and-management';
    expect(validateContent(i)).toEqual([]);
  });

  it('applies technical rules by content, not by Subject: code in Development Fundamentals still needs them (#163)', () => {
    const body = `${GOOD_BODY}\n\n\`\`\`python\nprint("hi")\n\`\`\``;
    const i = input({ lessons: [lesson('one', 'docker', {}, body)] });
    i.subjects.push({
      file: 'src/content/subjects/development-fundamentals.yaml',
      id: 'development-fundamentals',
      data: { title: 'Development Fundamentals', summary: 'S', order: 2 },
    });
    (i.courses[0]!.data as Record<string, unknown>)['subject'] = 'development-fundamentals';
    expect(rules(i)).toEqual(expect.arrayContaining(['last-verified', 'code-caption']));
  });

  it('fails two Courses with the same slug', () => {
    const i = input();
    i.courses.push({ ...i.courses[0]!, file: 'src/content/courses/docker.yml' });
    expect(rules(i)).toContain('unique-course');
  });

  it('fails two Courses with the same slug even in different Subjects, as Course URLs have no Subject (#143)', () => {
    const i = input();
    i.subjects.push({
      file: 'src/content/subjects/leadership-and-management.yaml',
      id: 'leadership-and-management',
      data: { title: 'Leadership & Management', summary: 'S', order: 2 },
    });
    i.courses.push({
      ...i.courses[0]!,
      file: 'src/content/courses/docker.yml',
      data: { ...(i.courses[0]!.data as Record<string, unknown>), subject: 'leadership-and-management' },
    });
    expect(validateContent(i)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ rule: 'unique-course', file: 'src/content/courses/docker.yml' }),
      ]),
    );
  });

  describe('release (#72): a Course appears only when complete', () => {
    const course = (data: Record<string, unknown>) => {
      const i = input();
      Object.assign(i.courses[0]!.data as Record<string, unknown>, data);
      return validateContent(i).filter((e) => e.rule === 'release');
    };
    const upcoming = { lessons: ['Docker Compose'], cheatsheets: ['Dockerfile Reference', 'Docker Compose'] };

    it('accepts a complete released Course and an incomplete unreleased one', () => {
      expect(course({ released: true })).toEqual([]);
      expect(course({ released: false, upcoming })).toEqual([]);
    });

    it('fails a released Course that still has upcoming Lessons or Cheatsheets', () => {
      expect(course({ released: true, upcoming }).map(formatError)).toEqual([
        'src/content/courses/docker.yaml [release] Course is released but still has 1 upcoming Lesson and 2 upcoming Cheatsheets; write them first, or set released: false',
      ]);
      expect(course({ released: true, upcoming: { cheatsheets: ['A'] } })).toHaveLength(1);
    });

    it('allows an explicit early release with a reason, and only then', () => {
      expect(course({ released: true, upcoming, earlyRelease: 'The platform is proven on it.' })).toEqual([]);
      expect(course({ released: false, upcoming, earlyRelease: 'Why' }).map((e) => e.message)).toEqual([
        'earlyRelease only applies to a released Course',
      ]);
      expect(course({ released: true, earlyRelease: 'Why' }).map((e) => e.message)).toEqual([
        'Course is complete: remove earlyRelease',
      ]);
    });

    it('accepts an unreleased Course shell with no Lessons yet, but not a released one (#127)', () => {
      const shell = (released: boolean) => {
        const i = input({ lessons: [], questionPools: [], challenges: [], labs: [] });
        Object.assign(i.courses[0]!.data as Record<string, unknown>, {
          lessons: [],
          released,
          upcoming: { lessons: ['Event Streaming Explained'] },
        });
        return validateContent(i).map(formatError);
      };
      expect(shell(false)).toEqual([]);
      expect(shell(true)).toEqual([
        'src/content/courses/docker.yaml [release] a released Course needs at least one Lesson; set released: false',
      ]);
    });

    it('fails an empty earlyRelease reason', () => {
      const i = input();
      Object.assign(i.courses[0]!.data as Record<string, unknown>, { released: true, upcoming, earlyRelease: ' ' });
      expect(rules(i)).toContain('frontmatter');
    });
  });

  it('fails unknown Recommended Course and Lesson references', () => {
    const i = input({ lessons: [lesson('one', 'docker', { recommendedLessons: ['git/nope'] })] });
    (i.courses[0]!.data as Record<string, unknown>)['recommendedCourses'] = ['kafka'];
    const errors = validateContent(i);
    expect(errors.map((e) => e.message)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Recommended Course "kafka" does not exist'),
        expect.stringContaining('Recommended Lesson "git/nope" does not exist'),
      ]),
    );
  });

  it('accepts a Recommended Lesson in another Course', () => {
    const i = input();
    i.courses.push({
      file: 'src/content/courses/git.yaml',
      id: 'git',
      data: { subject: 'technology', title: 'Git', order: 2, summary: 'S', topicTags: ['VCS'], lessons: ['two'] },
    });
    i.lessons.push(lesson('two', 'git', { recommendedLessons: ['docker/one'] }));
    i.questionPools.push(pool('two', 'git'));
    i.challenges.push(challenges('two', 'git'));
    i.labs.push(labs('two', 'git'));
    expect(validateContent(i)).toEqual([]);
  });

  describe('Course order within a Subject', () => {
    const withGit = (gitOrder: number, recommendedCourses: string[] = []) => {
      const i = input();
      i.courses.push({
        file: 'src/content/courses/git.yaml',
        id: 'git',
        data: {
          subject: 'technology',
          title: 'Git',
          order: gitOrder,
          summary: 'S',
          topicTags: ['VCS'],
          lessons: ['two'],
          recommendedCourses,
        },
      });
      i.lessons.push(lesson('two', 'git'));
      i.questionPools.push(pool('two', 'git'));
      i.challenges.push(challenges('two', 'git'));
      i.labs.push(labs('two', 'git'));
      return i;
    };

    it('fails two Courses in one Subject with the same order', () => {
      const errors = validateContent(withGit(1));
      expect(errors).toEqual([
        expect.objectContaining({
          file: 'src/content/courses/git.yaml',
          rule: 'order',
          message: expect.stringContaining('"docker"'),
        }),
      ]);
    });

    it('fails a Course placed before a Recommended Course in its Subject', () => {
      const i = withGit(2);
      (i.courses[0]!.data as Record<string, unknown>)['recommendedCourses'] = ['git'];
      expect(validateContent(i).map((e) => e.message)).toEqual([
        'Recommended Course "git" (order 2) should come before this Course (order 1)',
      ]);
    });

    it('accepts a Course after its Recommended Course', () => {
      expect(validateContent(withGit(2, ['docker']))).toEqual([]);
    });
  });

  it('fails Lessons listed but missing, and Lesson files not listed', () => {
    const i = input({ lessons: [lesson('one', 'docker'), lesson('extra', 'docker')] });
    (i.courses[0]!.data as Record<string, unknown>)['lessons'] = ['one', 'missing'];
    const messages = validateContent(i).map((e) => e.message);
    expect(messages).toEqual(
      expect.arrayContaining([
        expect.stringContaining('missing.mdx does not exist'),
        expect.stringContaining('not listed'),
      ]),
    );
  });

  it('fails unknown Cheatsheets', () => {
    const i = input({ lessons: [lesson('one', 'docker', { relatedCheatsheets: ['cli'] })] });
    const messages = validateContent(i).map((e) => e.message);
    expect(messages).toEqual(expect.arrayContaining([expect.stringContaining('Cheatsheet "cli"')]));
  });

  it('fails Cheatsheet code blocks without captions or tool versions', () => {
    const i = input({
      cheatsheets: [
        {
          file: 'src/content/cheatsheets/docker/cli.mdx',
          id: 'cli',
          course: 'docker',
          data: { title: 'CLI', description: 'D', lastVerified: { date: '2026-12-02' } },
          tree: parseMdx('```bash\ndocker ps\n```').tree,
        },
      ],
    });
    expect(rules(i)).toEqual(expect.arrayContaining(['code-caption', 'last-verified']));
  });

  it('fails Lessons missing Key Points or Steps', () => {
    expect(rules(input({ lessons: [lesson('one', 'docker', {}, 'Just text')] }))).toEqual(
      expect.arrayContaining(['steps', 'key-points']),
    );
  });

  it('names the file and the rule in every message', () => {
    const [error] = validateContent(input({ lessons: [lesson('one', 'docker', {}, 'Just text')] }));
    expect(formatError(error!)).toMatch(/^src\/content\/lessons\/docker\/one\.mdx \[overview\] /);
    expect(formatError({ file: 'a.mdx', rule: 'code-caption', message: 'm', line: 4 })).toBe(
      'a.mdx:4 [code-caption] m',
    );
  });
});

describe('Question Pools', () => {
  const messages = (i: ContentInput) => validateContent(i).map(formatError);

  it('fails a pool with fewer than 8 Questions', () => {
    const i = input({ questionPools: [pool('one', 'docker', [question(1), question(2)])] });
    expect(messages(i)).toEqual([
      expect.stringContaining('[question-pool] a Question Pool needs at least 8 Questions'),
    ]);
  });

  it('fails unless a Question has 3–4 Options', () => {
    const two = { ...question(1), options: [{ text: 'A', correct: true }, { text: 'B' }] };
    const five = { ...question(1), options: ['A', 'B', 'C', 'D', 'E'].map((text, n) => ({ text, correct: n === 0 })) };
    for (const bad of [two, five]) {
      const i = input({
        questionPools: [pool('one', 'docker', [bad, ...Array.from({ length: 7 }, (_, n) => question(n))])],
      });
      expect(messages(i)).toEqual([expect.stringContaining('Question 1, options: needs 3–4 Options')]);
    }
  });

  it('fails unless exactly one Option is correct', () => {
    const none = { ...question(1), options: [{ text: 'A' }, { text: 'B' }, { text: 'C' }] };
    const two = {
      ...question(1),
      options: [{ text: 'A', correct: true }, { text: 'B', correct: true }, { text: 'C' }],
    };
    for (const bad of [none, two]) {
      const i = input({
        questionPools: [pool('one', 'docker', [...Array.from({ length: 8 }, (_, n) => question(n)), bad])],
      });
      expect(messages(i)).toEqual([expect.stringContaining('Question 9, options: needs exactly one correct Option')]);
    }
  });

  it('fails a Question with no Explanation', () => {
    const missing = Object.fromEntries(Object.entries(question(1)).filter(([k]) => k !== 'explanation'));
    const blank = { ...question(1), explanation: '  ' };
    for (const bad of [missing, blank]) {
      const i = input({
        questionPools: [pool('one', 'docker', [bad, ...Array.from({ length: 8 }, (_, n) => question(n))])],
      });
      expect(messages(i)).toEqual([expect.stringContaining('Question 1, explanation: needs an Explanation')]);
    }
  });

  it('accepts pinned-last Options and code in prompts', () => {
    const pinned = {
      prompt: 'What does `docker ps` show?\n\n```bash\ndocker ps\n```',
      options: [{ text: 'A' }, { text: 'B' }, { text: 'All of the above', correct: true, pinnedLast: true }],
      explanation: 'E',
    };
    const i = input({
      questionPools: [pool('one', 'docker', [pinned, ...Array.from({ length: 7 }, (_, n) => question(n))])],
    });
    expect(messages(i)).toEqual([]);
  });

  it('fails the same prompt in two pools of one Course, but allows it in another Course', () => {
    const repeated = { ...question(99), prompt: 'What is a container?' };
    const twice = (course: string) => [
      ...Array.from({ length: 8 }, (_, n) => question(n)).map((q) => ({ ...q, prompt: `${course} ${q.prompt}` })),
      repeated,
    ];
    const errors = validateContent(
      input({
        lessons: [lesson('one', 'docker'), lesson('two', 'docker')],
        questionPools: [pool('one', 'docker', twice('one')), pool('two', 'docker', twice('two'))],
        challenges: [challenges('one', 'docker'), challenges('two', 'docker')],
      }),
    ).map(formatError);
    expect(errors).toContain(
      'src/content/questions/docker/two.yaml [question-pool] Question 9: the same prompt is already in src/content/questions/docker/one.yaml (Question 9); the Course Quiz could ask it twice',
    );
    const otherCourse = validateContent(
      input({
        questionPools: [pool('one', 'docker', twice('one')), pool('two', 'git', twice('two'))],
      }),
    ).filter((e) => e.message.includes('could ask it twice'));
    expect(otherCourse).toEqual([]);
  });

  it('fails a Lesson without a pool, and a pool without a Lesson', () => {
    const i = input({ questionPools: [pool('ghost', 'docker')] });
    expect(messages(i)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('one.mdx [question-pool] Lesson has no Question Pool'),
        expect.stringContaining('ghost.yaml [question-pool] there is no Lesson'),
      ]),
    );
  });
});

describe('Challenges', () => {
  const messages = (i: ContentInput) => validateContent(i).map(formatError);

  it('fails a Lesson with no Challenge', () => {
    expect(messages(input({ challenges: [] }))).toEqual([
      expect.stringContaining('[challenge] Lesson has no Challenge'),
    ]);
    expect(messages(input({ challenges: [challenges('one', 'docker', [])] }))).toEqual([
      expect.stringContaining('a Lesson needs at least one Challenge'),
    ]);
  });

  it('accepts each Challenge type', () => {
    const place = {
      id: 'place-it',
      type: 'place',
      title: 'T',
      instructions: 'I',
      targets: [
        { id: 'node-a', label: 'Node A' },
        { id: 'node-b', label: 'Node B' },
      ],
      items: [
        { id: 'pod-1', label: 'Pod 1', target: 'node-a' },
        { id: 'pod-2', label: 'Pod 2', target: 'node-b' },
      ],
    };
    const connect = {
      id: 'connect-it',
      type: 'connect',
      title: 'T',
      instructions: 'I',
      from: [{ id: 'service', label: 'Service' }],
      to: [
        { id: 'pod-1', label: 'Pod 1' },
        { id: 'pod-2', label: 'Pod 2' },
      ],
      connections: [['service', 'pod-1']],
    };
    expect(messages(input({ challenges: [challenges('one', 'docker', [orderChallenge, place, connect])] }))).toEqual(
      [],
    );
  });

  it('fails a broken Challenge, naming which one', () => {
    const badPlace = {
      id: 'place-it',
      type: 'place',
      title: 'T',
      instructions: 'I',
      targets: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
      items: [
        { id: 'x', label: 'X', target: 'a' },
        { id: 'y', label: 'Y', target: 'nowhere' },
      ],
    };
    const badConnect = {
      id: 'connect-it',
      type: 'connect',
      title: 'T',
      instructions: 'I',
      from: [{ id: 's', label: 'S' }],
      to: [
        { id: 'p', label: 'P' },
        { id: 'q', label: 'Q' },
      ],
      connections: [['s', 'zzz']],
    };
    const shortOrder = { ...orderChallenge, items: ['only', 'two'] };
    const unknownType = { ...orderChallenge, type: 'juggle' };
    const errors = messages(
      input({ challenges: [challenges('one', 'docker', [shortOrder, badPlace, badConnect, unknownType])] }),
    );
    expect(errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Challenge 1, items: needs 3–8 items'),
        expect.stringContaining('Challenge 2, items: item "y" names unknown target "nowhere"'),
        expect.stringContaining('Challenge 3, connections: connection [s, zzz]'),
        expect.stringMatching(/Challenge 4, type: /),
      ]),
    );
  });

  it('fails Markdown backticks in Challenge text, which is shown as plain text', () => {
    const i = input({
      challenges: [challenges('one', 'docker', [{ ...orderChallenge, instructions: 'Run `docker ps` first.' }])],
    });
    expect(validateContent(i).map(formatError)).toEqual([
      'src/content/challenges/docker/one.yaml [challenge] Challenge 1, instructions: is shown as plain text: remove the backticks',
    ]);
  });

  it('fails two Challenges with the same id', () => {
    const errors = messages(input({ challenges: [challenges('one', 'docker', [orderChallenge, orderChallenge])] }));
    expect(errors).toEqual([expect.stringContaining('id "order-it" is used twice')]);
  });
});

describe('Cloud Lessons', () => {
  const COST = '<CostCallout>\nThis Lesson creates a cluster that costs money.\n</CostCallout>';
  const CLEAN = '<CleanUpStep id="clean-up" title="Clean up">\nDelete it.\n</CleanUpStep>';
  const KEY = '<KeyPoints>\n- A\n- B\n- C\n</KeyPoints>';
  const OVERVIEW = '<Overview>\nOne.\n\nTwo.\n</Overview>';
  const STEP = '<Step id="one" title="One">\nHi\n\n<TerminalLab id="lab-one" />\n</Step>';
  const cloud = (body: string) => rules(input({ lessons: [lesson('one', 'docker', { cloud: true }, body)] }));

  it('accepts a Cost Callout first and a Clean-up Step last', () => {
    expect(cloud([COST, OVERVIEW, STEP, CLEAN, KEY].join('\n\n'))).toEqual([]);
  });

  it('fails a Cloud Lesson without a Cost Callout first', () => {
    expect(cloud([OVERVIEW, STEP, CLEAN, KEY].join('\n\n'))).toEqual(['cloud-lesson']);
    expect(cloud([OVERVIEW, STEP, COST, CLEAN, KEY].join('\n\n'))).toEqual(['cloud-lesson']);
  });

  it('fails a Cloud Lesson without a Clean-up Step last', () => {
    expect(cloud([COST, OVERVIEW, STEP, KEY].join('\n\n'))).toEqual(['cloud-lesson']);
    expect(cloud([COST, OVERVIEW, CLEAN.replace('clean-up', 'early'), STEP, KEY].join('\n\n'))).toEqual([
      'cloud-lesson',
    ]);
  });

  it('fails a Cost Callout or Clean-up Step in a Lesson that is not a Cloud Lesson', () => {
    const errors = rules(
      input({ lessons: [lesson('one', 'docker', {}, [COST, OVERVIEW, STEP, CLEAN, KEY].join('\n\n'))] }),
    );
    expect(errors).toEqual(['cloud-lesson', 'cloud-lesson']);
  });
});

describe('GLB models', () => {
  it('fails a GLB over 2 MB and accepts one within budget', () => {
    const models = [
      { file: 'public/models/small.glb', bytes: GLB_BUDGET_BYTES },
      { file: 'public/models/huge.glb', bytes: GLB_BUDGET_BYTES + 1 },
    ];
    expect(validateContent(input({ models })).map(formatError)).toEqual([
      expect.stringMatching(/^public\/models\/huge\.glb \[glb-size\] GLB model is 2\.00 MB/),
    ]);
  });
});

describe('Overview and Terminal Labs', () => {
  const body = (overview: string, step = '<TerminalLab id="lab-one" />') =>
    `${overview}\n\n<Step id="one" title="One">\nHello\n\n${step}\n</Step>\n\n<KeyPoints>\n- A\n- B\n- C\n</KeyPoints>`;
  const withBody = (b: string, extra: Partial<ContentInput> = {}) =>
    validateContent(input({ lessons: [lesson('one', 'docker', {}, b)], ...extra })).map(formatError);
  const TWO = '<Overview>\nOne.\n\nTwo.\n</Overview>';

  it('needs exactly one Overview of 2–6 paragraphs before the first Step', () => {
    expect(withBody(body(TWO))).toEqual([]);
    expect(withBody(body(''))).toEqual([expect.stringContaining('[overview] Lesson has no <Overview>')]);
    expect(withBody(body('<Overview>\nOnly one.\n</Overview>'))).toEqual([
      expect.stringContaining('<Overview> needs 2–6 paragraphs (found 1)'),
    ]);
    expect(withBody(`${body('')}\n\n${TWO}`)).toEqual([
      expect.stringContaining('<Overview> must be at the top level, before the first Step'),
    ]);
    expect(withBody(body(`${TWO}\n\n${TWO}`))).toEqual([expect.stringContaining('2 <Overview> blocks')]);
  });

  it('needs a Terminal Lab inside a Step, naming a Lab in the labs file, each Lab placed once', () => {
    expect(withBody(body(TWO, 'No lab here.'))).toEqual(
      expect.arrayContaining([
        expect.stringContaining('[terminal-lab] Lesson has no <TerminalLab>'),
        expect.stringContaining('Lab "lab-one" is not placed in the Lesson'),
      ]),
    );
    expect(withBody(body(TWO, '<TerminalLab id="nope" />'))).toEqual(
      expect.arrayContaining([expect.stringContaining('<TerminalLab id="nope"> names a Lab that is not in')]),
    );
    expect(withBody(body(TWO, '<TerminalLab id="lab-one" />\n\n<TerminalLab id="lab-one" />'))).toEqual([
      expect.stringContaining('Lab "lab-one" is placed 2 times'),
    ]);
    expect(withBody(`${body(TWO)}\n\n<TerminalLab id="lab-one" />`)).toEqual(
      expect.arrayContaining([expect.stringContaining('<TerminalLab> must be directly inside a <Step>')]),
    );
  });

  it('needs a labs file for every Lesson, with valid Labs', () => {
    expect(withBody(body(TWO), { labs: [] })).toEqual([
      expect.stringContaining('Lesson has no Terminal Labs; add src/content/labs/docker/one.yaml'),
    ]);
    const short = labs('one', 'docker', [{ id: 'lab-one', title: 'L', intro: 'I', steps: [labStep] }]);
    expect(withBody(body(TWO), { labs: [short] })).toEqual([
      expect.stringContaining('[terminal-lab] Lab 1, steps: needs at least 3 Steps'),
    ]);
    const multiLine = labs('one', 'docker', [
      { id: 'lab-one', title: 'L', intro: 'I', steps: [labStep, labStep, { ...labStep, accept: ['a\nb'] }] },
    ]);
    expect(withBody(body(TWO), { labs: [multiLine] })).toEqual([expect.stringContaining('must be a single line')]);
  });
});

describe('real content', () => {
  it('the site content passes validation', async () => {
    const errors = validateContent(await loadRealContent());
    expect(errors.map(formatError)).toEqual([]);
  });

  it('the Git Course is complete and released, with every PRD Lesson and Cheatsheet (#113)', async () => {
    const git = parseYamlFile(await readFile(new URL('../../src/content/courses/git.yaml', import.meta.url), 'utf8'));
    expect(git).toMatchObject({
      subject: 'technology',
      topicTags: ['Version Control'],
      recommendedCourses: [],
      released: true,
      cheatsheets: ['git-everyday-commands', 'branching-and-merging', 'undoing-things'],
    });
    expect((git as { lessons: string[] }).lessons).toHaveLength(10);
    expect(git).not.toHaveProperty('upcoming');
    expect(git).not.toHaveProperty('earlyRelease');
  });

  it('the Kafka Course is complete and released, with all 11 Lessons and 3 Cheatsheets (#127–#142)', async () => {
    const kafka = parseYamlFile(
      await readFile(new URL('../../src/content/courses/kafka.yaml', import.meta.url), 'utf8'),
    );
    expect(kafka).toMatchObject({
      subject: 'technology',
      topicTags: ['Streaming'],
      // Event-Driven Architecture joined when it was released (#177).
      recommendedCourses: ['docker', 'event-driven-architecture'],
      released: true,
      lessons: [
        'event-streaming-explained',
        'topics-partitions-and-offsets',
        'brokers-and-clusters',
        'producers',
        'consumers-and-consumer-groups',
        'replication-and-fault-tolerance',
        'delivery-guarantees',
        'schemas-and-serialisation',
        'kafka-connect',
        'stream-processing',
        'managed-kafka-in-the-cloud',
      ],
      cheatsheets: ['kafka-cli-essentials', 'producer-and-consumer-settings', 'kafka-concepts-at-a-glance'],
    });
    expect(kafka).not.toHaveProperty('upcoming');
    expect(kafka).not.toHaveProperty('earlyRelease');
  });

  it('the Event-Driven Architecture Course is complete and released under Development Fundamentals (#177–#192)', async () => {
    const eda = parseYamlFile(
      await readFile(new URL('../../src/content/courses/event-driven-architecture.yaml', import.meta.url), 'utf8'),
    );
    expect(eda).toMatchObject({
      subject: 'development-fundamentals',
      title: 'Event-Driven Architecture',
      topicTags: ['Architecture'],
      // Domain-Driven Design comes first on the Suggested Path: SOLID → DDD → EDA (#254).
      recommendedCourses: ['ddd'],
      released: true,
      lessons: [
        'event-driven-architecture-explained',
        'events-commands-and-messages',
        'publish-subscribe-vs-queues',
        'event-notification-vs-event-carried-state-transfer',
        'choreography-vs-orchestration',
        'event-sourcing',
        'cqrs',
        'idempotency-ordering-and-delivery',
        'event-schemas-and-versioning',
        'observing-and-debugging-event-driven-systems',
        'eda-on-a-real-broker',
      ],
      cheatsheets: ['eda-patterns-at-a-glance', 'choreography-vs-orchestration', 'reliability-checklist'],
    });
    expect(eda).not.toHaveProperty('upcoming');
    expect(eda).not.toHaveProperty('earlyRelease');
  });

  it('the API Design Course is complete and released, with all 10 Lessons and 2 Cheatsheets (#290, #301–#323)', async () => {
    const api = parseYamlFile(
      await readFile(new URL('../../src/content/courses/api-design.yaml', import.meta.url), 'utf8'),
    );
    expect(api).toMatchObject({
      subject: 'development-fundamentals',
      title: 'API Design',
      topicTags: ['APIs', 'Software Design'],
      recommendedCourses: [],
      released: true,
      lessons: [
        'what-makes-a-good-api',
        'resources-and-urls',
        'http-methods-and-status-codes',
        'request-and-response-shapes',
        'errors-that-help',
        'pagination-filtering-and-sorting',
        'idempotency-and-safe-retries',
        'versioning-and-breaking-changes',
        'contracts-with-openapi',
        'choosing-an-api-style',
      ],
      cheatsheets: ['http-status-codes-at-a-glance', 'api-design-checklist'],
    });
    expect(api).not.toHaveProperty('upcoming');
    expect(api).not.toHaveProperty('earlyRelease');
  });

  it('the Secure Coding Course recommends API Design and is complete and released, with all 10 Lessons and 2 Cheatsheets (#291, #330–#347)', async () => {
    const secure = parseYamlFile(
      await readFile(new URL('../../src/content/courses/secure-coding.yaml', import.meta.url), 'utf8'),
    );
    expect(secure).toMatchObject({
      subject: 'development-fundamentals',
      title: 'Secure Coding',
      topicTags: ['Security', 'APIs'],
      recommendedCourses: ['api-design'],
      released: true,
      lessons: [
        'thinking-like-an-attacker',
        'never-trust-input',
        'injection',
        'passwords-and-authentication',
        'access-control',
        'secrets-and-configuration',
        'cross-site-scripting-and-output-encoding',
        'rate-limits-and-abuse',
        'dependencies-and-supply-chain',
        'secure-by-default',
      ],
      cheatsheets: ['owasp-top-10-at-a-glance', 'secure-code-review-checklist'],
    });
    expect(secure).not.toHaveProperty('upcoming');
  });

  it('the Data Structures & Algorithms Course has the new Algorithms Topic Tag and is released with its 10 Lessons and 2 Cheatsheets (#292, #384–#406)', async () => {
    const dsa = parseYamlFile(
      await readFile(new URL('../../src/content/courses/data-structures-and-algorithms.yaml', import.meta.url), 'utf8'),
    ) as {
      overview: string;
      lessons: string[];
      cheatsheets: string[];
      upcoming?: { lessons?: string[]; cheatsheets?: string[] };
      released: boolean;
    };
    expect(dsa).toMatchObject({
      subject: 'development-fundamentals',
      title: 'Data Structures & Algorithms',
      topicTags: ['Algorithms'],
      recommendedCourses: [],
    });
    expect(dsa.overview).toContain('(https://github.com/adrianeyre/learn/tree/main/src/practice/dsa-practice)');
    // Lessons and Cheatsheets move from `upcoming` to the lists as they are written, keeping PRD §10.27's order.
    const lessons = [
      'why-data-structures-matter',
      'big-o-in-plain-english',
      'lists-and-arrays',
      'dictionaries-sets-and-hashing',
      'stacks-and-queues',
      'recursion',
      'searching-and-sorting',
      'trees',
      'graphs',
      'choosing-the-right-structure',
    ];
    expect(dsa.lessons).toEqual(lessons.filter((lesson) => dsa.lessons.includes(lesson)));
    expect(dsa.lessons.length + (dsa.upcoming?.lessons?.length ?? 0)).toBe(lessons.length);
    expect(dsa.cheatsheets.length + (dsa.upcoming?.cheatsheets?.length ?? 0)).toBe(2);
    const complete = !dsa.upcoming?.lessons?.length && !dsa.upcoming?.cheatsheets?.length;
    if (!complete) expect(dsa.released).toBe(false);
  });

  it('the Observability Course has the new Observability Topic Tag, recommends Debugging & Troubleshooting and is complete and released, with all 10 Lessons and 2 Cheatsheets (#300, #607–#628)', async () => {
    const observability = parseYamlFile(
      await readFile(new URL('../../src/content/courses/observability.yaml', import.meta.url), 'utf8'),
    ) as { overview: string };
    // PRD §10.33, in its order.
    expect(observability).toMatchObject({
      subject: 'development-fundamentals',
      title: 'Observability',
      topicTags: ['Observability'],
      recommendedCourses: ['debugging-and-troubleshooting'],
      released: true,
      lessons: [
        'why-observability',
        'logs-that-help',
        'log-context-and-correlation-ids',
        'metrics',
        'what-to-measure',
        'traces-and-spans',
        'following-a-request-across-services',
        'opentelemetry',
        'alerts-that-matter',
        'debugging-production-with-telemetry',
      ],
      cheatsheets: ['logs-metrics-and-traces-at-a-glance', 'slo-and-alerting-checklist'],
    });
    expect(observability).not.toHaveProperty('upcoming');
    expect(observability.overview).toContain(
      '(https://github.com/adrianeyre/learn/tree/main/src/practice/observability-practice)',
    );
  });

  it('the RAG Course has the new AI Topic Tag, is order 19 in Development Fundamentals, recommends Building with LLMs and is complete and released, with all 10 Lessons and 2 Cheatsheets (#961–#975)', async () => {
    const rag = parseYamlFile(
      await readFile(new URL('../../src/content/courses/retrieval-augmented-generation.yaml', import.meta.url), 'utf8'),
    ) as { overview: string };
    // PRD §10.53, in its order.
    expect(rag).toMatchObject({
      subject: 'development-fundamentals',
      title: 'Retrieval-Augmented Generation (RAG)',
      order: 19,
      topicTags: ['AI'],
      recommendedCourses: ['building-with-llms'],
      released: true,
      lessons: [
        'why-retrieval',
        'chunking-documents',
        'embeddings-and-vector-search',
        'building-the-retrieval-pipeline',
        'prompting-with-retrieved-context',
        'citing-sources',
        'hybrid-search-and-re-ranking',
        'measuring-retrieval-quality',
        'evaluating-answers',
        'keeping-the-index-fresh',
      ],
      cheatsheets: ['rag-pipeline-at-a-glance', 'rag-debugging-checklist'],
    });
    expect(rag).not.toHaveProperty('upcoming');
    expect(rag.overview).toContain('(https://github.com/adrianeyre/learn/tree/main/src/practice/rag-practice)');
    expect(rag.overview).toContain('bash learn/src/practice/rag-practice/setup.sh');
  });

  it('AI Agents & Tool Use is complete and released, recommends Building with LLMs, with all 10 Lessons, 2 Cheatsheets and Scenes in Lessons 2 and 4 only (#976–#990)', async () => {
    const read = async (slug: string) =>
      parseYamlFile(await readFile(new URL(`../../src/content/courses/${slug}.yaml`, import.meta.url), 'utf8')) as {
        overview: string;
        order: number;
        recommendedCourses?: string[];
      };
    const agents = await read('ai-agents-and-tool-use');
    // PRD §10.54, in its order.
    expect(agents).toMatchObject({
      subject: 'development-fundamentals',
      title: 'AI Agents & Tool Use',
      order: 20,
      topicTags: ['AI', 'Architecture', 'Security'],
      recommendedCourses: ['building-with-llms'],
      released: true,
      lessons: [
        'what-makes-an-agent',
        'the-agent-loop',
        'designing-good-tools',
        'the-model-context-protocol-mcp',
        'planning-and-breaking-down-tasks',
        'memory-and-state',
        'guardrails-and-human-approval',
        'prompt-injection-and-permissions',
        'tracing-and-debugging-agents',
        'when-not-to-use-an-agent',
      ],
      cheatsheets: ['agent-design-checklist', 'agent-security-checklist'],
    });
    expect(agents).not.toHaveProperty('upcoming');
    expect(agents.overview).toContain('Practice Model');
    expect(agents.overview).toContain('bash learn/src/practice/agents-practice/setup.sh');
    expect(agents.overview).toContain('(https://github.com/adrianeyre/learn/tree/main/src/practice/agents-practice)');

    // Its Suggested Path, How LLMs Work → Building with LLMs → AI Agents & Tool Use (PRD §10), at orders 17, 18, 20.
    const llms = await read('how-llms-work');
    const building = await read('building-with-llms');
    expect([llms.order, building.order]).toEqual([17, 18]);
    expect(llms.recommendedCourses ?? []).toEqual([]);
    expect(building.recommendedCourses).toEqual(['how-llms-work']);

    const { readdir } = await import('node:fs/promises');
    const scenes = (await readdir(new URL('../../src/scenes/ai-agents-and-tool-use/', import.meta.url)))
      .filter((f) => f.endsWith('.meta.ts'))
      .map((f) => f.replace('.meta.ts', ''))
      .sort();
    expect(scenes).toEqual(['the-agent-loop', 'the-model-context-protocol-mcp']);
  });

  it('LangGraph is complete and released under Technology, recommends AI Agents & Tool Use, with all 16 Lessons, 3 Cheatsheets and Scenes in Lessons 2, 5 and 11 only (#22–#42)', async () => {
    const langgraph = parseYamlFile(
      await readFile(new URL('../../src/content/courses/langgraph.yaml', import.meta.url), 'utf8'),
    ) as { overview: string };
    // PRD §10.55, in its order.
    expect(langgraph).toMatchObject({
      subject: 'technology',
      title: 'LangGraph',
      order: 18,
      topicTags: ['AI', 'Architecture'],
      recommendedCourses: ['ai-agents-and-tool-use'],
      released: true,
      lessons: [
        'what-is-langgraph',
        'state-and-reducers',
        'branching-and-loops',
        'models-messages-and-tools',
        'checkpoints-and-threads',
        'human-approval',
        'time-travel',
        'long-term-memory',
        'streaming',
        'running-work-in-parallel',
        'subgraphs-and-multi-agent-teams',
        'retries-timeouts-and-recovery',
        'the-functional-api',
        'testing-graphs',
        'the-cli-and-local-server',
        'getting-ready-for-production',
      ],
      cheatsheets: ['langgraph-essentials', 'persistence-and-human-approval', 'cli-and-local-server'],
    });
    expect(langgraph).not.toHaveProperty('upcoming');
    expect(langgraph.overview).toContain('No Lesson needs an AI provider, an account or an API key.');
    expect(langgraph.overview).toContain('bash learn/src/practice/langgraph-practice/setup.sh');
    expect(langgraph.overview).toContain(
      '(https://github.com/adrianeyre/learn/tree/main/src/practice/langgraph-practice)',
    );

    const { readdir } = await import('node:fs/promises');
    const scenes = (await readdir(new URL('../../src/scenes/langgraph/', import.meta.url)))
      .filter((f) => f.endsWith('.meta.ts'))
      .map((f) => f.replace('.meta.ts', ''))
      .sort();
    expect(scenes).toEqual(['checkpoints-and-threads', 'state-and-reducers', 'subgraphs-and-multi-agent-teams']);
  });

  // Courses 27–30 (PRD §10.28–§10.31): Lessons and Cheatsheets move from `upcoming` to the lists as they are
  // written, keeping the PRD's order; each stays hidden until nothing is upcoming.
  it.each([
    {
      id: 'databases-and-data-modelling',
      title: 'Databases & Data Modelling',
      subject: 'development-fundamentals',
      topicTags: ['Databases'],
      recommendedCourses: [],
      practice: 'src/practice/db-practice',
      lessons: [
        'why-databases',
        'tables-rows-and-keys',
        'modelling-the-cafe',
        'querying-with-sql',
        'normalisation',
        'indexes',
        'transactions-and-acid',
        'isolation-and-lost-updates',
        'migrations',
        'sql-or-nosql',
      ],
      cheatsheets: 2,
    },
    {
      id: 'debugging-and-troubleshooting',
      title: 'Debugging & Troubleshooting',
      subject: 'development-fundamentals',
      topicTags: ['Debugging', 'Testing'],
      recommendedCourses: [],
      practice: 'src/practice/debug-practice',
      lessons: [
        'a-debugging-mindset',
        'reading-error-messages-and-stack-traces',
        'reproducing-the-bug',
        'print-debugging-and-logging',
        'stepping-through-with-pdb',
        'narrowing-it-down',
        'finding-the-commit-with-git-bisect',
        'bugs-that-hide',
        'debugging-code-you-didnt-write',
        'after-the-fix',
      ],
      cheatsheets: 2,
    },
    {
      id: 'clean-code',
      title: 'Clean Code',
      subject: 'development-fundamentals',
      topicTags: ['Code Quality', 'Software Design'],
      recommendedCourses: [],
      practice: 'src/practice/clean-practice',
      lessons: [
        'why-readability-matters',
        'names-that-explain',
        'small-focused-functions',
        'comments-docstrings-and-self-explaining-code',
        'formatting-and-linters',
        'type-hints-for-readers',
        'handling-errors-cleanly',
        'spotting-code-smells',
        'keep-it-simple',
        'code-thats-easy-to-review',
      ],
      cheatsheets: 2,
    },
    {
      id: 'sql-and-postgresql',
      title: 'SQL & PostgreSQL',
      subject: 'technology',
      topicTags: ['Databases'],
      recommendedCourses: ['docker'],
      practice: 'src/practice/sql-practice',
      lessons: [
        'why-databases',
        'tables-rows-types',
        'querying-with-select',
        'filtering-sorting-limiting',
        'joins',
        'grouping-aggregates',
        'changing-data',
        'users-roles-permissions',
        'backup-restore',
        'explain-indexes-in-postgresql',
        'jsonb-full-text-search',
      ],
      cheatsheets: 3,
    },
    {
      id: 'oop',
      title: 'Object-Oriented Programming',
      subject: 'development-fundamentals',
      topicTags: ['Software Design'],
      recommendedCourses: ['clean-code'],
      practice: 'src/practice/oop-practice',
      lessons: [
        'what-is-object-oriented-programming',
        'classes-and-objects',
        'methods-and-behaviour',
        'encapsulation',
        'inheritance',
        'polymorphism-and-duck-typing',
        'abstraction-with-abcs-and-protocols',
        'composition-over-inheritance',
        'special-methods-and-dataclasses',
        'when-oop-helps-and-when-it-doesnt',
      ],
      cheatsheets: 2,
    },
    {
      id: 'building-with-llms',
      title: 'Building with LLMs',
      subject: 'development-fundamentals',
      topicTags: ['AI', 'APIs'],
      recommendedCourses: ['how-llms-work'],
      practice: 'src/practice/llmapp-practice',
      lessons: [
        'your-first-model-call',
        'anatomy-of-a-prompt',
        'system-prompts-and-examples',
        'structured-output',
        'validating-what-comes-back',
        'tool-calling',
        'streaming-responses',
        'errors-retries-and-rate-limits',
        'tokens-cost-and-caching',
        'your-first-evals',
      ],
      cheatsheets: 2,
    },
  ])('$title has its PRD metadata, links its Practice Repository and lists its Lessons in PRD order', async (want) => {
    const course = parseYamlFile(
      await readFile(new URL(`../../src/content/courses/${want.id}.yaml`, import.meta.url), 'utf8'),
    ) as {
      overview: string;
      lessons: string[];
      cheatsheets: string[];
      upcoming?: { lessons?: string[]; cheatsheets?: string[] };
      released: boolean;
    };
    expect(course).toMatchObject({
      subject: want.subject,
      title: want.title,
      topicTags: want.topicTags,
      recommendedCourses: want.recommendedCourses,
    });
    expect(course.overview).toContain(`(https://github.com/adrianeyre/learn/tree/main/${want.practice})`);
    expect(course.overview).toContain(`bash learn/${want.practice}/setup.sh`);
    expect(course.lessons).toEqual(want.lessons.filter((lesson) => course.lessons.includes(lesson)));
    expect(course.lessons.length + (course.upcoming?.lessons?.length ?? 0)).toBe(want.lessons.length);
    expect(course.cheatsheets.length + (course.upcoming?.cheatsheets?.length ?? 0)).toBe(want.cheatsheets);
    const complete = !course.upcoming?.lessons?.length && !course.upcoming?.cheatsheets?.length;
    if (!complete) expect(course.released).toBe(false);
  });

  // Courses 33–38 (PRD §10.34–§10.39, #477–#569): Lessons and Cheatsheets move from `upcoming` to the lists as they
  // are written, keeping the PRD's order; each stays hidden until nothing is upcoming.
  it.each([
    {
      id: 'functional-programming-concepts',
      title: 'Functional Programming Concepts',
      subject: 'development-fundamentals',
      topicTags: ['Software Design'],
      recommendedCourses: ['clean-code'],
      practice: 'src/practice/fp-practice',
      lessons: [
        'what-is-functional-programming',
        'pure-functions',
        'immutability',
        'functions-as-values',
        'higher-order-functions',
        'comprehensions-and-generators',
        'closures-and-partial-application',
        'composition-and-pipelines',
        'lazy-evaluation-with-itertools',
        'functional-core-imperative-shell',
      ],
      cheatsheets: 2,
    },
    {
      id: 'redis-and-caching',
      title: 'Redis & Caching',
      subject: 'technology',
      topicTags: ['Databases'],
      recommendedCourses: ['docker'],
      practice: 'src/practice/redis-practice',
      lessons: [
        'why-cache',
        'redis-basics',
        'data-types',
        'expiry-eviction',
        'caching-patterns',
        'cache-invalidation',
        'pub-sub-streams',
        'rate-limiting-counters',
        'persistence-durability',
        'redis-in-production',
      ],
      cheatsheets: 2,
    },
    {
      id: 'ci-cd-with-github-actions',
      title: 'CI/CD with GitHub Actions',
      subject: 'technology',
      topicTags: ['DevOps'],
      recommendedCourses: ['git', 'docker'],
      sampleApp: 'cicd-with-github-actions',
      lessons: [
        'what-is-ci-cd',
        'workflows-jobs-steps',
        'triggers-events',
        'running-tests-on-every-push',
        'matrix-builds-caching',
        'secrets-variables',
        'building-pushing-a-docker-image',
        'artifacts-reusable-workflows',
        'environments-approvals-deployments',
        'securing-your-pipelines',
      ],
      cheatsheets: 3,
    },
    {
      id: 'concurrency-and-async',
      title: 'Concurrency & Async',
      subject: 'development-fundamentals',
      topicTags: ['Concurrency'],
      recommendedCourses: [],
      practice: 'src/practice/concurrency-practice',
      lessons: [
        'why-concurrency',
        'threads',
        'race-conditions',
        'locks-and-deadlocks',
        'producers-consumers-and-queues',
        'processes-and-the-gil',
        'executors-with-concurrent-futures',
        'async-and-await',
        'async-in-practice',
        'choosing-a-concurrency-model',
      ],
      cheatsheets: 2,
    },
    {
      id: 'monitoring-with-prometheus-and-grafana',
      title: 'Monitoring with Prometheus & Grafana',
      subject: 'technology',
      topicTags: ['DevOps', 'Observability'],
      recommendedCourses: ['observability', 'kubernetes-fundamentals'],
      sampleApp: 'monitoring-with-prometheus--grafana',
      lessons: [
        'from-principles-to-a-stack',
        'collecting-logs-with-loki',
        'metrics-prometheus',
        'promql-basics',
        'dashboards-with-grafana',
        'alerting-with-alertmanager',
        'traces-with-tempo',
        'the-opentelemetry-collector',
        'the-stack-on-kubernetes',
        'slos-burn-rate-alerts-in-practice',
      ],
      cheatsheets: 3,
    },
    {
      id: 'helm-and-gitops',
      title: 'Helm & GitOps',
      subject: 'technology',
      topicTags: ['Containers', 'DevOps'],
      recommendedCourses: ['kubernetes-fundamentals', 'git'],
      sampleApp: 'helm--gitops',
      lessons: [
        'why-package-kubernetes-apps',
        'charts-releases-repositories',
        'installing-upgrading-releases',
        'writing-your-first-chart',
        'templates-values',
        'dependencies-hooks',
        'what-is-gitops',
        'argo-cd-basics',
        'promoting-between-environments',
        'rollbacks-drift',
      ],
      cheatsheets: 3,
    },
  ] as {
    id: string;
    title: string;
    subject: string;
    topicTags: string[];
    recommendedCourses: string[];
    practice?: string;
    sampleApp?: string;
    lessons: string[];
    cheatsheets: number;
  }[])(
    '$title has its PRD metadata, links its hands-on instructions and lists its Lessons in PRD order',
    async (want) => {
      const course = parseYamlFile(
        await readFile(new URL(`../../src/content/courses/${want.id}.yaml`, import.meta.url), 'utf8'),
      ) as {
        overview: string;
        lessons: string[];
        cheatsheets: string[];
        upcoming?: { lessons?: string[]; cheatsheets?: string[] };
        released: boolean;
      };
      expect(course).toMatchObject({
        subject: want.subject,
        title: want.title,
        topicTags: want.topicTags,
        recommendedCourses: want.recommendedCourses,
      });
      if (want.practice) {
        expect(course.overview).toContain(`(https://github.com/adrianeyre/learn/tree/main/${want.practice})`);
        expect(course.overview).toContain(`bash learn/${want.practice}/setup.sh`);
      } else {
        expect(course.overview).toContain(
          `(https://github.com/adrianeyre/learn/tree/main/sample-app#${want.sampleApp})`,
        );
      }
      expect(course.lessons).toEqual(want.lessons.filter((lesson) => course.lessons.includes(lesson)));
      expect(course.lessons.length + (course.upcoming?.lessons?.length ?? 0)).toBe(want.lessons.length);
      expect(course.cheatsheets.length + (course.upcoming?.cheatsheets?.length ?? 0)).toBe(want.cheatsheets);
      const complete = !course.upcoming?.lessons?.length && !course.upcoming?.cheatsheets?.length;
      if (!complete) expect(course.released).toBe(false);
    },
  );
  it('SOLID Principles recommends Object-Oriented Programming, which recommends Clean Code (#747, #749)', async () => {
    const read = async (id: string) =>
      parseYamlFile(await readFile(new URL(`../../src/content/courses/${id}.yaml`, import.meta.url), 'utf8'));
    expect(await read('solid')).toMatchObject({ recommendedCourses: ['oop'] });
    expect(await read('oop')).toMatchObject({ recommendedCourses: ['clean-code'], released: true });
  });

  it('the Domain-Driven Design Course is complete and released, with all 10 Lessons and 2 Cheatsheets (#254–#267)', async () => {
    const ddd = parseYamlFile(await readFile(new URL('../../src/content/courses/ddd.yaml', import.meta.url), 'utf8'));
    expect(ddd).toMatchObject({
      subject: 'development-fundamentals',
      title: 'Domain-Driven Design',
      topicTags: ['Software Design', 'Architecture'],
      recommendedCourses: ['solid'],
      released: true,
      lessons: [
        'what-ddd-is-for',
        'ubiquitous-language',
        'bounded-contexts-and-context-maps',
        'entities-and-value-objects',
        'aggregates-and-invariants',
        'repositories-and-domain-services',
        'domain-events',
        'hexagonal-architecture-ports-and-adapters',
        'anti-corruption-layers',
        'when-ddd-is-overkill',
      ],
      cheatsheets: ['ddd-building-blocks', 'context-map-patterns'],
    });
    expect(ddd).not.toHaveProperty('upcoming');
    expect(ddd).not.toHaveProperty('earlyRelease');
  });

  it('the Test-Driven Development Course is complete and released, with all 10 Lessons and 2 Cheatsheets (#223–#237)', async () => {
    const tdd = parseYamlFile(await readFile(new URL('../../src/content/courses/tdd.yaml', import.meta.url), 'utf8'));
    expect(tdd).toMatchObject({
      subject: 'development-fundamentals',
      topicTags: ['Testing'],
      recommendedCourses: [],
      released: true,
      lessons: [
        'why-test-first',
        'red-green-refactor',
        'your-first-failing-test',
        'small-steps-and-triangulation',
        'naming-tests-and-arrange-act-assert',
        'test-doubles-stubs-mocks-and-fakes',
        'testing-at-the-edges-time-randomness-and-files',
        'test-driving-a-bug-fix',
        'outside-in-tdd',
        'when-tdd-is-hard-and-what-to-do',
      ],
      cheatsheets: ['the-tdd-cycle-at-a-glance', 'test-doubles-compared'],
    });
    expect(tdd).not.toHaveProperty('upcoming');
    expect(tdd).not.toHaveProperty('earlyRelease');
  });

  it('Becoming a Manager is complete and released in Leadership & Management, with all 10 Lessons and 3 Cheatsheets (#207–#220)', async () => {
    const read = async (path: string) =>
      parseYamlFile(await readFile(new URL(`../../src/content/${path}`, import.meta.url), 'utf8'));
    const course = await read('courses/becoming-a-manager.yaml');
    const lessons = [
      'from-doer-to-manager',
      'your-first-90-days',
      'great-one-to-ones',
      'giving-feedback',
      'asking-for-and-receiving-feedback',
      'delegating-well',
      'setting-clear-goals-and-expectations',
      'prioritising-and-saying-no',
      'coaching-conversations',
      'handling-conflict-in-the-team',
    ];
    expect(course).toMatchObject({
      subject: 'leadership-and-management',
      topicTags: ['People Management', 'Communication'],
      recommendedCourses: [],
      released: true,
      lessons,
      cheatsheets: ['one-to-one-and-feedback-toolkit', 'delegation-and-prioritisation', 'first-90-days-checklist'],
    });
    expect(course).not.toHaveProperty('upcoming');
    expect(course).not.toHaveProperty('earlyRelease');
    expect(await read('subjects/leadership-and-management.yaml')).toMatchObject({
      order: 3,
      terminalLabs: 'optional',
      scenarios: 'required',
    });

    const content = await loadRealContent();
    for (const lesson of lessons) {
      // No Terminal Labs; a Scenario takes their place, alongside at least one other Challenge.
      expect(
        content.labs.some((l) => l.course === 'becoming-a-manager' && l.id === lesson),
        lesson,
      ).toBe(false);
      const file = content.challenges.find((c) => c.course === 'becoming-a-manager' && c.id === lesson);
      const types = (file?.data as { challenges: { type: string }[] }).challenges.map((c) => c.type);
      expect(
        types.filter((t) => t === 'scenario'),
        lesson,
      ).toHaveLength(1);
      expect(types.length, lesson).toBeGreaterThanOrEqual(2);
      const pool = content.questionPools.find((p) => p.course === 'becoming-a-manager' && p.id === lesson);
      expect((pool?.data as { questions: unknown[] }).questions.length, lesson).toBeGreaterThanOrEqual(8);
      // Last Verified is a date only: no commands or code.
      const mdx = content.lessons.find((l) => l.course === 'becoming-a-manager' && l.id === lesson)!;
      expect((mdx.data as { lastVerified: Record<string, unknown> }).lastVerified, lesson).not.toHaveProperty('tools');
      expect((mdx.data as { recommendedLessons?: unknown[] }).recommendedLessons?.length, lesson).toBeGreaterThan(0);
      // Reflection prompts go in a Reading & Writing Preference Block.
      expect(JSON.stringify(mdx.tree), lesson).toContain('reading-writing');
      // The HR Callout is only in Handling Conflict in the Team.
      expect((mdx.data as { hrCallout?: boolean }).hrCallout ?? false, lesson).toBe(
        lesson === 'handling-conflict-in-the-team',
      );
    }
    // Scenes only in Lessons 1, 6 and 8 (PRD §10.9).
    const { readdir } = await import('node:fs/promises');
    const scenes = (await readdir(new URL('../../src/scenes/becoming-a-manager/', import.meta.url)))
      .filter((f) => f.endsWith('.meta.ts'))
      .map((f) => f.replace('.meta.ts', ''))
      .sort();
    expect(scenes).toEqual(['delegating-well', 'from-doer-to-manager', 'prioritising-and-saying-no']);
  });

  it('the Design Patterns Course is complete and released, with all 10 Lessons and 2 Cheatsheets (#238–#252)', async () => {
    const patterns = parseYamlFile(
      await readFile(new URL('../../src/content/courses/design-patterns.yaml', import.meta.url), 'utf8'),
    );
    expect(patterns).toMatchObject({
      subject: 'development-fundamentals',
      title: 'Design Patterns',
      topicTags: ['Software Design'],
      recommendedCourses: ['solid'],
      released: true,
      lessons: [
        'what-patterns-are-and-aren-t',
        'strategy',
        'observer',
        'decorator',
        'adapter',
        'factory',
        'command',
        'state',
        'patterns-the-pythonic-way',
        'choosing-a-pattern-and-avoiding-pattern-overload',
      ],
      cheatsheets: ['patterns-at-a-glance', 'which-pattern-when'],
    });
    expect(patterns).not.toHaveProperty('upcoming');
    expect(patterns).not.toHaveProperty('earlyRelease');
  });

  it('Mentoring & Growing People is complete and released in Leadership & Management, after Becoming a Manager (#271–#286)', async () => {
    const read = async (path: string) =>
      parseYamlFile(await readFile(new URL(`../../src/content/${path}`, import.meta.url), 'utf8'));
    const id = 'mentoring-and-growing-people';
    const course = await read(`courses/${id}.yaml`);
    const lessons = [
      'mentor-coach-or-sponsor',
      'starting-a-mentoring-relationship',
      'listening-and-asking-great-questions',
      'career-conversations',
      'building-a-growth-plan',
      'one-to-ones-that-grow-people',
      'stretch-assignments',
      'sponsoring-and-fairness',
      'being-a-great-mentee',
      'growing-a-mentoring-culture',
    ];
    expect(course).toMatchObject({
      subject: 'leadership-and-management',
      topicTags: ['People Management', 'Career Development'],
      recommendedCourses: ['becoming-a-manager'],
      released: true,
      lessons,
      cheatsheets: ['mentor-coach-or-sponsor-at-a-glance', 'career-conversation-question-bank', 'growth-plan-template'],
    });
    expect(course).not.toHaveProperty('upcoming');
    expect(course).not.toHaveProperty('earlyRelease');

    const content = await loadRealContent();
    for (const lesson of lessons) {
      // No Terminal Labs; a Scenario takes their place, alongside at least one other Challenge.
      expect(
        content.labs.some((l) => l.course === id && l.id === lesson),
        lesson,
      ).toBe(false);
      const file = content.challenges.find((c) => c.course === id && c.id === lesson);
      const types = (file?.data as { challenges: { type: string }[] }).challenges.map((c) => c.type);
      expect(
        types.filter((t) => t === 'scenario'),
        lesson,
      ).toHaveLength(1);
      expect(types.filter((t) => ['place', 'connect', 'order'].includes(t)).length, lesson).toBeGreaterThanOrEqual(1);
      const pool = content.questionPools.find((p) => p.course === id && p.id === lesson);
      expect((pool?.data as { questions: unknown[] }).questions.length, lesson).toBeGreaterThanOrEqual(8);
      const mdx = content.lessons.find((l) => l.course === id && l.id === lesson)!;
      const data = mdx.data as {
        lastVerified: Record<string, unknown>;
        recommendedLessons?: string[];
        hrCallout?: boolean;
      };
      // Last Verified is a date only: no commands or code.
      expect(data.lastVerified, lesson).not.toHaveProperty('tools');
      // Every Lesson points back to Becoming a Manager, which this Course builds on.
      expect(
        data.recommendedLessons?.some((r) => r.startsWith('becoming-a-manager/')),
        lesson,
      ).toBe(true);
      // Reflection prompts go in a Reading & Writing Preference Block.
      expect(JSON.stringify(mdx.tree), lesson).toContain('reading-writing');
      // HR Callouts in Lessons 2 and 8 only (PRD §10.13).
      expect(data.hrCallout ?? false, lesson).toBe(
        lesson === 'starting-a-mentoring-relationship' || lesson === 'sponsoring-and-fairness',
      );
    }
    // Scenes only in Lessons 1, 3 and 5 (PRD §10.13).
    const { readdir } = await import('node:fs/promises');
    const scenes = (await readdir(new URL(`../../src/scenes/${id}/`, import.meta.url)))
      .filter((f) => f.endsWith('.meta.ts'))
      .map((f) => f.replace('.meta.ts', ''))
      .sort();
    expect(scenes).toEqual([
      'building-a-growth-plan',
      'listening-and-asking-great-questions',
      'mentor-coach-or-sponsor',
    ]);
  });

  it('the Docker Course is complete and released, with every PRD Lesson and Cheatsheet (#79–#85)', async () => {
    const docker = parseYamlFile(
      await readFile(new URL('../../src/content/courses/docker.yaml', import.meta.url), 'utf8'),
    );
    expect(docker).toMatchObject({
      subject: 'technology',
      topicTags: ['Containers', 'DevOps'],
      released: true,
      lessons: [
        'why-containers',
        'images-and-layers',
        'writing-a-dockerfile',
        'running-containers',
        'volumes-and-bind-mounts',
        'container-networking',
        'docker-compose',
        'registries-and-tags',
        'multi-stage-builds-and-image-size',
        'container-security-basics',
      ],
      cheatsheets: ['docker-cli-essentials', 'dockerfile-reference', 'docker-compose'],
    });
    expect(docker).not.toHaveProperty('upcoming');
    expect(docker).not.toHaveProperty('earlyRelease');
  });

  it('Kubernetes Fundamentals is complete and released, with every PRD Lesson and Cheatsheet (#86–#99)', async () => {
    const k8s = parseYamlFile(
      await readFile(new URL('../../src/content/courses/kubernetes-fundamentals.yaml', import.meta.url), 'utf8'),
    );
    expect(k8s).toMatchObject({
      subject: 'technology',
      title: 'Kubernetes Fundamentals',
      topicTags: ['Containers', 'DevOps'],
      recommendedCourses: ['docker'],
      released: true,
      lessons: [
        'containers-in-5-minutes',
        'what-is-kubernetes',
        'cluster-anatomy',
        'pods',
        'deployments-and-replicasets',
        'services-and-networking',
        'configmaps-and-secrets',
        'storage',
        'ingress',
        'scaling-and-self-healing',
      ],
      cheatsheets: ['kubectl-essentials', 'core-objects', 'troubleshooting'],
    });
    expect(k8s).not.toHaveProperty('upcoming');
    expect(k8s).not.toHaveProperty('earlyRelease');
  });

  it('Kubernetes in the Cloud is complete, with all 8 Lessons and 4 Cheatsheets, but hidden until its cloud commands are run end to end (#100–#112)', async () => {
    const cloud = parseYamlFile(
      await readFile(new URL('../../src/content/courses/kubernetes-cloud.yaml', import.meta.url), 'utf8'),
    );
    expect(cloud).toMatchObject({
      subject: 'technology',
      title: 'Kubernetes in the Cloud',
      topicTags: ['Containers', 'DevOps', 'Cloud'],
      recommendedCourses: ['kubernetes-fundamentals'],
      released: false,
      lessons: [
        'managed-kubernetes-explained',
        'container-registries',
        'deploying-to-gke',
        'deploying-to-eks',
        'deploying-to-aks',
        'cloud-load-balancers-and-ingress',
        'cloud-identity-and-access',
        'comparing-gke-eks-and-aks',
      ],
      cheatsheets: ['gke-vs-eks-vs-aks', 'gke', 'eks', 'aks'],
    });
    expect(cloud).not.toHaveProperty('upcoming');
  });

  it('the Terraform Course is complete and released, with all 11 Lessons and 3 Cheatsheets (#589–#606)', async () => {
    const terraform = parseYamlFile(
      await readFile(new URL('../../src/content/courses/terraform.yaml', import.meta.url), 'utf8'),
    );
    expect(terraform).toMatchObject({
      subject: 'technology',
      title: 'Terraform',
      topicTags: ['DevOps', 'Infrastructure as Code'],
      recommendedCourses: ['docker'],
      released: true,
      lessons: [
        'what-is-infrastructure-as-code',
        'providers-resources-state',
        'plan-apply',
        'variables-outputs-locals',
        'data-sources-dependencies',
        'modules',
        'remote-state-locking',
        'terraform-in-the-cloud',
        'workspaces-environments',
        'terraform-in-ci-cd',
        'drift-import-refactoring',
      ],
      cheatsheets: ['terraform-cli-essentials', 'hcl-reference', 'state-at-a-glance'],
    });
    expect(terraform).not.toHaveProperty('upcoming');
    expect(terraform).not.toHaveProperty('earlyRelease');
  });

  it('the AWS CDK in TypeScript Course is complete and released, with all 13 Lessons and 3 Cheatsheets (#771–#789)', async () => {
    const cdk = parseYamlFile(
      await readFile(new URL('../../src/content/courses/aws-cdk.yaml', import.meta.url), 'utf8'),
    );
    expect(cdk).toMatchObject({
      subject: 'technology',
      title: 'AWS CDK in TypeScript',
      topicTags: ['Infrastructure as Code', 'Cloud', 'DevOps'],
      recommendedCourses: ['terraform'],
      released: true,
      lessons: [
        'what-is-the-aws-cdk',
        'apps-stacks-constructs',
        'bootstrap-first-deploy',
        'props-outputs-cross-stack-references',
        'lambda-functions-api-gateway',
        'dynamodb-permissions',
        'testing-your-infrastructure',
        'writing-your-own-constructs',
        'aspects-cdk-nag',
        'environments-configuration',
        'the-cafe-in-the-cloud',
        'cdk-in-ci-cd',
        'refactoring-importing',
      ],
      cheatsheets: ['cdk-cli-essentials', 'typescript-for-cdk', 'testing-cdk-apps'],
    });
    expect(cdk).not.toHaveProperty('upcoming');
    expect(cdk).not.toHaveProperty('earlyRelease');
  });

  it('the Nginx & HTTPS Course is complete and released, with all 10 Lessons and 2 Cheatsheets (#815–#829)', async () => {
    const nginx = parseYamlFile(
      await readFile(new URL('../../src/content/courses/nginx-and-https.yaml', import.meta.url), 'utf8'),
    );
    expect(nginx).toMatchObject({
      subject: 'technology',
      title: 'Nginx & HTTPS',
      order: 7,
      topicTags: ['Networking', 'DevOps'],
      recommendedCourses: ['http-and-curl', 'docker'],
      released: true,
      lessons: [
        'what-nginx-does',
        'serving-static-files',
        'reverse-proxying-the-sample-app',
        'location-blocks-routing',
        'https-with-your-own-certificate',
        'real-certificates-lets-encrypt-acme',
        'load-balancing-health-checks',
        'caching-compression',
        'rate-limits-security-headers',
        'logs-troubleshooting',
      ],
      cheatsheets: ['nginx-config-at-a-glance', 'tls-openssl-commands'],
    });
    expect(nginx).not.toHaveProperty('upcoming');
    expect(nginx).not.toHaveProperty('earlyRelease');
  });

  it('the Bash Scripting Course is complete and released, with all 10 Lessons and 2 Cheatsheets (#800–#814)', async () => {
    const bash = parseYamlFile(
      await readFile(new URL('../../src/content/courses/bash-scripting.yaml', import.meta.url), 'utf8'),
    );
    expect(bash).toMatchObject({
      subject: 'technology',
      title: 'Bash Scripting',
      order: 2,
      topicTags: ['Command Line', 'Automation'],
      recommendedCourses: ['command-line'],
      released: true,
      lessons: [
        'from-commands-to-scripts',
        'variables-quoting',
        'conditions-case',
        'loops',
        'functions',
        'arguments-options',
        'exit-codes-failing-safely',
        'arrays-heredocs-reading-files',
        'linting-testing-scripts',
        'automating-cafe-jobs',
      ],
      cheatsheets: ['bash-syntax-at-a-glance', 'writing-safe-scripts'],
    });
    expect(bash).not.toHaveProperty('upcoming');
    expect(bash).not.toHaveProperty('earlyRelease');
  });

  it('the How LLMs Work Course is complete and released, with all 10 Lessons and 2 Cheatsheets (#931–#945)', async () => {
    const llms = parseYamlFile(
      await readFile(new URL('../../src/content/courses/how-llms-work.yaml', import.meta.url), 'utf8'),
    );
    expect(llms).toMatchObject({
      subject: 'development-fundamentals',
      title: 'How LLMs Work',
      order: 17,
      topicTags: ['AI'],
      recommendedCourses: [],
      released: true,
      lessons: [
        'what-is-a-large-language-model',
        'tokens-and-tokenisation',
        'predicting-the-next-token',
        'temperature-and-sampling',
        'context-windows',
        'embeddings-and-meaning',
        'how-models-are-trained',
        'why-models-hallucinate',
        'choosing-a-model-size-speed-and-cost',
        'prompting-retrieval-or-fine-tuning',
      ],
      cheatsheets: ['llm-terms-at-a-glance', 'choosing-a-model-checklist'],
    });
    expect(llms).not.toHaveProperty('upcoming');
    expect(llms).not.toHaveProperty('earlyRelease');
  });

  it('The Command Line Course is complete and released, with all 11 Lessons and 3 Cheatsheets (#298–#337)', async () => {
    const cli = parseYamlFile(
      await readFile(new URL('../../src/content/courses/command-line.yaml', import.meta.url), 'utf8'),
    );
    expect(cli).toMatchObject({
      subject: 'technology',
      title: 'The Command Line',
      topicTags: ['Command Line'],
      recommendedCourses: [],
      released: true,
      lessons: [
        'what-is-the-shell',
        'finding-your-way',
        'files-folders',
        'reading-files',
        'pipes-redirection',
        'searching',
        'text-tools',
        'permissions-ownership',
        'processes-jobs',
        'environment-variables-path',
        'your-first-shell-script',
      ],
      cheatsheets: ['shell-everyday-commands', 'pipes-and-text-tools', 'shell-scripting-basics'],
    });
    expect(cli).not.toHaveProperty('upcoming');
    expect(cli).not.toHaveProperty('earlyRelease');
  });

  it('Networking for Developers is complete and released, recommends The Command Line, with all 10 Lessons and 3 Cheatsheets in PRD order (#348–#373)', async () => {
    const net = parseYamlFile(
      await readFile(new URL('../../src/content/courses/networking-for-developers.yaml', import.meta.url), 'utf8'),
    );
    expect(net).toMatchObject({
      subject: 'technology',
      title: 'Networking for Developers',
      topicTags: ['Networking'],
      recommendedCourses: ['command-line'],
      released: true,
      lessons: [
        'how-networks-fit-together',
        'ip-addresses-subnets',
        'tcp-udp-ports',
        'dns',
        'http-over-the-wire',
        'tls-https',
        'proxies-reverse-proxies',
        'load-balancers',
        'firewalls-nat',
        'debugging-connections',
      ],
      cheatsheets: ['network-debugging-commands', 'ports-and-protocols', 'dns-records-at-a-glance'],
    });
    expect(net).not.toHaveProperty('upcoming');
  });

  it('HTTP & curl has Topic Tag APIs, no Recommended Courses and its Lessons in PRD order (#382, #383, #389–#413)', async () => {
    const http = parseYamlFile(
      await readFile(new URL('../../src/content/courses/http-and-curl.yaml', import.meta.url), 'utf8'),
    ) as {
      lessons: string[];
      cheatsheets: string[];
      upcoming?: { lessons?: string[]; cheatsheets?: string[] };
      released: boolean;
    };
    expect(http).toMatchObject({
      subject: 'technology',
      title: 'HTTP & curl',
      topicTags: ['APIs'],
      recommendedCourses: [],
    });
    // Lessons and Cheatsheets move from `upcoming` to the lists as they are written, keeping PRD §10.26's order.
    const lessons = [
      'how-the-web-talks',
      'anatomy-of-an-http-request',
      'methods-status-codes',
      'headers-content-types',
      'cookies-sessions',
      'caching-conditional-requests',
      'cors',
      'authentication-on-the-wire',
      'curl-in-depth',
      'calling-apis-from-the-shell',
    ];
    expect(http.lessons).toEqual(lessons.filter((lesson) => http.lessons.includes(lesson)));
    expect(http.lessons.length + (http.upcoming?.lessons?.length ?? 0)).toBe(lessons.length);
    expect(http.cheatsheets.length + (http.upcoming?.cheatsheets?.length ?? 0)).toBe(2);
    const complete = !http.upcoming?.lessons?.length && !http.upcoming?.cheatsheets?.length;
    if (!complete) expect(http.released).toBe(false);
  });

  it('Software Architecture Styles is complete and released, recommends Domain-Driven Design, with all 10 Lessons and 2 Cheatsheets in PRD order (#570, #572–#588)', async () => {
    const sas = parseYamlFile(
      await readFile(new URL('../../src/content/courses/software-architecture-styles.yaml', import.meta.url), 'utf8'),
    );
    expect(sas).toMatchObject({
      subject: 'development-fundamentals',
      title: 'Software Architecture Styles',
      topicTags: ['Architecture'],
      recommendedCourses: ['ddd'],
      released: true,
      lessons: [
        'what-is-software-architecture',
        'quality-attributes-and-trade-offs',
        'layered-architecture',
        'the-monolith',
        'the-modular-monolith',
        'microservices',
        'how-services-talk',
        'data-ownership-and-splitting-a-database',
        'evolving-an-architecture',
        'recording-decisions-adrs-and-c4-diagrams',
      ],
      cheatsheets: ['architecture-styles-at-a-glance', 'writing-an-adr'],
    });
    expect(sas).not.toHaveProperty('upcoming');
    expect(sas).not.toHaveProperty('earlyRelease');
  });

  // Lesson order and the hidden state are checked with Courses 33–38 above; the Cheatsheets came first (#571, #574, #577).
  it('Helm & GitOps lists its 3 Cheatsheets in PRD order (#571, #574, #577, #579)', async () => {
    const helm = parseYamlFile(
      await readFile(new URL('../../src/content/courses/helm-and-gitops.yaml', import.meta.url), 'utf8'),
    );
    expect(helm).toMatchObject({
      subject: 'technology',
      title: 'Helm & GitOps',
      cheatsheets: ['helm-cli-essentials', 'chart-template-reference', 'gitops-at-a-glance'],
    });
  });

  it('the template Lesson in docs/templates passes validation', async () => {
    const source = await readFile(new URL('../../docs/templates/lesson.mdx', import.meta.url), 'utf8');
    const { frontmatter, tree } = parseMdx(source);
    const labsTemplate = parseYamlFile(
      await readFile(new URL('../../docs/templates/labs.yaml', import.meta.url), 'utf8'),
    );
    const i = input({
      lessons: [{ file: 'docs/templates/lesson.mdx', id: 'one', course: 'docker', data: frontmatter, tree }],
      labs: [{ ...labs('one', 'docker'), data: labsTemplate }],
    });
    expect(validateContent(i).map(formatError)).toEqual([]);
  });

  it('the template Question Pool and Challenges in docs/templates pass validation', async () => {
    const read = async (name: string) =>
      parseYamlFile(await readFile(new URL(`../../docs/templates/${name}`, import.meta.url), 'utf8'));
    const i = input({
      questionPools: [{ ...pool('one', 'docker'), data: await read('questions.yaml') }],
      challenges: [{ ...challenges('one', 'docker'), data: await read('challenges.yaml') }],
    });
    expect(validateContent(i).map(formatError)).toEqual([]);
  });
});

// Leadership & Management Courses 13–20 (#353–#381, PRD §10.14–§10.21): each in the Mentoring & Growing People shape.
const moreLeadershipCourses = [
  {
    id: 'difficult-conversations',
    title: 'Difficult Conversations',
    topicTags: ['Communication'],
    recommendedCourses: ['becoming-a-manager'],
    lessons: [
      'why-conversations-get-difficult',
      'preparing-for-a-hard-conversation',
      'opening-well',
      'when-emotions-run-high',
      'handling-pushback-and-defensiveness',
      'delivering-bad-news',
      'talking-about-behaviour-that-keeps-happening',
      'when-someone-shares-something-personal',
      'saying-sorry-and-repairing-trust',
      'following-up-after-a-hard-conversation',
    ],
    cheatsheets: ['conversation-prep-planner', 'phrases-for-tough-moments', 'three-conversations-at-a-glance'],
    scenes: ['delivering-bad-news', 'preparing-for-a-hard-conversation', 'why-conversations-get-difficult'],
    hrCallouts: ['talking-about-behaviour-that-keeps-happening', 'when-someone-shares-something-personal'],
  },
  {
    id: 'managing-performance',
    title: 'Managing Performance',
    topicTags: ['People Management'],
    recommendedCourses: ['becoming-a-manager', 'difficult-conversations'],
    lessons: [
      'what-good-performance-looks-like',
      'spotting-a-dip-early',
      'cant-or-wont-finding-the-cause',
      'recognition-that-works',
      'the-informal-performance-conversation',
      'writing-a-fair-performance-review',
      'ratings-and-calibration',
      'supporting-your-strongest-performers',
      'formal-improvement-plans',
      'when-its-not-working-out',
    ],
    cheatsheets: ['performance-conversation-planner', 'review-writing-bias-checklist', 'cant-or-wont-guide'],
    scenes: ['cant-or-wont-finding-the-cause', 'ratings-and-calibration', 'what-good-performance-looks-like'],
    hrCallouts: ['formal-improvement-plans', 'when-its-not-working-out'],
  },
  {
    id: 'hiring-and-onboarding',
    title: 'Hiring & Onboarding',
    topicTags: ['People Management', 'Hiring'],
    recommendedCourses: ['becoming-a-manager'],
    lessons: [
      'do-you-need-to-hire',
      'writing-the-role',
      'shortlisting-fairly',
      'structured-interview-questions',
      'running-the-interview',
      'making-the-decision',
      'making-the-offer-and-saying-no-kindly',
      'before-day-one',
      'the-first-two-weeks',
      'checking-in-at-30-60-and-90-days',
    ],
    cheatsheets: ['interview-scorecard-template', 'structured-interview-question-bank', 'onboarding-checklist'],
    scenes: ['making-the-decision', 'structured-interview-questions', 'the-first-two-weeks'],
    hrCallouts: ['shortlisting-fairly', 'running-the-interview', 'making-the-offer-and-saying-no-kindly'],
  },
  {
    id: 'running-great-meetings',
    title: 'Running Great Meetings',
    topicTags: ['Communication', 'Teamwork'],
    recommendedCourses: [],
    lessons: [
      'do-we-need-this-meeting',
      'purpose-outcome-agenda',
      'facilitating-the-room',
      'getting-everyone-heard',
      'making-decisions-in-meetings',
      'team-meetings-and-stand-ups',
      'running-a-retrospective',
      'remote-and-hybrid-meetings',
      'workshops-and-brainstorms',
      'notes-actions-and-follow-up',
    ],
    cheatsheets: ['meeting-planner', 'facilitation-moves', 'retro-formats'],
    scenes: ['facilitating-the-room', 'making-decisions-in-meetings', 'running-a-retrospective'],
    hrCallouts: [],
  },
  {
    id: 'building-high-performing-teams',
    title: 'Building High-Performing Teams',
    topicTags: ['People Management', 'Teamwork'],
    recommendedCourses: ['becoming-a-manager'],
    lessons: [
      'what-makes-a-team-work',
      'psychological-safety',
      'how-teams-grow',
      'agreeing-team-norms',
      'building-trust',
      'healthy-debate-and-disagree-and-commit',
      'inclusion-and-belonging',
      'a-shared-team-purpose',
      'leading-a-remote-or-hybrid-team',
      'keeping-a-team-healthy',
    ],
    cheatsheets: ['team-charter-template', 'psychological-safety-check', 'team-health-check'],
    scenes: ['how-teams-grow', 'psychological-safety', 'what-makes-a-team-work'],
    hrCallouts: ['inclusion-and-belonging', 'leading-a-remote-or-hybrid-team'],
  },
  {
    id: 'leading-through-change',
    title: 'Leading Through Change',
    topicTags: ['People Management', 'Change'],
    recommendedCourses: ['becoming-a-manager', 'difficult-conversations'],
    lessons: [
      'why-change-is-hard',
      'making-sense-of-the-change-yourself',
      'explaining-the-why',
      'the-change-curve',
      'listening-to-resistance',
      'rumours-and-uncertainty',
      'leading-a-change-you-disagree-with',
      'restructures-and-redundancies',
      'making-change-stick',
      'proposing-a-change-yourself',
    ],
    cheatsheets: ['change-conversation-planner', 'transition-model-at-a-glance', 'change-communication-plan'],
    scenes: ['making-change-stick', 'the-change-curve', 'why-change-is-hard'],
    hrCallouts: ['restructures-and-redundancies'],
  },
  {
    id: 'influencing-and-stakeholder-management',
    title: 'Influencing & Stakeholder Management',
    topicTags: ['Communication'],
    recommendedCourses: ['becoming-a-manager'],
    lessons: [
      'influence-without-authority',
      'mapping-your-stakeholders',
      'managing-up',
      'building-relationships-before-you-need-them',
      'making-a-persuasive-case',
      'negotiating',
      'pushing-back-upwards',
      'working-across-teams',
      'presenting-to-senior-people',
      'handling-office-politics-ethically',
    ],
    cheatsheets: ['stakeholder-map-template', 'managing-up-checklist', 'negotiation-planner'],
    scenes: ['mapping-your-stakeholders', 'negotiating', 'presenting-to-senior-people'],
    hrCallouts: [],
  },
  {
    id: 'wellbeing-and-resilience',
    title: 'Wellbeing & Resilience',
    topicTags: ['People Management', 'Wellbeing'],
    recommendedCourses: ['becoming-a-manager'],
    lessons: [
      'why-wellbeing-is-part-of-the-job',
      'spotting-the-signs-of-stress',
      'starting-a-wellbeing-conversation',
      'workload-and-a-sustainable-pace',
      'burnout',
      'adjustments-and-flexible-working',
      'supporting-someone-through-a-hard-time',
      'building-team-resilience',
      'boundaries-and-your-own-wellbeing',
      'knowing-your-limits-and-where-to-point-people',
    ],
    cheatsheets: ['wellbeing-conversation-guide', 'burnout-warning-signs', 'where-to-get-support-template'],
    scenes: ['building-team-resilience', 'burnout', 'why-wellbeing-is-part-of-the-job'],
    hrCallouts: ['adjustments-and-flexible-working', 'supporting-someone-through-a-hard-time'],
  },
  // Communicating Clearly (#866–#880, PRD §10.47): Scenes in Lessons 1–3, no HR Callouts.
  {
    id: 'communicating-clearly',
    title: 'Communicating Clearly',
    topicTags: ['Communication'],
    recommendedCourses: ['becoming-a-manager'],
    lessons: [
      'why-messages-go-wrong',
      'point-first',
      'writing-plainly',
      'updates-people-read',
      'picking-the-channel',
      'telling-it-as-a-story',
      'talking-to-the-team',
      'checking-it-landed',
      'communicating-when-things-go-wrong',
      'making-clear-communication-a-team-habit',
    ],
    cheatsheets: ['point-first-template', 'status-update-template', 'channel-chooser'],
    scenes: ['point-first', 'why-messages-go-wrong', 'writing-plainly'],
    hrCallouts: [],
  },
  // Making Good Decisions (#830–#844, PRD §10.45).
  {
    id: 'making-good-decisions',
    title: 'Making Good Decisions',
    topicTags: ['People Management', 'Decision Making'],
    recommendedCourses: ['becoming-a-manager'],
    lessons: [
      'why-decisions-get-stuck',
      'one-way-and-two-way-doors',
      'who-decides',
      'framing-the-real-question',
      'getting-input-without-stalling',
      'deciding-with-incomplete-information',
      'spotting-bias',
      'making-the-call-and-explaining-it',
      'when-a-decision-goes-wrong',
      'helping-the-team-decide-well',
    ],
    cheatsheets: ['decision-canvas', 'who-decides-daci-template', 'bias-checklist'],
    scenes: ['one-way-and-two-way-doors', 'who-decides', 'why-decisions-get-stuck'],
    hrCallouts: [],
  },
  // Planning & Delivering Work (#845, PRD §10.46): the same shape, with Scenes in Lessons 2, 4 and 6 and no HR Callouts.
  {
    id: 'planning-and-delivering-work',
    title: 'Planning & Delivering Work',
    topicTags: ['Teamwork', 'Delivery'],
    recommendedCourses: ['becoming-a-manager'],
    lessons: [
      'what-makes-work-a-project',
      'agreeing-why-and-what-done-means',
      'breaking-work-down',
      'estimating-honestly',
      'risks-and-dependencies',
      'a-plan-people-can-see',
      'tracking-progress-without-micromanaging',
      'when-things-slip',
      'landing-it',
      'looking-back-the-project-review',
    ],
    cheatsheets: ['one-page-project-plan', 'risk-log-template', 'project-review-template'],
    scenes: ['a-plan-people-can-see', 'agreeing-why-and-what-done-means', 'estimating-honestly'],
    hrCallouts: [],
  },
  // Money & Metrics for Managers (#896, PRD §10.49): Scenes in Lessons 1–3, no HR Callouts, and it recommends
  // Planning & Delivering Work rather than Becoming a Manager.
  {
    id: 'money-and-metrics-for-managers',
    title: 'Money & Metrics for Managers',
    topicTags: ['Business', 'Decision Making'],
    recommendedCourses: ['planning-and-delivering-work'],
    lessons: [
      'how-the-cafe-makes-money',
      'reading-a-profit-and-loss',
      'costs-margins-and-break-even',
      'owning-a-budget',
      'making-a-business-case',
      'choosing-metrics-that-matter',
      'when-metrics-backfire',
      'signal-or-noise',
      'showing-the-numbers-honestly',
      'talking-money-with-the-team',
    ],
    cheatsheets: ['p-and-l-at-a-glance', 'business-case-template', 'metric-health-check'],
    scenes: ['costs-margins-and-break-even', 'how-the-cafe-makes-money', 'reading-a-profit-and-loss'],
    hrCallouts: [],
  },
  // Setting Direction (#881, PRD §10.48): the same shape, with Scenes in Lessons 1, 2 and 3 and no HR Callouts.
  {
    id: 'setting-direction',
    title: 'Setting Direction',
    topicTags: ['Strategy', 'Teamwork'],
    recommendedCourses: ['making-good-decisions', 'building-high-performing-teams'],
    lessons: [
      'direction-before-plans',
      'a-vision-people-can-picture',
      'diagnosing-the-challenge',
      'strategy-is-choosing',
      'saying-what-you-wont-do',
      'turning-direction-into-goals',
      'involving-the-team',
      'briefing-intent',
      'checking-youre-on-course',
      'when-the-world-changes',
    ],
    cheatsheets: ['strategy-on-a-page', 'okr-template', 'strategy-kernel-checklist'],
    scenes: ['a-vision-people-can-picture', 'diagnosing-the-challenge', 'direction-before-plans'],
    hrCallouts: [],
  },
  // Leading Leaders (#911–#925, PRD §10.50): recommends two Courses, with Scenes in Lessons 1–3 and no HR Callouts.
  {
    id: 'leading-leaders',
    title: 'Leading Leaders',
    topicTags: ['People Management', 'Career Development'],
    recommendedCourses: ['becoming-a-manager', 'mentoring-and-growing-people'],
    lessons: [
      'from-team-lead-to-leader-of-leads',
      'helping-a-new-lead-start-well',
      'handing-over-a-whole-area',
      'one-to-ones-with-leads',
      'skip-levels-without-undermining',
      'staying-close-without-micromanaging',
      'when-a-lead-is-struggling',
      'two-teams-one-cafe',
      'growing-your-successor',
      'leading-yourself-at-the-next-level',
    ],
    cheatsheets: ['area-handover-canvas', 'skip-level-guide', 'leading-leads-1-1-template'],
    scenes: ['from-team-lead-to-leader-of-leads', 'handing-over-a-whole-area', 'helping-a-new-lead-start-well'],
    hrCallouts: [],
  },
];

describe.each(moreLeadershipCourses)('Leadership & Management Course $title (#353)', (spec) => {
  it('is complete and released with its PRD Lessons, Cheatsheets, Topic Tags and Recommended Courses', async () => {
    const course = parseYamlFile(
      await readFile(new URL(`../../src/content/courses/${spec.id}.yaml`, import.meta.url), 'utf8'),
    );
    expect(course).toMatchObject({
      subject: 'leadership-and-management',
      title: spec.title,
      topicTags: spec.topicTags,
      recommendedCourses: spec.recommendedCourses,
      released: true,
      lessons: spec.lessons,
      cheatsheets: spec.cheatsheets,
    });
    expect(course).not.toHaveProperty('upcoming');
    expect(course).not.toHaveProperty('earlyRelease');
  });

  it('has a Scenario and another Challenge, 8+ Questions, a reflection and date-only Last Verified in every Lesson', async () => {
    const content = await loadRealContent();
    for (const lesson of spec.lessons) {
      // No Terminal Labs; a Scenario takes their place, alongside at least one other Challenge.
      expect(
        content.labs.some((l) => l.course === spec.id && l.id === lesson),
        lesson,
      ).toBe(false);
      const file = content.challenges.find((c) => c.course === spec.id && c.id === lesson);
      const types = (file?.data as { challenges: { type: string }[] }).challenges.map((c) => c.type);
      expect(
        types.filter((t) => t === 'scenario'),
        lesson,
      ).toHaveLength(1);
      expect(types.filter((t) => ['place', 'connect', 'order'].includes(t)).length, lesson).toBeGreaterThanOrEqual(1);
      const pool = content.questionPools.find((p) => p.course === spec.id && p.id === lesson);
      expect((pool?.data as { questions: unknown[] }).questions.length, lesson).toBeGreaterThanOrEqual(8);
      const mdx = content.lessons.find((l) => l.course === spec.id && l.id === lesson)!;
      const data = mdx.data as {
        lastVerified: Record<string, unknown>;
        recommendedLessons?: string[];
        hrCallout?: boolean;
      };
      // Last Verified is a date only: no commands or code.
      expect(data.lastVerified, lesson).not.toHaveProperty('tools');
      expect(data.recommendedLessons?.length, lesson).toBeGreaterThan(0);
      // A Course that recommends Becoming a Manager points back to it from every Lesson.
      if (spec.recommendedCourses.includes('becoming-a-manager')) {
        expect(
          data.recommendedLessons?.some((r) => r.startsWith('becoming-a-manager/')),
          lesson,
        ).toBe(true);
      }
      // Reflection prompts go in a Reading & Writing Preference Block.
      expect(JSON.stringify(mdx.tree), lesson).toContain('reading-writing');
      // HR Callouts only in the Lessons the PRD lists.
      expect(data.hrCallout ?? false, lesson).toBe(spec.hrCallouts.includes(lesson));
    }
  });

  it('has Scenes only in the Lessons the PRD lists', async () => {
    const { readdir } = await import('node:fs/promises');
    const scenes = (await readdir(new URL(`../../src/scenes/${spec.id}/`, import.meta.url)))
      .filter((f) => f.endsWith('.meta.ts'))
      .map((f) => f.replace('.meta.ts', ''))
      .sort();
    expect(scenes).toEqual(spec.scenes);
  });
});
