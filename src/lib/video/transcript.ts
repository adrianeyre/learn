import { OVERVIEW_STEP } from '../lesson/step-store.ts';
import { KEY_POINTS } from './settings.ts';
import type { LabData, VideoScriptData } from '../content/schemas';

/** A video's transcript, made from its narration script, with each command typed in it (ADR 0026). */
export interface TranscriptSection {
  heading: string;
  parts: ({ say: string } | { command: string })[];
}

export function transcriptOf(
  script: VideoScriptData,
  lesson: { title: string; steps: readonly { id: string; title: string }[]; labs: readonly LabData[] },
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
