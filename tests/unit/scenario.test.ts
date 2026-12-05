import { describe, expect, it } from 'vitest';
import { parseMdx } from '../../src/lib/content/parse';
import {
  GRADE_POINTS,
  MAX_DECISIONS,
  bestPathPoints,
  checkScenario,
  playScenario,
  scenarioPoints,
} from '../../src/lib/challenge/scenario';
import { challengeFileSchema, scenarioChallengeSchema, subjectSchema } from '../../src/lib/content/schemas';
import type { ScenarioChallengeData } from '../../src/lib/content/schemas';
import { checkHrCallout, checkTerminalLabs } from '../../src/lib/content/rules';
import { splitBySeverity, validateContent } from '../../src/lib/content/validate';
import type { ContentInput, LessonSourceFile } from '../../src/lib/content/validate';

type Grade = 'best' | 'okay' | 'poor';
const opt = (text: string, grade: Grade, next: string) => ({ text, grade, feedback: `Feedback on ${text}.`, next });
const end = (id: string, outcome: 'good' | 'mixed' | 'poor') => ({
  id,
  speaker: 'What happens',
  text: `The ${outcome} ending.`,
  ending: { outcome, text: `Closing text for ${outcome}.` },
});

/**
 * start ─best→ middle ─best→ good
 *       ─okay→ middle ─poor→ poor
 *       ─poor→ poor
 * Two branches rejoin at "middle"; "poor" has three parents.
 */
function rejoining(): ScenarioChallengeData {
  return scenarioChallengeSchema.parse({
    id: 'first-week',
    type: 'scenario',
    title: 'Your first week',
    instructions: 'Kwame asks you to fix a bug yourself.',
    points: 30,
    nodes: [
      {
        id: 'start',
        speaker: 'Kwame (app developer)',
        text: 'Can you just fix it? You are quickest.',
        options: [
          opt('Pair with him', 'best', 'middle'),
          opt('Fix it', 'okay', 'middle'),
          opt('Ignore it', 'poor', 'poor'),
        ],
      },
      {
        id: 'middle',
        speaker: 'Kwame (app developer)',
        text: 'OK. What next?',
        options: [opt('Agree a check-in', 'best', 'good'), opt('Take it back', 'poor', 'poor')],
      },
      end('good', 'good'),
      end('poor', 'poor'),
    ],
  });
}

/** A straight line of decisions, `depth` deep. */
function chain(depth: number) {
  const nodes: unknown[] = [];
  for (let i = 0; i < depth; i++) {
    const next = i === depth - 1 ? 'good' : `d${i + 1}`;
    nodes.push({
      id: `d${i}`,
      speaker: 'S',
      text: 'T',
      options: [opt('Best', 'best', next), opt('Poor', 'poor', 'bad')],
    });
  }
  nodes.push(end('good', 'good'), end('bad', 'poor'));
  return { id: 'chain', type: 'scenario', title: 'T', instructions: 'I', nodes };
}

const messages = (s: unknown) =>
  checkScenario(scenarioChallengeSchema.parse(s)).map((v) => `${v.node ?? ''}: ${v.message}`);

describe('Scenario schema', () => {
  it('accepts a Scenario among the other Challenge types', () => {
    expect(challengeFileSchema.safeParse({ challenges: [rejoining()] }).success).toBe(true);
  });

  it('needs each node to have options or an ending, not both or neither', () => {
    const both = chain(1);
    (both.nodes[1] as Record<string, unknown>)['options'] = [opt('A', 'best', 'bad')];
    expect(scenarioChallengeSchema.safeParse(both).success).toBe(false);
    const neither = chain(1);
    delete (neither.nodes[1] as Record<string, unknown>)['ending'];
    expect(scenarioChallengeSchema.safeParse(neither).error?.issues[0]?.message).toMatch(/stop dead/);
  });

  it('needs unique node ids, known grades and outcomes, and plain text', () => {
    const twice = chain(1);
    (twice.nodes[2] as Record<string, unknown>)['id'] = 'good';
    expect(scenarioChallengeSchema.safeParse(twice).success).toBe(false);
    const grade = chain(1);
    (grade.nodes[0] as { options: { grade: string }[] }).options[0]!.grade = 'great';
    expect(scenarioChallengeSchema.safeParse(grade).success).toBe(false);
    const code = chain(1);
    (code.nodes[0] as Record<string, unknown>)['text'] = 'Run `git push`';
    expect(scenarioChallengeSchema.safeParse(code).success).toBe(false);
  });
});

