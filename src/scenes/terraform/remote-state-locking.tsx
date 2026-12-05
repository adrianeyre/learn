import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './remote-state-locking.meta';

/**
 * Terraform · Remote State & Locking — your laptop on the left and Sam's on the right, each with its own state
 * sheet. A password tag lands on your sheet; then a shared database (later an S3 bucket) takes the state, the
 * password moves into a folder on your laptop, and a padlock on the database holds your plan back while Sam applies.
 */

const YOU: Vec3 = [-3.6, 0, 1];
const SAM: Vec3 = [3.6, 0, 1];
const STORE: Vec3 = [0, 0, -1.6];

const LOCAL = new Set(['why-local-state-breaks', 'secrets-in-state']);
const SHARED = new Set(['a-remote-backend', 'keep-secrets-out', 'locking', 's3-backend']);
const SECRET_ON_YOUR_STATE = new Set(['secrets-in-state']);
const SECRET_IN_SHARED = new Set(['a-remote-backend']);
const SECRET_IN_FOLDER = new Set(['keep-secrets-out', 'locking', 's3-backend']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const local = stepId !== null && LOCAL.has(stepId);
  const shared = stepId !== null && SHARED.has(stepId);
  const bucket = stepId === 's3-backend';
  const database = shared && !bucket;
  const locked = stepId === 'locking' || bucket;

  // The password tag: hidden, on your state sheet, in the shared state, or in the secrets folder on your laptop.
  const secret: Vec3 =
    stepId !== null && SECRET_ON_YOUR_STATE.has(stepId)
      ? [YOU[0], 1.45, YOU[2]]
      : stepId !== null && SECRET_IN_SHARED.has(stepId)
        ? [STORE[0], 1.95, STORE[2]]
        : stepId !== null && SECRET_IN_FOLDER.has(stepId)
          ? [YOU[0] - 0.7, 1.05, YOU[2] + 0.6]
          : [YOU[0], -1, YOU[2]];

  // Your plan, heading for the shared state: stopped short while Sam holds the lock.
  const request: Vec3 = stepId === 'locking' ? [-1.6, 0.9, -0.4] : [YOU[0], -1, YOU[2]];

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The two laptops */}
      <Block
        position={[YOU[0], 0.4, YOU[2]]}
        size={[2, 0.8, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('your-laptop')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SAM[0], 0.4, SAM[2]]}
        size={[2, 0.8, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('sams-laptop')}
        reducedMotion={reducedMotion}
      />

      {/* A state sheet on each laptop: Sam's is shorter, because it's out of date */}
      <Block
        position={[YOU[0], local ? 1.05 : -1, YOU[2]]}
        size={[1.2, 0.3, 1]}
        color={palette.yellow}
        highlighted={highlight.has('your-state')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SAM[0], local ? 1.0 : -1, SAM[2]]}
        size={[1.2, 0.2, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('sams-state')}
        reducedMotion={reducedMotion}
      />

      {/* The shared store: a database, swapped for an S3 bucket on AWS */}
      <Block
        position={[STORE[0], database ? 0.7 : -2, STORE[2]]}
        size={[2, 1.4, 1.6]}
        color={palette.teal}
        highlighted={highlight.has('database')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[STORE[0], bucket ? 0.6 : -2, STORE[2]]}
        size={[2.2, 1.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('bucket')}
        reducedMotion={reducedMotion}
      />
      {/* The one shared state */}
      <Block
        position={[STORE[0], shared ? 1.6 : -1, STORE[2]]}
        size={[1.2, 0.3, 1]}
        color={palette.yellow}
        highlighted={highlight.has('shared-state')}
        reducedMotion={reducedMotion}
      />

      {/* The lock: a padlock on the database, or a lock file beside the state in the bucket */}
      <Block
        position={[STORE[0] + 0.9, stepId === 'locking' ? 1.7 : -1, STORE[2] + 0.9]}
        size={[0.5, 0.5, 0.3]}
        color={palette.orange}
        highlighted={highlight.has('lock')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[STORE[0] + 0.9, bucket && locked ? 1.55 : -1, STORE[2]]}
        size={[0.4, 0.2, 0.4]}
        color={palette.orange}
        highlighted={highlight.has('lock-file')}
        reducedMotion={reducedMotion}
      />

      {/* The secrets folder on your laptop, and the password tag */}
      <Block
        position={[YOU[0] - 0.7, stepId !== null && SECRET_IN_FOLDER.has(stepId) ? 0.88 : -1, YOU[2] + 0.6]}
        size={[0.7, 0.12, 0.5]}
        color="#fff7ea"
        highlighted={highlight.has('secrets-folder')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={secret}
        size={[0.4, 0.2, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('secret')}
        reducedMotion={reducedMotion}
      />

      {/* Your plan, held back by the lock */}
      <Block
        position={request}
        size={[0.4, 0.4, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('your-request')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
