import { readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it, vi } from 'vitest';
import { clampStep, createStepStore, hashForStep, stepIndexFromHash } from '../../src/lib/lesson/step-store';
import { ogSvg, wrap } from '../../src/lib/og';
import { effectiveTheme } from '../../src/lib/theme';
import { defaultProgress } from '../../src/lib/progress/schema';

describe('Step deep links', () => {
  const ids = ['intro', 'pack-it', 'ship-it'];
  it('round-trips a Step through the URL hash', () => {
    expect(stepIndexFromHash(hashForStep('pack-it'), ids)).toBe(1);
  });
  it('ignores unrelated or unknown hashes', () => {
    expect(stepIndexFromHash('#main', ids)).toBe(-1);
    expect(stepIndexFromHash('#step-nope', ids)).toBe(-1);
  });
  it('clamps to the first and last Step', () => {
    expect(clampStep(-1, 3)).toBe(0);
    expect(clampStep(9, 3)).toBe(2);
  });
  it('notifies the Scene when the Step changes, but not when it stays', () => {
    const store = createStepStore();
    const listener = vi.fn();
    store.subscribe(listener);
    const state = { ids, index: 1 };
    store.set(state);
    store.set(state);
    expect(listener).toHaveBeenCalledOnce();
  });
});

describe('Open Graph image', () => {
  it('wraps and truncates text', () => {
    expect(wrap('one two three four', 9, 5)).toEqual(['one two', 'three', 'four']);
    expect(wrap('one two three four', 9, 2)).toEqual(['one two', 'three…']);
  });
  it('escapes text into a 1200×630 SVG', () => {
    const svg = ogSvg({ eyebrow: 'Course', title: 'Docker & <Friends>', summary: 'S', tags: ['Containers'] });
    expect(svg).toContain('width="1200" height="630"');
    expect(svg).toContain('Docker &amp; &lt;Friends&gt;');
    expect(svg).toContain('Containers');
  });
  it.each(['git', 'kafka', 'kubernetes-fundamentals'])(
    'renders the %s Course image from its title, summary and Topic Tags',
    (id) => {
      const course = parseYaml(
        readFileSync(new URL(`../../src/content/courses/${id}.yaml`, import.meta.url), 'utf8'),
      ) as {
        title: string;
        summary: string;
        topicTags: string[];
      };
      const svg = ogSvg({ eyebrow: 'Course', title: course.title, summary: course.summary, tags: course.topicTags });
      for (const word of course.title.split(' ')) expect(svg).toContain(word);
      for (const tag of course.topicTags) expect(svg).toContain(tag);
    },
  );
  it('keeps a long summary clear of the Topic Tags, even under a two-line title', () => {
    const summary = 'word '.repeat(60).trim();
    for (const title of ['Git', 'Kubernetes Fundamentals']) {
      const svg = ogSvg({ eyebrow: 'Course', title, summary, tags: ['Containers'] });
      const baselines = [...svg.matchAll(/<text x="80" y="(\d+)"[^>]*font-size="32"/g)].map((m) => Number(m[1]));
      expect(baselines.length).toBeGreaterThanOrEqual(2);
      // Pills start at y=520; a 32px line's descenders must end above them.
      expect(Math.max(...baselines)).toBeLessThanOrEqual(500);
    }
  });
});

describe('theme', () => {
  it('follows the system until the Learner chooses', () => {
    expect(effectiveTheme('system', true)).toBe('dark');
    expect(effectiveTheme('system', false)).toBe('light');
    expect(effectiveTheme('light', true)).toBe('light');
  });

  it('starts from System', () => {
    expect(defaultProgress().preferences.theme).toBe('system');
  });
});