describe('Scenario graph rules (checkScenario)', () => {
  it('accepts branches that rejoin', () => {
    expect(checkScenario(rejoining())).toEqual([]);
  });

  it('fails a node that cannot be reached from the start', () => {
    const s = chain(1);
    s.nodes.push(end('orphan', 'mixed'));
    expect(messages(s)).toEqual([`orphan: can't be reached from the start, "d0"`]);
  });

  it('fails a loop, including one back to the start', () => {
    const s = chain(2);
    (s.nodes[1] as { options: { next: string }[] }).options[1]!.next = 'd0';
    expect(messages(s)).toEqual(['d0: can be reached again from a later choice, which makes a loop']);
    const self = chain(2);
    (self.nodes[1] as { options: { next: string }[] }).options[1]!.next = 'd1';
    expect(messages(self)).toEqual(['d1: can be reached again from a later choice, which makes a loop']);
  });

  it('fails a next that names an unknown node', () => {
    const s = chain(1);
    (s.nodes[0] as { options: { next: string }[] }).options[1]!.next = 'nowhere';
    expect(messages(s)).toContain('d0: has an Option whose next, "nowhere", is not a node');
  });

  it('fails a decision with no best Option', () => {
    const s = chain(1);
    (s.nodes[0] as { options: { grade: string }[] }).options[0]!.grade = 'okay';
    expect(messages(s)).toEqual(['d0: is a decision with no best Option; grade one Option best']);
  });

  it('fails fewer than 2 or more than 4 Options', () => {
    const one = chain(1);
    (one.nodes[0] as { options: unknown[] }).options.splice(1);
    expect(messages(one)).toContain('d0: needs 2–4 Options (found 1)');
    expect(messages(one)).toContain(`bad: can't be reached from the start, "d0"`);
    const five = chain(1);
    (five.nodes[0] as { options: unknown[] }).options.push(
      opt('C', 'okay', 'bad'),
      opt('D', 'okay', 'bad'),
      opt('E', 'okay', 'bad'),
    );
    expect(messages(five)).toEqual(['d0: needs 2–4 Options (found 5)']);
  });

  it(`fails a path more than ${MAX_DECISIONS} decisions deep, and accepts exactly ${MAX_DECISIONS}`, () => {
    expect(messages(chain(MAX_DECISIONS))).toEqual([]);
    expect(messages(chain(MAX_DECISIONS + 1))).toEqual([
      ': has a path 6 decisions deep; keep every path to at most 5 decisions',
    ]);
  });

  it('fails two Options with the same text', () => {
    const s = chain(1);
    (s.nodes[0] as { options: { text: string }[] }).options[1]!.text = 'Best';
    expect(messages(s)).toContain('d0: has two Options with the same text');
  });
});

describe('playing and scoring a Scenario (playScenario)', () => {
  it('starts at the first node with nothing chosen', () => {
    const state = playScenario(rejoining(), []);
    expect(state.node.id).toBe('start');
    expect(state.ending).toBeUndefined();
    expect(state.transcript).toEqual([
      { kind: 'line', node: 'start', speaker: 'Kwame (app developer)', text: 'Can you just fix it? You are quickest.' },
    ]);
  });

  it('builds the transcript of lines and choices, with feedback, in order', () => {
    const state = playScenario(rejoining(), [1, 0]);
    expect(
      state.transcript.map((e) => (e.kind === 'line' ? `${e.speaker}: ${e.text}` : `You: ${e.text} (${e.grade})`)),
    ).toEqual([
      'Kwame (app developer): Can you just fix it? You are quickest.',
      'You: Fix it (okay)',
      'Kwame (app developer): OK. What next?',
      'You: Agree a check-in (best)',
      'What happens: The good ending.',
    ]);
    expect(state.last).toMatchObject({ grade: 'best', feedback: 'Feedback on Agree a check-in.' });
    expect(state.ending).toEqual({ outcome: 'good', text: 'Closing text for good.' });
  });

  it('scores best = 2, okay = 1, poor = 0, divided by the points on the best path', () => {
    expect(GRADE_POINTS).toEqual({ best: 2, okay: 1, poor: 0 });
    const s = rejoining();
    expect(bestPathPoints(s)).toBe(4);
    expect(playScenario(s, [0, 0])).toMatchObject({ earned: 4, possible: 4, percent: 100, stars: 3 });
    expect(playScenario(s, [1, 0])).toMatchObject({ earned: 3, percent: 75, stars: 2 });
    expect(playScenario(s, [0, 1])).toMatchObject({ earned: 2, percent: 50, stars: 1 });
    expect(playScenario(s, [2])).toMatchObject({ earned: 0, percent: 0, stars: 1, ending: { outcome: 'poor' } });
  });

  it('divides by the path of best choices, capping a longer detour that scores more at 100%', () => {
    const s = scenarioChallengeSchema.parse({
      id: 'x',
      type: 'scenario',
      title: 'T',
      instructions: 'I',
      nodes: [
        { id: 'a', speaker: 'S', text: 'T', options: [opt('Short', 'best', 'good'), opt('Long', 'okay', 'b')] },
        { id: 'b', speaker: 'S', text: 'T', options: [opt('Best', 'best', 'c'), opt('Poor', 'poor', 'good')] },
        { id: 'c', speaker: 'S', text: 'T', options: [opt('Best', 'best', 'good'), opt('Poor', 'poor', 'good')] },
        end('good', 'good'),
      ],
    });
    expect(bestPathPoints(s)).toBe(2);
    expect(playScenario(s, [0])).toMatchObject({ earned: 2, percent: 100, stars: 3 });
    expect(playScenario(s, [1, 0, 0])).toMatchObject({ earned: 5, percent: 100 });
    expect(playScenario(s, [1, 1])).toMatchObject({ earned: 1, percent: 50 });
  });

  it('throws on a choice that is not on offer', () => {
    expect(() => playScenario(rejoining(), [5])).toThrow(RangeError);
    expect(() => playScenario(rejoining(), [2, 0])).toThrow(RangeError);
  });

  it('earns a share of the Challenge points by score', () => {
    expect(scenarioPoints(30, 100)).toBe(30);
    expect(scenarioPoints(30, 75)).toBe(23);
    expect(scenarioPoints(30, 0)).toBe(0);
    expect(scenarioPoints(30, 120)).toBe(30);
  });
});

