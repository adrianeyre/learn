import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './artifacts-reusable-workflows.meta';

/**
 * CI/CD with GitHub Actions · Artifacts & Reusable Workflows — a yellow artifact tray floats above a row of slate
 * runners. Lint and three Test runners sit inside a violet Checks frame and send yellow reports up; the image runner
 * sends an orange bundle up and the push runner takes it down. The runners that set up Python carry a teal
 * setup-cafe block, and a laptop in front receives one report.
 */

const ORDER = [
  'jobs-dont-share-files',
  'upload-test-results',
  'pass-the-image',
  'reusable-workflows',
  'composite-actions',
  'which-to-reuse',
  'push-and-watch',
  'download-artifacts',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const TRAY_Y = 3.2;

/** The runners, left to right: Lint, three Tests (inside Checks), the smoke test, the image job and the push job. */
const RUNNERS = [
  { id: 'lint', x: -5.4 },
  { id: 'test-313', x: -4 },
  { id: 'test-314', x: -2.6 },
  { id: 'test-315', x: -1.2 },
  { id: 'smoke', x: 0.3 },
  { id: 'image', x: 1.8 },
  { id: 'push', x: 4.4 },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = reached(stepId, 'jobs-dont-share-files');
  const reportsUp = reached(stepId, 'upload-test-results');
  const bundleUp = reached(stepId, 'pass-the-image');
  const frameShown = reached(stepId, 'reusable-workflows');
  const setupShown = reached(stepId, 'composite-actions');
  const green = reached(stepId, 'push-and-watch');
  const downloaded = reached(stepId, 'download-artifacts');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The run's artifact store */}
      <Block
        position={[0, shown ? TRAY_Y : HIDDEN_Y - 2, -0.8]}
        size={[5, 0.2, 1.4]}
        color={palette.yellow}
        highlighted={highlight.has('tray')}
        reducedMotion={reducedMotion}
      />

      {/* The reusable workflow: a violet frame under Lint and the Tests */}
      <Block
        position={[-3.3, frameShown ? 0.05 : HIDDEN_Y, 0]}
        size={[5.6, 0.1, 2.2]}
        color={palette.violet}
        highlighted={highlight.has('frame')}
        reducedMotion={reducedMotion}
      />

      {RUNNERS.map((r) => (
        <group key={r.id}>
          <Block
            position={[r.x, shown ? 0.25 : HIDDEN_Y, 0]}
            size={[1.2, 0.24, 1.4]}
            color={green ? palette.teal : palette.slate}
            highlighted={
              highlight.has('runners') ||
              (r.id === 'image' && highlight.has('image-runner')) ||
              (r.id === 'push' && highlight.has('push-runner'))
            }
            reducedMotion={reducedMotion}
          />
          {/* setup-cafe, the composite action, on every runner that sets up Python */}
          {r.id !== 'push' && r.id !== 'image' ? (
            <Block
              position={[r.x, setupShown ? 0.55 : HIDDEN_Y, 0]}
              size={[0.6, 0.36, 0.6]}
              color={palette.teal}
              highlighted={highlight.has('setup')}
              reducedMotion={reducedMotion}
            />
          ) : null}
        </group>
      ))}

      {/* The three test reports, in the tray */}
      {[-1.4, -0.8, -0.2].map((x, i) => (
        <Block
          key={`report-${i}`}
          position={[x, reportsUp ? TRAY_Y + 0.3 : HIDDEN_Y, -0.8]}
          size={[0.45, 0.4, 0.5]}
          color={palette.floor}
          highlighted={highlight.has('reports')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The saved image: in the tray, and loaded on the push runner */}
      <Block
        position={[1.3, bundleUp ? TRAY_Y + 0.35 : HIDDEN_Y, -0.8]}
        size={[0.9, 0.5, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('bundle')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.4, bundleUp ? 0.7 : HIDDEN_Y, 0]}
        size={[0.8, 0.55, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('bundle')}
        reducedMotion={reducedMotion}
      />

      {/* The laptop, with the downloaded report */}
      <Block
        position={[0, downloaded ? 0.1 : HIDDEN_Y, 2.4]}
        size={[1.8, 0.12, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, downloaded ? 0.4 : HIDDEN_Y, 2.4]}
        size={[0.45, 0.4, 0.5]}
        color={palette.floor}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
