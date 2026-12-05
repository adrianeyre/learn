import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './installing-upgrading-releases.meta';

/**
 * Helm & GitOps · Installing & Upgrading Releases — a violet chart box on the left, a slate release platform in the
 * middle with teal Pods, and a stack of revision cards on the right: yellow when superseded, orange when deployed,
 * pink for the failed upgrade.
 */

const ORDER = [
  'install-a-release',
  'check-a-release',
  'upgrade-the-chart',
  'upgrade-values',
  'read-history',
  'roll-back',
  'safer-upgrades',
  'how-it-fits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const STACK_X = 3.2;
const CARD_H = 0.16;
const CARD_GAP = 0.2;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const installed = reached(stepId, 'install-a-release');
  const upgraded = reached(stepId, 'upgrade-the-chart');
  const valuesChanged = reached(stepId, 'upgrade-values');
  const rolledBack = reached(stepId, 'roll-back');

  // How many revisions exist at this Step: 1 after install, 2 after the chart upgrade, 4 after the value
  // upgrades, 6 after the failed upgrade and the rollback.
  let revisions = 0;
  if (installed) revisions = 1;
  if (upgraded) revisions = 2;
  if (valuesChanged) revisions = 4;
  if (rolledBack) revisions = 6;

  function cardColour(index: number): string {
    if (index === 4) return palette.pink;
    return index === revisions - 1 ? palette.orange : palette.yellow;
  }
  function cardHighlighted(index: number): boolean {
    if (index === 4) return highlight.has('failed') || highlight.has('revisions');
    if (index === 5) return highlight.has('rollback') || highlight.has('revisions');
    return highlight.has('revisions');
  }

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The chart: a violet box with a yellow version tag that grows taller when the chart is upgraded */}
      <Block
        position={[-3.4, installed ? 0.5 : HIDDEN_Y, 0]}
        size={[1.4, 1, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('chart')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2.6, installed ? (upgraded ? 1.05 : 0.85) : HIDDEN_Y, 0.55]}
        size={[0.3, upgraded ? 0.5 : 0.3, 0.06]}
        color={palette.yellow}
        highlighted={highlight.has('chart')}
        reducedMotion={reducedMotion}
      />

      {/* The release menu-board: a platform with one Pod, then two */}
      <Block
        position={[0, installed ? 0.1 : HIDDEN_Y, 0]}
        size={[2.6, 0.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('release')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.5, installed ? 0.5 : HIDDEN_Y, 0]}
        size={[0.6, 0.6, 0.6]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.5, valuesChanged ? 0.5 : HIDDEN_Y, 0]}
        size={[0.6, 0.6, 0.6]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />

      {/* Revisions: one card per install, upgrade or rollback, the newest on top */}
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <Block
          key={`revision-${index}`}
          position={[STACK_X, index < revisions ? 0.1 + index * CARD_GAP : HIDDEN_Y, 0]}
          size={[1.2, CARD_H, 1]}
          color={cardColour(index)}
          highlighted={cardHighlighted(index)}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
