import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './building-pushing-a-docker-image.meta';

/**
 * CI/CD with GitHub Actions · Building & Pushing a Docker Image — teal Lint and Test blocks stand before a slate
 * runner, where a violet image is built and tagged (yellow SHA tag, teal latest tag). A pink key and an orange gate
 * stand before a tall slate ghcr.io shelf; when the gate opens the image lands on the shelf, and a laptop in front
 * pulls a copy back.
 */

const ORDER = [
  'why-build-in-ci',
  'the-image-job',
  'tag-with-the-sha',
  'github-container-registry',
  'github-token',
  'push-only-from-main',
  'push-and-watch',
  'pull-the-image',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const CHECKS_X = -4.8;
const RUNNER_X = -1.4;
const SHELF_X = 4.2;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const checksShown = reached(stepId, 'why-build-in-ci');
  const imageShown = reached(stepId, 'the-image-job');
  const tagsShown = reached(stepId, 'tag-with-the-sha');
  const shelfShown = reached(stepId, 'github-container-registry');
  const keyShown = reached(stepId, 'github-token');
  const gateShown = reached(stepId, 'push-only-from-main');
  const pushed = reached(stepId, 'push-and-watch');
  const pulled = reached(stepId, 'pull-the-image');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Lint and Test: the checks the image job needs */}
      {[0, 1].map((i) => (
        <Block
          key={`check-${i}`}
          position={[CHECKS_X, checksShown ? 0.45 + i * 0.75 : HIDDEN_Y, 0]}
          size={[1.2, 0.6, 1]}
          color={palette.teal}
          highlighted={highlight.has('checks')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The runner and the image built on it */}
      <Block
        position={[RUNNER_X, imageShown ? 0.12 : HIDDEN_Y, 0]}
        size={[2.6, 0.24, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('runner')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[RUNNER_X, imageShown ? 0.85 : HIDDEN_Y, 0]}
        size={[1.4, 1.2, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('image')}
        reducedMotion={reducedMotion}
      />
      {/* The SHA tag (never moves) and the latest tag (moves) */}
      <Block
        position={[RUNNER_X - 0.35, tagsShown ? 1.1 : HIDDEN_Y, 0.68]}
        size={[0.5, 0.3, 0.06]}
        color={palette.yellow}
        highlighted={highlight.has('sha-tag')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[RUNNER_X + 0.35, tagsShown ? 1.1 : HIDDEN_Y, 0.68]}
        size={[0.5, 0.3, 0.06]}
        color={palette.teal}
        highlighted={highlight.has('latest-tag')}
        reducedMotion={reducedMotion}
      />

      {/* GITHUB_TOKEN: the key */}
      <Block
        position={[0.9, keyShown ? 1.2 : HIDDEN_Y, 0]}
        size={[0.7, 0.25, 0.25]}
        color={palette.pink}
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />
      {/* The gate: only a push to main opens it (it sinks out of the way) */}
      <Block
        position={[2.2, gateShown ? (pushed ? 0.15 : 0.9) : HIDDEN_Y, 0]}
        size={[0.2, pushed ? 0.3 : 1.8, 1.8]}
        color={palette.orange}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* ghcr.io: a tall shelf, and the image once it's pushed */}
      <Block
        position={[SHELF_X, shelfShown ? 1.5 : HIDDEN_Y - 1, -0.6]}
        size={[2.4, 3, 0.3]}
        color={palette.slate}
        highlighted={highlight.has('registry')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SHELF_X, shelfShown ? 1.4 : HIDDEN_Y, 0]}
        size={[2.4, 0.15, 1]}
        color={palette.floor}
        highlighted={highlight.has('registry')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SHELF_X, pushed ? 1.95 : HIDDEN_Y, 0]}
        size={[0.9, 0.8, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('pushed')}
        reducedMotion={reducedMotion}
      />

      {/* The laptop that pulls the image back */}
      <Block
        position={[SHELF_X, pulled ? 0.1 : HIDDEN_Y, 2]}
        size={[1.6, 0.12, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SHELF_X, pulled ? 0.45 : HIDDEN_Y, 2]}
        size={[0.6, 0.55, 0.55]}
        color={palette.violet}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
