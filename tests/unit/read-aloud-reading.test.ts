// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readingFor, textForReading } from '../../src/lib/read-aloud/reading';
import { speakableCode } from '../../src/lib/read-aloud/speakable-code';
import { createReadAloud } from '../../src/lib/read-aloud/service';
import type { SpeechLike } from '../../src/lib/read-aloud/service';
import { HIGHLIGHT_NAME, followReading } from '../../src/lib/read-aloud/highlight';
import { createLessonReader, WHOLE_LESSON } from '../../src/lib/read-aloud/lesson';
import { createStepStore } from '../../src/lib/lesson/step-store';

function html(markup: string): HTMLElement {
  document.body.innerHTML = `<div id="root">${markup}</div>`;
  return document.getElementById('root')!;
}

describe('readingFor (#49, #52)', () => {
  it('reads blocks as separate sentences and skips controls and decorations', () => {
    const root = html(`
      <h2><span aria-hidden="true">⭐ </span>Key Points</h2>
      <div data-read-aloud="skip"><button>Read aloud</button></div>
      <ul><li>Apps depend on runtimes</li><li>Containers pack them.</li></ul>
      <astro-island component-url="/ReadAloudControls.js"><button>🔊</button></astro-island>`);
    expect(readingFor(root).map((s) => s.text)).toEqual([
      'Key Points.',
      'Apps depend on runtimes.',
      'Containers pack them.',
    ]);
  });

  it('announces code blocks by caption and never reads the code (ADR 0010)', () => {
    const root = html(`
      <p>Check Docker:</p>
      <figure class="code-block"><figcaption><span class="code-block__label">Show the Docker version</span>
      <button>Copy</button></figcaption><pre><code>docker --version</code></pre></figure>
      <pre class="rich-pre"><code>echo hi</code></pre>`);
    const text = textForReading(root);
    expect(text).toBe('Check Docker: Code example: Show the Docker version. Code example.');
    expect(text).not.toContain('docker --version');
    expect(text).not.toContain('echo');
  });

  it('spells out inline code so it is pronounced well and never ends a sentence', () => {
    expect(speakableCode('compose.yaml')).toBe('compose dot yaml');
    expect(speakableCode('--rm')).toBe('dash dash rm');
    expect(speakableCode('hello-world')).toBe('hello-world');
    expect(speakableCode('8080:80')).toBe('8080 colon 80');
    const root = html('<p>Edit <code>compose.yaml</code> then run <code>docker run --rm hello-world</code>.</p>');
    expect(readingFor(root).map((s) => s.text)).toEqual([
      'Edit compose dot yaml then run docker run dash dash rm hello-world.',
    ]);
  });

  it('lets authors say something else with data-say', () => {
    const root = html('<p>Run <abbr data-say="cube control">kubectl</abbr> now.</p>');
    expect(textForReading(root)).toBe('Run cube control now.');
  });

  it('reads Quiz Options as "Option A: …"', () => {
    const root = html(`
      <p>What does a container hold?</p>
      <label><input type="radio"><span aria-hidden="true">A</span><span><span class="visually-hidden">Option A: </span>An app and what it needs</span></label>
      <label><input type="radio"><span aria-hidden="true">B</span><span><span class="visually-hidden">Option B: </span>A whole computer</span></label>`);
    expect(readingFor(root).map((s) => s.text)).toEqual([
      'What does a container hold?',
      'Option A: An app and what it needs.',
      'Option B: A whole computer.',
    ]);
  });

  it('reads only the summary of a collapsed block, and nothing hidden inside', () => {
    const root = html(`
      <details><summary>Try it yourself</summary><p>Secret steps.</p></details>
      <p hidden>Hidden.</p>
      <details open><summary>Open</summary><p>Shown.</p></details>`);
    expect(textForReading(root)).toBe('Try it yourself. Open. Shown.');
  });

  it('reads the root even while it is hidden (the next Step of "Read whole Lesson")', () => {
    const root = html('<section id="step" hidden><p>Next Step.</p></section>');
    expect(textForReading(root.querySelector('#step')!)).toBe('Next Step.');
  });

  it('maps every sentence to the text on the page, for the highlight', () => {
    const root = html('<p>First one. Second <strong>bold</strong> one.</p>');
    const [first, second] = readingFor(root);
    expect(first!.ranges!.map((r) => r.toString()).join('')).toBe('First one.');
    expect(second!.ranges!.map((r) => r.toString()).join('')).toBe('Second bold one.');
  });
});

