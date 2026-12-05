import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './secrets-and-configuration.meta';

/**
 * Secure Coding · Secrets & Configuration — a key leaving the code. The signing key sits in tokens.py, with a copy in
 * the first commit of the Git history and another in an attacker's hand. It moves into the environment box beside
 * the café, then a new key replaces it and the old copies turn grey (rotation). A secret-scanning gate stops a stray
 * key before the history, and finally a lid closes the environment box with a secret manager behind it.
 */

const ORDER = [
  'what-is-a-secret',
  'find-the-key',
  'move-it-to-the-environment',
  'rotate-the-key',
  'scan-before-you-commit',
  'configuration-done-well',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const HISTORY_Z = -2.2;
const FIRST_COMMIT = -5.2;
const COMMITS = [FIRST_COMMIT, -4.2, -3.2, -2.2, -1.2];
const KEY_SIZE: Vec3 = [0.42, 0.16, 0.22];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const found = reached(stepId, 'find-the-key');
  const moved = reached(stepId, 'move-it-to-the-environment');
  const rotated = reached(stepId, 'rotate-the-key');
  const scanning = reached(stepId, 'scan-before-you-commit');
  const managed = stepId === 'configuration-done-well';

  const key: Vec3 = moved ? [3.2, 0.7, -1.2] : [0, 0.4, 0.5];
  const oldKeyColour = rotated ? palette.slate : palette.yellow;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The Git history: one grey block per commit, joined by a line */}
      <Block
        position={[-2.7, 0.04, HISTORY_Z]}
        size={[6, 0.08, 0.14]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {COMMITS.map((x) => (
        <Block
          key={`commit-${x}`}
          position={[x, 0.3, HISTORY_Z]}
          size={[0.6, 0.6, 0.6]}
          color={palette.slate}
          highlighted={highlight.has('history')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The commit that moves the key out of the code */}
      <Block
        position={moved ? [-0.2, 0.3, HISTORY_Z] : [-0.2, HIDDEN_Y, HISTORY_Z]}
        size={[0.6, 0.6, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('new-commit')}
        reducedMotion={reducedMotion}
      />

      {/* The copy of the key in the first commit, there from the start */}
      <Block
        position={[FIRST_COMMIT, 0.7, HISTORY_Z]}
        size={KEY_SIZE}
        color={oldKeyColour}
        highlighted={highlight.has('history-key')}
        reducedMotion={reducedMotion}
      />

      {/* tokens.py: a flat purple slab */}
      <Block
        position={[0, 0.15, 0.5]}
        size={[1.6, 0.3, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('code')}
        reducedMotion={reducedMotion}
      />

      {/* The signing key: in the code, then in the environment (a new one once rotated) */}
      <Block
        position={key}
        size={rotated ? [0.5, 0.18, 0.26] : KEY_SIZE}
        color={palette.yellow}
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />

      {/* The attacker, with a copy of the old key */}
      <Block
        position={found ? [-4.5, 0.45, 2.2] : [-4.5, HIDDEN_Y, 2.2]}
        size={[0.5, 0.9, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('attacker')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={found ? [-4.5, 1.12, 2.2] : [-4.5, HIDDEN_Y, 2.2]}
        size={[0.36, 0.36, 0.36]}
        color={palette.pink}
        highlighted={highlight.has('attacker')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={found ? [-4.05, 0.7, 2.2] : [-4.05, HIDDEN_Y, 2.2]}
        size={KEY_SIZE}
        color={oldKeyColour}
        highlighted={highlight.has('attacker-key')}
        reducedMotion={reducedMotion}
      />

      {/* The environment box beside the café, and its lid */}
      <Block
        position={[3.2, 0.3, -1.2]}
        size={[1.1, 0.6, 1.1]}
        color={palette.teal}
        highlighted={highlight.has('environment')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={managed ? [3.2, 0.9, -1.2] : [3.2, HIDDEN_Y, -1.2]}
        size={[1.2, 0.12, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('lid')}
        reducedMotion={reducedMotion}
      />

      {/* The café's API */}
      <Block
        position={[4.6, 0.7, 1]}
        size={[1.4, 1.4, 2]}
        color={palette.violet}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {/* The secret-scanning gate between the code and the history, and the stray key it stops */}
      <Block
        position={[0, scanning ? 0.5 : HIDDEN_Y, -1.2]}
        size={[2.2, 1, 0.2]}
        color={palette.orange}
        highlighted={highlight.has('scanner')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={scanning && !managed ? [0, 0.45, -0.75] : [0, HIDDEN_Y, -0.75]}
        size={KEY_SIZE}
        color={palette.pink}
        highlighted={highlight.has('stray-key')}
        reducedMotion={reducedMotion}
      />

      {/* A secret manager behind the environment box */}
      <Block
        position={managed ? [4.8, 0.9, -3] : [4.8, HIDDEN_Y, -3]}
        size={[1.6, 1.8, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('vault')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
