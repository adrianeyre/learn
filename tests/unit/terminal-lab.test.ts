import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseYamlFile } from '../../src/lib/content/parse';
import { labFileSchema, labSchema, normaliseCommand } from '../../src/lib/content/schemas';
import { AUTO_HINT_AFTER, initialState, isFinished, matches, respond } from '../../src/lib/terminal/lab';
import type { LabState } from '../../src/lib/terminal/lab';
import { clipFrames, frameDuration } from '../../src/lib/scene/clip';

const lab = labSchema.parse({
  id: 'first-container',
  title: 'Run your first container',
  intro: 'Check Docker, then run a container.',
  prompt: 'you@laptop:~$',
  steps: [
    {
      guide: '`--version` prints the version.',
      task: 'Type `docker --version`.',
      hint: 'Two hyphens.',
      accept: ['docker --version', 'docker -v'],
      output: 'Docker version 29.10.0, build 4f1a2b3\n',
      explain: 'That is the client version.',
    },
    {
      guide: 'cd changes folder.',
      task: 'Type `cd sample-app`.',
      hint: 'cd then the folder.',
      accept: ['cd sample-app'],
      explain: 'You are now in the Sample App.',
      prompt: 'you@laptop:~/sample-app$',
    },
    {
      guide: 'echo prints its arguments.',
      task: "Type `echo 'hello café'`.",
      hint: 'Quotes keep the words together.',
      accept: ["echo 'hello café'"],
      output: 'hello café',
      explain: 'echo printed the text.',
    },
  ],
  extras: [{ accept: ['ls'], output: 'Dockerfile\napp\n' }],
});

const run = (commands: string[], from: LabState = initialState(lab)) =>
  commands.reduce<{ state: LabState; all: ReturnType<typeof respond>[] }>(
    ({ state, all }, c) => {
      const r = respond(lab, state, c);
      return { state: r.state, all: [...all, r] };
    },
    { state: from, all: [] },
  );

describe('Terminal Lab commands', () => {
  it('compares commands ignoring spacing, a leading $ and the kind of quotes', () => {
    expect(normaliseCommand('  $ docker   run  --rm  x ')).toBe('docker run --rm x');
    expect(matches(["echo 'hi there'"], 'echo "hi there"')).toBe(true);
    expect(matches(['docker ps'], 'docker  ps')).toBe(true);
    expect(matches(['docker ps'], 'Docker ps')).toBe(false);
    expect(matches(['docker ps'], 'docker ps -a')).toBe(false);
  });

  it('prints the output and explanation for an accepted command, then moves on', () => {
    const r = respond(lab, initialState(lab), 'docker -v');
    expect(r.entries).toEqual([
      { kind: 'command', prompt: 'you@laptop:~$', text: 'docker -v' },
      { kind: 'output', text: 'Docker version 29.10.0, build 4f1a2b3' },
      { kind: 'note', tone: 'success', text: 'That is the client version.' },
    ]);
    expect(r.state.step).toBe(1);
    expect(r.completed).toBe(false);
  });

  it('changes the prompt from a Step that sets one, and prints nothing for silent commands', () => {
    const { state, all } = run(['docker --version', 'cd sample-app']);
    expect(state.prompt).toBe('you@laptop:~/sample-app$');
    expect(all[1]!.entries.map((e) => e.kind)).toEqual(['command', 'note']);
    expect(respond(lab, state, 'ls').entries[0]).toEqual({
      kind: 'command',
      prompt: 'you@laptop:~/sample-app$',
      text: 'ls',
    });
  });

  it('runs extras at any time without moving on', () => {
    const r = respond(lab, initialState(lab), 'ls');
    expect(r.entries[1]).toEqual({ kind: 'output', text: 'Dockerfile\napp' });
    expect(r.state.step).toBe(0);
  });

  it('shows the expected command for a wrong one, and the hint after repeated tries', () => {
    const near = respond(lab, initialState(lab), 'docker version');
    expect(near.entries[1]).toMatchObject({ tone: 'error', text: expect.stringContaining('`docker --version`') });
    expect(near.state.wrong).toBe(1);
    const { all } = run(Array.from({ length: AUTO_HINT_AFTER }, () => 'ls -la'));
    expect(all.at(-1)!.entries.at(-1)).toEqual({ kind: 'note', tone: 'hint', text: 'Hint: Two hyphens.' });
  });

  it('answers help, hint and clear, and ignores empty input', () => {
    const state = initialState(lab);
    expect(respond(lab, state, 'help').entries[1]).toMatchObject({
      tone: 'info',
      text: expect.stringContaining('Your task: Type `docker --version`.'),
    });
    expect(respond(lab, state, 'hint').entries[1]).toEqual({ kind: 'note', tone: 'hint', text: 'Two hyphens.' });
    expect(respond(lab, state, 'clear').entries).toEqual([{ kind: 'clear' }]);
    expect(respond(lab, state, '   ').state).toBe(state);
  });

  it('completes on the last Step, and says so for anything typed afterwards', () => {
    const { state, all } = run(['docker --version', 'cd sample-app', 'echo "hello café"']);
    expect(all.at(-1)!.completed).toBe(true);
    expect(isFinished(lab, state)).toBe(true);
    const after = respond(lab, state, 'pwd');
    expect(after.completed).toBe(false);
    expect(after.entries[1]).toMatchObject({ tone: 'info', text: expect.stringContaining('finished this Lab') });
  });

  it('rejects a Lab without a guide, or with the same extra accepted twice', () => {
    const step = { task: 'T', hint: 'H', accept: ['ls'], explain: 'E' };
    expect(labSchema.safeParse({ id: 'a', title: 'T', intro: 'I', steps: [step, step, step] }).success).toBe(false);
    const guided = { ...step, guide: 'G' };
    const twice = {
      id: 'a',
      title: 'T',
      intro: 'I',
      steps: [guided, guided, guided],
      extras: [{ accept: ['ls'] }, { accept: ['ls '] }],
    };
    expect(labSchema.safeParse(twice).error?.issues[0]?.message).toBe('"ls" is accepted twice');
  });
});