describe('sentence highlight (#49)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('highlights the sentence being read and clears it when reading stops', () => {
    const registry = new Map<string, { ranges: Range[] }>();
    vi.stubGlobal('CSS', { highlights: registry });
    vi.stubGlobal(
      'Highlight',
      class {
        ranges: Range[];
        constructor(...ranges: Range[]) {
          this.ranges = ranges;
        }
      },
    );
    const spoken: { onend: (() => void) | null }[] = [];
    const synth: SpeechLike = {
      speak: (u) => void spoken.push(u as unknown as { onend: null }),
      cancel: () => {},
      pause: () => {},
      resume: () => {},
      getVoices: () => [],
    };
    const reader = createReadAloud(synth, (text) => ({ text }) as unknown as SpeechSynthesisUtterance);
    const unfollow = followReading(reader);
    const root = html('<p>One. Two.</p>');
    reader.speak('p', readingFor(root));
    expect(registry.get(HIGHLIGHT_NAME)?.ranges.map((r) => r.toString())).toEqual(['One.']);
    spoken[0]!.onend?.();
    expect(registry.get(HIGHLIGHT_NAME)?.ranges.map((r) => r.toString())).toEqual(['Two.']);
    reader.stop();
    expect(registry.has(HIGHLIGHT_NAME)).toBe(false);
    unfollow();
  });

  it('does nothing where the Highlight API is missing', () => {
    vi.stubGlobal('CSS', {});
    const reader = createReadAloud(null);
    expect(() => followReading(reader)()).not.toThrow();
  });
});

describe('Lesson reader (#53, #57)', () => {
  function setUp({ autoRead = false, interacted = true, opened = true } = {}) {
    document.body.innerHTML = ['a', 'b', 'c']
      .map((id) => `<section id="step-${id}"><h2>Step ${id}</h2><p>Text ${id}.</p></section>`)
      .join('');
    const spoken: { text: string; onend: (() => void) | null }[] = [];
    const synth: SpeechLike = {
      speak: (u) => void spoken.push(u as unknown as { text: string; onend: null }),
      cancel: vi.fn(),
      pause: () => {},
      resume: () => {},
      getVoices: () => [],
    };
    const reader = createReadAloud(synth, (text) => ({ text, onend: null }) as unknown as SpeechSynthesisUtterance);
    const steps = createStepStore(opened ? { ids: ['a', 'b', 'c'], index: 0 } : undefined);
    // Stands in for LessonSteps: shows whatever Step is requested.
    steps.onRequest((index) => steps.set({ ids: steps.get().ids, index }));
    const lesson = createLessonReader(reader, steps, {
      autoRead: () => autoRead,
      interacted: () => interacted,
      element: (id) => document.getElementById(id),
    });
    const unwatch = lesson.watchSteps();
    const finishStep = () => {
      // Each Step is two sentences: its heading and its text.
      spoken.at(-1)!.onend?.();
    };
    return { reader, steps, lesson, spoken, unwatch, finishStep, synth };
  }

  it('"Read whole Lesson" reads Step by Step, moving the Steps (and Scene) on in sync', () => {
    const { reader, steps, lesson, spoken, finishStep } = setUp();
    lesson.readWholeLesson();
    expect(reader.get().owner).toBe(WHOLE_LESSON);
    expect(spoken.map((u) => u.text)).toEqual(['Step a.']);
    finishStep();
    finishStep();
    expect(steps.get().index).toBe(1);
    expect(reader.get().owner).toBe(WHOLE_LESSON);
    expect(spoken.at(-1)!.text).toBe('Step b.');
    finishStep();
    finishStep();
    finishStep();
    finishStep();
    expect(steps.get().index).toBe(2);
    expect(reader.get().status).toBe('idle');
  });

  it('stops when the Learner moves to another Step themselves', () => {
    const { reader, steps, lesson } = setUp();
    lesson.readWholeLesson();
    steps.set({ ids: steps.get().ids, index: 2 });
    expect(reader.get().status).toBe('idle');
  });

  it('auto-reads each Step on arrival, but only after an interaction (#57)', () => {
    const quiet = setUp({ autoRead: true, interacted: false });
    quiet.steps.set({ ids: quiet.steps.get().ids, index: 1 });
    expect(quiet.spoken).toHaveLength(0);
    quiet.unwatch();

    const { reader, steps, spoken } = setUp({ autoRead: true, interacted: true });
    steps.set({ ids: steps.get().ids, index: 1 });
    expect(reader.get().owner).toBe('step-b');
    expect(spoken.map((u) => u.text)).toEqual(['Step b.']);
  });

  it('never reads the Step the page opens on, even when the reader starts watching first (#57)', () => {
    // On a slow machine the Read Aloud island can hydrate before the Step navigation has opened the addressed Step.
    const { reader, steps, spoken } = setUp({ autoRead: true, interacted: true, opened: false });
    steps.set({ ids: ['a', 'b', 'c'], index: 1 });
    expect(reader.get().status).toBe('idle');
    expect(spoken).toHaveLength(0);
    steps.set({ ids: steps.get().ids, index: 2 });
    expect(reader.get().owner).toBe('step-c');
  });

  it('without auto-read, moving Step only stops what was being read', () => {
    const { reader, steps, spoken } = setUp({ autoRead: false });
    reader.speak('step-a', 'Hello.');
    steps.set({ ids: steps.get().ids, index: 1 });
    expect(reader.get().status).toBe('idle');
    expect(spoken).toHaveLength(1);
  });
});
