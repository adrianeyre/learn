import { stepStore } from '../lesson/step-store';
import type { StepStore } from '../lesson/step-store';
import { progressStore } from '../progress/store';
import { effectsFor } from '../preferences/effects';
import { readingFor } from './reading';
import { hasInteracted, readAloud } from './service';
import type { ReadAloud, VoiceSettings } from './service';

/**
 * Read Aloud on a Lesson page (PRD §7, §8.4):
 * - "Read whole Lesson" reads Step by Step, moving the Step navigation (and so
 *   the Scene) on as each Step finishes;
 * - moving to another Step stops reading, unless "Read whole Lesson" moved it;
 * - with auto-read on (the default for Listening), each Step is read when the
 *   Learner arrives at it, but never before they have interacted with the page.
 */

export const WHOLE_LESSON = 'whole-lesson';

/** The Learner's speed and voice, read before every sentence. */
export function voiceSettings(): VoiceSettings {
  const { rate, voice } = progressStore().get().preferences.readAloud;
  return { rate, voice };
}

export const stepOwner = (id: string) => `step-${id}`;

export interface LessonReader {
  /** Reads every Step from `from` (default: the first) to the end. */
  readWholeLesson(from?: number): void;
  /** Follows Step changes. Returns an unsubscribe. */
  watchSteps(): () => void;
}

export function createLessonReader(
  reader: ReadAloud,
  steps: StepStore,
  options: { autoRead: () => boolean; interacted: () => boolean; element: (id: string) => Element | null },
): LessonReader {
  /** The Step "Read whole Lesson" asked for, so its own move doesn't stop it. */
  let expected: number | null = null;

  const readStep = (index: number) => {
    const { ids } = steps.get();
    const id = ids[index];
    const element = id === undefined ? null : options.element(`step-${id}`);
    // The practise page (Challenges and Quiz) comes after the Steps; "Read whole Lesson" ends before it.
    if (!element || element.hasAttribute('data-practise')) {
      expected = null;
      return;
    }
    expected = index;
    if (steps.get().index !== index) steps.request(index);
    reader.speak(WHOLE_LESSON, readingFor(element), {
      settings: voiceSettings,
      onDone: () => readStep(index + 1),
    });
  };

  return {
    readWholeLesson(from = 0) {
      readStep(from);
    },
    watchSteps() {
      let last = steps.get().index;
      let opened = steps.get().ids.length > 0;
      return steps.subscribe(() => {
        const { index, ids } = steps.get();
        // The Step navigation's first Step (the one the address names) is the page opening, not the Learner moving:
        // never read it out, whichever island hydrated first.
        if (!opened) {
          opened = ids.length > 0;
          last = index;
          return;
        }
        if (index === last) return;
        last = index;
        const { owner } = reader.get();
        if (owner === WHOLE_LESSON && index === expected) return;
        expected = null;
        const id = ids[index];
        const element = id === undefined ? null : options.element(`step-${id}`);
        if (element && !element.hasAttribute('data-practise') && options.autoRead() && options.interacted()) {
          reader.speak(stepOwner(id!), readingFor(element), { settings: voiceSettings });
        } else if (owner !== null) {
          reader.stop();
        }
      });
    },
  };
}

let shared: LessonReader | undefined;

/** The page's Lesson reader. */
export function lessonReader(): LessonReader {
  shared ??= createLessonReader(readAloud(), stepStore, {
    autoRead: () => effectsFor(progressStore().get().preferences).autoRead,
    interacted: hasInteracted,
    element: (id) => document.getElementById(id),
  });
  return shared;
}
