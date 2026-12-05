import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './rollbacks-drift.meta';

/**
 * Helm & GitOps · Rollbacks & Drift — a teal Git block with a stack of slate commit cards, a pink bad commit and a
 * teal revert commit; an orange Argo CD block with a pink "stuck sync" block; dev and prod platforms whose Pods turn
 * pink when something is wrong; two extra pink Pods on prod for drift; and a violet stack of Helm revisions.
 */

const ORDER = [
  'two-kinds-of-trouble',
  'bad-release',
  'roll-back-with-git',
  'stuck-sync',
  'what-is-drift',
  'detect-and-heal-drift',
  'helm-rollback-or-git-revert',
  'how-it-fits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const GIT_Z = -2.2;
const PLATFORM_Z = 2.2;
const DEV_X = -2.6;
const PROD_X = 2.6;
const CARD_HEIGHT = 0.16;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const badCommit = reached(stepId, 'bad-release');
  const reverted = reached(stepId, 'roll-back-with-git');
  const unstuck = reached(stepId, 'stuck-sync');
  const devBroken = badCommit && !unstuck;
  const drifted = reached(stepId, 'what-is-drift') && !reached(stepId, 'detect-and-heal-drift');
  const helm = reached(stepId, 'helm-rollback-or-git-revert');
  const stackTop = 0.6 + 3 * CARD_HEIGHT;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Git: a stack of commits, then the bad release and its revert on top */}
      <Block
        position={[0, 0.25, GIT_Z]}
        size={[2.4, 0.5, 1.4]}
        color={palette.teal}
        highlighted={highlight.has('git')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((card) => (
        <Block
          key={`commit-${card}`}
          position={[0, 0.58 + card * CARD_HEIGHT, GIT_Z]}
          size={[1.4, 0.12, 1]}
          color={palette.slate}
          highlighted={highlight.has('git')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[0, badCommit ? stackTop : HIDDEN_Y, GIT_Z]}
        size={[1.4, 0.12, 1]}
        color={palette.pink}
        highlighted={highlight.has('bad-commit')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, reverted ? stackTop + CARD_HEIGHT : HIDDEN_Y, GIT_Z]}
        size={[1.4, 0.12, 1]}
        color={palette.teal}
        highlighted={highlight.has('revert-commit')}
        reducedMotion={reducedMotion}
      />

      {/* Helm's own revisions: faded, because Argo CD makes no Helm release */}
      {[0, 1, 2].map((card) => (
        <Block
          key={`helm-${card}`}
          position={[-3.4, helm ? 0.1 + card * 0.2 : HIDDEN_Y, GIT_Z]}
          size={[0.9, 0.14, 0.9]}
          color={palette.violet}
          opacity={0.45}
          highlighted={highlight.has('helm')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Argo CD, and the sync that got stuck on the bad commit */}
      <Block
        position={[0, 0.4, 0]}
        size={[1.4, 0.8, 1]}
        color={palette.orange}
        highlighted={highlight.has('argo')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, reverted && !unstuck ? 1.05 : HIDDEN_Y, 0]}
        size={[0.7, 0.5, 0.7]}
        color={palette.pink}
        highlighted={highlight.has('stuck')}
        reducedMotion={reducedMotion}
      />

      {/* dev: one Pod, pink while the bad release is deployed */}
      <Block
        position={[DEV_X, 0.1, PLATFORM_Z]}
        size={[2.4, 0.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('dev')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[DEV_X, 0.5, PLATFORM_Z]}
        size={[0.6, 0.6, 0.6]}
        color={devBroken ? palette.pink : palette.teal}
        highlighted={highlight.has('dev')}
        reducedMotion={reducedMotion}
      />

      {/* prod: three Pods, and two more while it has drifted */}
      <Block
        position={[PROD_X, 0.1, PLATFORM_Z]}
        size={[3.8, 0.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('prod')}
        reducedMotion={reducedMotion}
      />
      {[-0.7, 0, 0.7].map((offset) => (
        <Block
          key={`prod-pod-${offset}`}
          position={[PROD_X - 0.7 + offset, 0.5, PLATFORM_Z]}
          size={[0.5, 0.5, 0.5]}
          color={palette.teal}
          highlighted={highlight.has('prod')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[0, 0.7].map((offset) => (
        <Block
          key={`drift-pod-${offset}`}
          position={[PROD_X + 0.7 + offset, drifted ? 0.5 : HIDDEN_Y, PLATFORM_Z]}
          size={[0.5, 0.5, 0.5]}
          color={palette.pink}
          highlighted={highlight.has('drift')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