// ── Subject rules (ADR 0019) ────────────────────────────────────────────────────────────────────────────

const BODY_WITHOUT_LAB = `<Overview>
First paragraph.

Second paragraph.
</Overview>

<Step id="one" title="One">
Hello
</Step>

<KeyPoints>
- A
- B
- C
</KeyPoints>`;

function managerLesson(data: Record<string, unknown> = {}, body = BODY_WITHOUT_LAB): LessonSourceFile {
  return {
    file: 'src/content/lessons/becoming-a-manager/one.mdx',
    id: 'one',
    course: 'becoming-a-manager',
    data: { title: 'T', description: 'D', estimatedMinutes: 5, lastVerified: { date: '2026-12-03' }, ...data },
    tree: parseMdx(body).tree,
  };
}

const order = { id: 'order-it', type: 'order', title: 'T', instructions: 'I', items: ['a', 'b', 'c'] };

function managerInput(
  challengeList: unknown[] = [rejoining(), order],
  overrides: Partial<ContentInput> = {},
): ContentInput {
  return {
    subjects: [
      {
        file: 'src/content/subjects/leadership-and-management.yaml',
        id: 'leadership-and-management',
        data: { title: 'L&M', summary: 'S', order: 3, terminalLabs: 'optional', scenarios: 'required' },
      },
    ],
    courses: [
      {
        file: 'src/content/courses/becoming-a-manager.yaml',
        id: 'becoming-a-manager',
        data: {
          subject: 'leadership-and-management',
          title: 'B',
          order: 1,
          summary: 'S',
          topicTags: ['P'],
          lessons: ['one'],
        },
      },
    ],
    lessons: [managerLesson()],
    cheatsheets: [],
    questionPools: [
      {
        file: 'src/content/questions/becoming-a-manager/one.yaml',
        id: 'one',
        course: 'becoming-a-manager',
        data: {
          questions: Array.from({ length: 8 }, (_, n) => ({
            prompt: `Q${n}?`,
            options: [{ text: 'A', correct: true }, { text: 'B' }, { text: 'C' }],
            explanation: 'E',
          })),
        },
      },
    ],
    challenges: [
      {
        file: 'src/content/challenges/becoming-a-manager/one.yaml',
        id: 'one',
        course: 'becoming-a-manager',
        data: { challenges: challengeList },
      },
    ],
    labs: [],
    ...overrides,
  };
}

