import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { LIMITS, firstSentence, pickLabScene, promptPath, type LabLike } from '../../src/lib/stageshow/lab-scene';

const step = (command: string, output: string, explain = 'It worked.', prompt?: string) => ({
  accept: [command],
  output,
  explain,
  ...(prompt ? { prompt } : {}),
});

describe('promptPath', () => {
  it('keeps the directory and any branch, without the user, host or sigil', () => {
    expect(promptPath('you@laptop:~/sample-app$')).toBe('~/sample-app');
    expect(promptPath('you@laptop:~/learn-git-practice (main)$')).toBe('~/learn-git-practice (main)');
    expect(promptPath('root@3f9c2a71d0b8:/app#')).toBe('/app');
  });
  it('falls back to ~ for a bare sigil', () => {
    expect(promptPath('$')).toBe('~');
  });
});

describe('firstSentence', () => {
  it('takes the first sentence and drops Markdown marks', () => {
    expect(firstSentence('`-d` runs it in the background. The ID is new.')).toBe('-d runs it in the background.');
  });
  it('keeps text with no full stop whole', () => {
    expect(firstSentence('Six branches')).toBe('Six branches');
  });
});

describe('pickLabScene', () => {
  const lab: LabLike = {
    title: 'Run the café',
    prompt: 'you@laptop:~/sample-app$',
    steps: [
      step('docker build -t learn-cafe:1.0 .', '=> naming to learn-cafe:1.0\n'),
      step('docker run -d learn-cafe:1.0', '3f9c2a71d0b8\n', 'The long ID is your new container. It runs on.'),
      step('docker ps', 'CONTAINER ID   IMAGE\n'),
    ],
  };

  it('shows the first Step whose command, output and note fit, with the Step before it already run', () => {
    expect(pickLabScene([lab])).toEqual({
      title: 'Run the café',
      step: 2,
      steps: 3,
      before: {
        path: '~/sample-app',
        command: 'docker build -t learn-cafe:1.0 .',
        output: ['=> naming to learn-cafe:1.0'],
      },
      current: { path: '~/sample-app', command: 'docker run -d learn-cafe:1.0', output: ['3f9c2a71d0b8'] },
      note: 'The long ID is your new container.',
      nextPath: '~/sample-app',
    });
  });

  it('follows a Step that changes the prompt', () => {
    const scene = pickLabScene([
      {
        ...lab,
        steps: [step('cd app', '', 'Moved.', 'you@laptop:~/app$'), step('ls', 'Dockerfile\n'), step('pwd', '/app\n')],
      },
    ]);
    expect(scene?.current).toEqual({ path: '~/app', command: 'pwd', output: ['/app'] });
    expect(scene?.step).toBe(3);
    expect(scene?.nextPath).toBe('~/app');
  });

  it('skips Steps that print nothing or too much, and returns undefined when none fit', () => {
    const long = 'x'.repeat(LIMITS.output + 1);
    expect(
      pickLabScene([{ ...lab, steps: [step('a', ''), step('b', `${long}\n`), step('c', '1\n2\n3\n4\n5\n')] }]),
    ).toBeUndefined();
  });
});

// Courses whose Subject doesn't use Terminal Labs (ADR 0019) have none, and their page shows no picture.
describe('every released Course with Terminal Labs has a Lab Step to picture', () => {
  const root = join(import.meta.dirname, '../../src/content');
  const courses = readdirSync(join(root, 'courses'))
    .map((file) => ({
      id: file.replace(/\.ya?ml$/, ''),
      data: parse(readFileSync(join(root, 'courses', file), 'utf8')),
    }))
    .filter((course) => course.data.released && existsSync(join(root, 'labs', course.id)));

  it.each(courses.map((c) => [c.id, c] as const))('%s', (_id, course) => {
    const labs: LabLike[] = (course.data.lessons as string[]).flatMap((lesson) => {
      const file = join(root, 'labs', course.id, `${lesson}.yaml`);
      if (!existsSync(file)) return [];
      return (parse(readFileSync(file, 'utf8')).labs as LabLike[]).map((l) => ({ ...l, prompt: l.prompt ?? '$' }));
    });
    expect(pickLabScene(labs)).toBeDefined();
  });
});
