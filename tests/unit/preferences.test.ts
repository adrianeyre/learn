// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  LEARNING_PREFERENCES,
  describePreferences,
  effectsFor,
  layoutFor,
  togglePreference,
} from '../../src/lib/preferences/effects';
import type { Effects } from '../../src/lib/preferences/effects';
import { ARRANGE_LESSON_SCRIPT, PREFERENCES_BOOT_SCRIPT, applyPreferences } from '../../src/lib/preferences/scripts';
import { defaultProgress } from '../../src/lib/progress/schema';
import type { LayoutChoice, LearningPreference } from '../../src/lib/progress/schema';
import { migrate } from '../../src/lib/progress/migrate';
import { withNotes } from '../../src/lib/progress/notes';

/** Every ordered selection of the four preferences: 65 (1 + 4 + 12 + 24 + 24). */
function orderedSelections(): LearningPreference[][] {
  const out: LearningPreference[][] = [[]];
  const grow = (current: LearningPreference[]) => {
    for (const p of LEARNING_PREFERENCES) {
      if (current.includes(p)) continue;
      const next = [...current, p];
      out.push(next);
      grow(next);
    }
  };
  grow([]);
  return out;
}

const settings = (
  learning: LearningPreference[],
  layout: LayoutChoice | null = null,
  autoRead: boolean | null = null,
) => ({
  learning,
  layout,
  readAloud: { autoRead },
});

/** Effects owned by each preference (PRD §8.4). */
const OWNED: Record<LearningPreference, (keyof Effects)[]> = {
  visual: ['keyTermLabel'],
  listening: ['autoRead', 'readWholeLessonProminent'],
  'reading-writing': ['keyPointsEmphasised', 'notesProminent', 'cheatsheetsAtTop'],
  'hands-on': ['tryItExpanded'],
};

describe('Learning Preference effects: every combination (#61)', () => {
  const selections = orderedSelections();

  it('covers all 65 ordered combinations', () => {
    expect(selections).toHaveLength(65);
  });

  it.each(selections.map((s) => [s.join(' + ') || 'Balanced', s] as const))(
    '%s: each effect is on only when its preference is chosen, and they combine',
    (_name, learning) => {
      const effects = effectsFor(settings(learning));
      for (const preference of LEARNING_PREFERENCES) {
        for (const key of OWNED[preference]) {
          expect(effects[key], `${key} for ${learning.join(',')}`).toBe(learning.includes(preference));
        }
      }
      expect(effects.expandedBlocks.sort()).toEqual([...learning].sort());
    },
  );

  it.each(selections.map((s) => [s.join(' + ') || 'Balanced', s] as const))(
    '%s: the first chosen preference with a layout wins the Scene/text split',
    (_name, learning) => {
      const first = learning.find((p) => p === 'visual' || p === 'reading-writing');
      const expected = first === 'visual' ? 'scene-first' : first === 'reading-writing' ? 'text-first' : 'balanced';
      expect(layoutFor(learning, null)).toBe(expected);
    },
  );

  it('Balanced is 50/50 with nothing emphasised', () => {
    const effects = effectsFor(settings([]));
    expect(effects.layout).toBe('balanced');
    expect(Object.entries(effects).filter(([, v]) => v === true)).toEqual([]);
  });

  it('the layout toggle beats every preference', () => {
    for (const learning of selections) {
      for (const manual of ['scene-first', 'balanced', 'text-first'] as const) {
        expect(layoutFor(learning, manual)).toBe(manual);
      }
    }
  });

  it('auto-read is on by default for Listening, and switchable on its own either way', () => {
    expect(effectsFor(settings(['listening'])).autoRead).toBe(true);
    expect(effectsFor(settings(['listening'], null, false)).autoRead).toBe(false);
    expect(effectsFor(settings(['visual'], null, true)).autoRead).toBe(true);
    // Switching auto-read never changes anything else about Listening.
    expect(effectsFor(settings(['listening'], null, false)).readWholeLessonProminent).toBe(true);
  });

  it('keeps preferences in the order chosen and describes them', () => {
    let learning: LearningPreference[] = [];
    learning = togglePreference(learning, 'hands-on', true);
    learning = togglePreference(learning, 'visual', true);
    learning = togglePreference(learning, 'hands-on', true);
    expect(learning).toEqual(['visual', 'hands-on']);
    expect(togglePreference(learning, 'visual', false)).toEqual(['hands-on']);
    expect(describePreferences([])).toBe('Balanced');
    expect(describePreferences(['visual'])).toBe('Visual');
    expect(describePreferences(['visual', 'listening', 'hands-on'])).toBe('Visual, Listening and Hands-on');
  });
});

/** Runs an inline script string against jsdom's document and localStorage. */
const run = (script: string) => new Function(script)();