describe('Subject: terminalLabs and scenarios (ADR 0019)', () => {
  it('defaults to terminalLabs: required and scenarios: optional, so existing Subjects are unchanged', () => {
    expect(subjectSchema.parse({ title: 'T', summary: 'S', order: 1 })).toMatchObject({
      terminalLabs: 'required',
      scenarios: 'optional',
    });
    expect(subjectSchema.safeParse({ title: 'T', summary: 'S', order: 1, terminalLabs: 'sometimes' }).success).toBe(
      false,
    );
  });

  it('accepts a Lesson with no Terminal Lab, and no labs file, in a Subject with terminalLabs: optional', () => {
    expect(validateContent(managerInput())).toEqual([]);
  });

  it('still requires a Terminal Lab in a Subject with terminalLabs: required', () => {
    const i = managerInput();
    (i.subjects[0]!.data as Record<string, unknown>)['terminalLabs'] = 'required';
    const found = validateContent(i).filter((e) => e.rule === 'terminal-lab');
    expect(found.map((e) => e.message)).toEqual([
      expect.stringContaining('Lesson has no <TerminalLab>'),
      expect.stringContaining('Lesson has no Terminal Labs'),
    ]);
  });

  it('checks placement of any Terminal Lab a Lesson in an optional Subject does use', () => {
    const tree = parseMdx('<TerminalLab id="x" />').tree;
    expect(checkTerminalLabs(tree, false).map((v) => v.message)).toEqual([
      '<TerminalLab> must be directly inside a <Step>',
    ]);
    expect(checkTerminalLabs(parseMdx('Hello').tree, false)).toEqual([]);
  });

  it('fails a Lesson in a Subject with scenarios: required that has no Scenario, or more than one', () => {
    const none = validateContent(managerInput([order])).filter((e) => e.rule === 'scenario');
    expect(none).toEqual([
      expect.objectContaining({
        file: 'src/content/challenges/becoming-a-manager/one.yaml',
        message: expect.stringContaining('Lesson has no Scenario'),
      }),
    ]);
    const two = { ...rejoining(), id: 'second' };
    expect(validateContent(managerInput([rejoining(), two])).map((e) => e.message)).toEqual([
      expect.stringContaining('Lesson has 2 Scenarios'),
    ]);
    const noFile = validateContent(managerInput([], { challenges: [] })).map((e) => e.rule);
    expect(noFile).toEqual(expect.arrayContaining(['challenge', 'scenario']));
  });

  it('reports Scenario graph errors naming the file, node id and rule', () => {
    const broken = rejoining();
    broken.nodes[1]!.options![0]!.next = 'nowhere';
    expect(validateContent(managerInput([broken]))).toEqual(
      expect.arrayContaining([
        {
          file: 'src/content/challenges/becoming-a-manager/one.yaml',
          rule: 'scenario',
          message: 'Challenge 1 ("first-week"): node "middle" has an Option whose next, "nowhere", is not a node',
        },
      ]),
    );
  });
});

describe('HR Callout rule', () => {
  const step = (inner: string) => `<Step id="one" title="One">\nHello\n\n${inner}\n</Step>`;

  it('needs an <HrCallout /> inside a Step when hrCallout is true', () => {
    expect(checkHrCallout(parseMdx(step('<HrCallout />')).tree, true)).toEqual([]);
    expect(checkHrCallout(parseMdx(step('')).tree, true).map((v) => v.message)).toEqual([
      expect.stringContaining('sets hrCallout: true but has no <HrCallout />'),
    ]);
    expect(checkHrCallout(parseMdx('<HrCallout />').tree, true).map((v) => v.message)).toEqual([
      '<HrCallout /> must be directly inside a <Step>',
    ]);
  });

  it('keeps its fixed wording, and only one per Lesson', () => {
    expect(
      checkHrCallout(parseMdx(step('<HrCallout>\nMy words\n</HrCallout>')).tree, true).map((v) => v.message),
    ).toEqual([expect.stringContaining('fixed wording')]);
    expect(checkHrCallout(parseMdx(step('<HrCallout />\n\n<HrCallout />')).tree, true).map((v) => v.message)).toEqual([
      'a Lesson needs only one <HrCallout />',
    ]);
  });

  it('warns, without failing the build, when <HrCallout /> is used without the flag', () => {
    const body = BODY_WITHOUT_LAB.replace('Hello', 'Hello\n\n<HrCallout />');
    const found = validateContent(managerInput(undefined, { lessons: [managerLesson({}, body)] }));
    expect(found).toEqual([expect.objectContaining({ rule: 'hr-callout', severity: 'warning' })]);
    expect(splitBySeverity(found).errors).toEqual([]);
  });

  it('fails the build when hrCallout: true and there is no <HrCallout />', () => {
    const found = validateContent(managerInput(undefined, { lessons: [managerLesson({ hrCallout: true })] }));
    expect(splitBySeverity(found).errors.map((e) => e.rule)).toEqual(['hr-callout']);
  });
});