describe('"How it fits together" clips', () => {
  const state = (description: string) => ({
    camera: { position: [0, 0, 1] as const, target: [0, 0, 0] as const },
    description,
  });

  it('plays the starting state, then every state in order', () => {
    const frames = clipFrames({ initial: state('start'), steps: { a: state('A'), b: state('B') } });
    expect(frames.map((f) => [f.id, f.state.description])).toEqual([
      [null, 'start'],
      ['a', 'A'],
      ['b', 'B'],
    ]);
  });

  it('keeps each shot on screen long enough to read, within 4.5–10 seconds', () => {
    expect(frameDuration({ description: 'Short.' })).toBe(4_500);
    expect(frameDuration({ description: 'x'.repeat(100) })).toBe(7_000);
    expect(frameDuration({ description: 'x'.repeat(1000) })).toBe(10_000);
  });
});

describe('every Terminal Lab on the site', () => {
  const root = new URL('../../src/content/labs/', import.meta.url);
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.yaml'));

  it('finds a labs file for every Lesson', () => {
    expect(files.length).toBeGreaterThanOrEqual(49);
  });

  for (const file of files) {
    const data = labFileSchema.parse(parseYamlFile(readFileSync(new URL(file, root), 'utf8')));
    for (const lab of data.labs) {
      it(`${file} › ${lab.id}: runs to the end with the model answers, and every accepted spelling works`, () => {
        let state = initialState(lab);
        lab.steps.forEach((step, i) => {
          for (const spelling of step.accept) {
            expect(respond(lab, state, spelling).state.step, `Step ${i + 1}: "${spelling}"`).toBe(i + 1);
          }
          const r = respond(lab, state, step.accept[0]!);
          expect(r.completed).toBe(i === lab.steps.length - 1);
          state = r.state;
        });
        expect(isFinished(lab, state)).toBe(true);
      });

      it(`${file} › ${lab.id}: teaches first, every task shows the command to type`, () => {
        const missing = lab.steps
          .map((step, i) => ({ i: i + 1, step }))
          .filter(({ step }) => {
            const shown = [...step.task.matchAll(/`([^`]+)`/g)].map((m) => normaliseCommand(m[1]!));
            return !step.accept.some((a) => shown.some((code) => code.includes(normaliseCommand(a))));
          })
          .map(({ i, step }) => `Step ${i}: ${step.task}`);
        expect(missing).toEqual([]);
      });
    }
  }
});