describe('PREFERENCES_BOOT_SCRIPT (before first paint)', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-learning');
    document.documentElement.removeAttribute('data-layout');
  });

  it('agrees with layoutFor for every combination and layout choice', () => {
    for (const learning of orderedSelections()) {
      for (const layout of [null, 'scene-first', 'balanced', 'text-first'] as const) {
        const progress = defaultProgress();
        progress.preferences.learning = learning;
        progress.preferences.layout = layout;
        localStorage.setItem('learn:progress', JSON.stringify(progress));
        run(PREFERENCES_BOOT_SCRIPT);
        const root = document.documentElement;
        expect(root.getAttribute('data-layout')).toBe(layoutFor(learning, layout));
        expect(root.getAttribute('data-learning')).toBe(learning.length ? learning.join(' ') : 'balanced');
      }
    }
  });

  it('falls back to Balanced for missing or damaged Progress, and never throws', () => {
    run(PREFERENCES_BOOT_SCRIPT);
    expect(document.documentElement.getAttribute('data-learning')).toBe('balanced');
    localStorage.setItem('learn:progress', '{not json');
    expect(() => run(PREFERENCES_BOOT_SCRIPT)).not.toThrow();
    localStorage.setItem('learn:progress', JSON.stringify({ preferences: { learning: ['psychic', 'visual'] } }));
    run(PREFERENCES_BOOT_SCRIPT);
    expect(document.documentElement.getAttribute('data-learning')).toBe('visual');
  });
});

describe('Lesson arrangement (#60)', () => {
  const lesson = () => {
    document.body.innerHTML = `
      <div class="lesson__text">
        <div class="lesson__steps">
          <section data-step="a">
            <details data-try-it><summary>Try it yourself</summary></details>
            <details data-preference="hands-on"><summary>More</summary></details>
            <details data-preference="visual"><summary>More</summary></details>
          </section>
        </div>
        <section data-lesson-challenges>Challenge</section>
      </div>`;
  };
  const order = () =>
    [...document.querySelector('.lesson__text')!.children].map(
      (el) => el.getAttribute('class') ?? [...el.attributes].map((a) => a.name)[0],
    );

  it('Hands-on: Challenge still after the Steps (teach first), "Try it yourself" and hands-on blocks open', () => {
    lesson();
    document.documentElement.setAttribute('data-learning', 'hands-on');
    run(ARRANGE_LESSON_SCRIPT);
    expect(order()).toEqual(['lesson__steps', 'data-lesson-challenges']);
    expect(document.querySelector<HTMLDetailsElement>('[data-try-it]')!.open).toBe(true);
    expect(document.querySelector<HTMLDetailsElement>('[data-preference="hands-on"]')!.open).toBe(true);
    // Never hidden for others: collapsed, still in the page.
    const visual = document.querySelector<HTMLDetailsElement>('[data-preference="visual"]')!;
    expect(visual.open).toBe(false);
    expect(visual.isConnected).toBe(true);
  });

  it('everyone else: Challenge after the Steps, blocks collapsed but present', () => {
    lesson();
    document.documentElement.setAttribute('data-learning', 'balanced');
    run(ARRANGE_LESSON_SCRIPT);
    expect(order()).toEqual(['lesson__steps', 'data-lesson-challenges']);
    expect(document.querySelectorAll('details')).toHaveLength(3);
    expect([...document.querySelectorAll<HTMLDetailsElement>('details')].every((d) => !d.open)).toBe(true);
  });

  it('applyPreferences re-arranges live when the preference changes, both ways', () => {
    lesson();
    const progress = defaultProgress();
    progress.preferences.learning = ['visual', 'hands-on'];
    applyPreferences(progress.preferences);
    expect(document.documentElement.getAttribute('data-layout')).toBe('scene-first');
    expect(order()[1]).toBe('data-lesson-challenges');
    expect(document.querySelector('[data-preference="visual"]')!.hasAttribute('data-matching')).toBe(true);
    progress.preferences.learning = [];
    applyPreferences(progress.preferences);
    expect(document.documentElement.getAttribute('data-learning')).toBe('balanced');
    expect(order().at(-1)).toBe('data-lesson-challenges');
  });

  it('does nothing on pages that are not Lessons', () => {
    document.body.innerHTML = '<p>Home</p>';
    document.documentElement.setAttribute('data-learning', 'hands-on');
    expect(() => run(ARRANGE_LESSON_SCRIPT)).not.toThrow();
  });
});

describe('Progress: preferences, layout and Notes (#54, #58, #61)', () => {
  it('keeps the Balanced layout choice and the order preferences were chosen in', () => {
    const progress = migrate({
      version: 2,
      preferences: { learning: ['hands-on', 'visual', 'hands-on', 'nope'], layout: 'balanced', welcomeSeen: true },
    });
    expect(progress.preferences.learning).toEqual(['hands-on', 'visual']);
    expect(progress.preferences.layout).toBe('balanced');
    expect(progress.preferences.welcomeSeen).toBe(true);
    expect(migrate({ version: 2, preferences: { layout: 'sideways' } }).preferences.layout).toBeNull();
  });

  it('saves Notes per Lesson and removes empty ones', () => {
    let progress = withNotes(defaultProgress(), 'docker/why-containers', 'Containers carry their dependencies.');
    progress = withNotes(progress, 'docker/images', 'Layers!');
    expect(progress.notes).toEqual({
      'docker/why-containers': 'Containers carry their dependencies.',
      'docker/images': 'Layers!',
    });
    expect(withNotes(progress, 'docker/images', '   ').notes).toEqual({
      'docker/why-containers': 'Containers carry their dependencies.',
    });
  });
});
