import { OVERVIEW_STEP } from '../lesson/step-store.ts';
import { KEY_POINTS } from './settings.ts';
import type { ChallengeData, CourseVideoScriptData, LabData, VideoScriptData } from '../content/schemas';

/** A video's transcript, made from its narration script, with each command typed in it (ADR 0026). */
export interface TranscriptSection {
  heading: string;
  parts: ({ say: string } | { command: string })[];
}

/** As the site calls it, above each clip. */
const CLIP_TITLE = 'How it fits together';

/** The transcript of a Course overview video. */
export const courseTranscriptOf = (script: CourseVideoScriptData, title: string): TranscriptSection[] => [
  { heading: title, parts: [{ say: script.opening }] },
  { heading: 'About this Course', parts: script.cues.map(({ say }) => ({ say })) },
  { heading: 'To finish', parts: [{ say: script.closing }] },
];

export function transcriptOf(
  script: VideoScriptData,
  lesson: {
    title: string;
    steps: readonly { id: string; title: string }[];
    labs: readonly LabData[];
    challenges: readonly Pick<ChallengeData, 'id' | 'title'>[];
    /** The caption of each shot of the Lesson's 3D clip. */
    clip: readonly string[];
  },
): TranscriptSection[] {
  const pageTitle = (id: string) => {
    if (id === OVERVIEW_STEP.id) return OVERVIEW_STEP.title;
    if (id === KEY_POINTS) return 'Key Points';
    return lesson.steps.find((s) => s.id === id)?.title ?? id;
  };
  return [
    { heading: lesson.title, parts: [{ say: script.opening }] },
    ...script.scenes.map((scene): TranscriptSection => {
      if ('page' in scene) {
        return { heading: pageTitle(scene.page), parts: scene.cues.map(({ say }) => ({ say })) };
      }
      if ('clip' in scene) return { heading: CLIP_TITLE, parts: lesson.clip.map((say) => ({ say })) };
      if ('challenge' in scene) {
        const title = lesson.challenges.find((c) => c.id === scene.challenge)?.title ?? scene.challenge;
        const { choices = [], ending } = scene.walkthrough ?? {};
        return {
          heading: `Challenge: ${title}`,
          parts: [
            { say: scene.say },
            ...choices.flatMap(({ before, after }) => [{ say: before }, { say: after }]),
            ...(ending ? [{ say: ending }] : []),
          ],
        };
      }
      const lab = lesson.labs.find((l) => l.id === scene.lab);
      return {
        heading: `Terminal Lab: ${lab?.title ?? scene.lab}`,
        parts: [
          { say: scene.intro },
          ...scene.steps.flatMap((step, i) => [
            { say: step.before },
            { command: lab?.steps[i]?.accept[0] ?? '' },
            { say: step.after },
          ]),
        ],
      };
    }),
    { heading: 'To finish', parts: [{ say: script.closing }] },
  ];
}
