import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './pull-requests-and-collaboration.meta';

/**
 * Git · Pull Requests & Collaboration Workflows — your computer (a small grey
 * platform) and the remote (a wide purple one). A feature commit is made on
 * your computer, slides onto the remote, gains a Pull Request card, reviewers
 * and a check light, and is merged into main with a merge commit.
 */

const ORDER = [
  'why-pull-requests',
  'feature-branch',
  'push-the-branch',
  'open-a-pull-request',
  'review-and-checks',
  'merge-the-pull-request',
  'tidy-up',
] as const;

/** Position of the Step in the Lesson, or -1 before any Step is active. */
function stage(stepId: string | null): number {
  return ORDER.indexOf(stepId as (typeof ORDER)[number]);
}

const MAIN_Z = 0.8;
const BRANCH_Z = -0.8;
const MAIN_X = [-2, -0.6] as const;
const FEATURE_X = [1, 2.2] as const;
const MERGE_X = 3.6;
const LAPTOP: Vec3 = [-4, 0.05, 2.4];
const CUBE: Vec3 = [0.6, 0.6, 0.6];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const s = stage(stepId);
  const at = (id: (typeof ORDER)[number]) => s === ORDER.indexOf(id);
  const onLaptop = at('feature-branch');
  const showFeature = s >= 0;
  const showFix = s >= ORDER.indexOf('review-and-checks');
  const showCard = at('why-pull-requests') || (s >= ORDER.indexOf('open-a-pull-request') && !at('tidy-up'));
  const showReview = at('review-and-checks') || at('merge-the-pull-request');
  const merged = s >= ORDER.indexOf('merge-the-pull-request');
  const showFlag = s >= 0 && !at('tidy-up');
  const tipX = showFix ? FEATURE_X[1] : FEATURE_X[0];
  const featureLit = highlight.has('feature');

  const flagBase: Vec3 = onLaptop ? [LAPTOP[0] + 0.6, 0.4, LAPTOP[2]] : [tipX, 0.4, BRANCH_Z];

  return (
    <>
      <Lights />
      <Floor />
      {/* Your computer */}
      <Block
        position={LAPTOP}
        size={[2.6, 0.1, 1.6]}
        color={palette.slate}
        opacity={0.6}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LAPTOP[0] - 0.6, 0.4, LAPTOP[2]]}
        size={CUBE}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      {at('tidy-up') ? (
        <Block
          position={[LAPTOP[0] + 0.6, 0.4, LAPTOP[2]]}
          size={CUBE}
          color={palette.violet}
          highlighted={highlight.has('laptop')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The remote, origin, standing in for GitHub */}
      <Block
        position={[1, 0.05, -0.2]}
        size={[7.5, 0.1, 3.4]}
        color={palette.violet}
        opacity={0.35}
        highlighted={highlight.has('remote')}
        reducedMotion={reducedMotion}
      />
      {/* main: a line of commits, ending in a merge commit once merged */}
      <Block
        position={[merged ? (MAIN_X[0] + MERGE_X) / 2 : (MAIN_X[0] + MAIN_X[1]) / 2, 0.4, MAIN_Z]}
        size={[merged ? MERGE_X - MAIN_X[0] : MAIN_X[1] - MAIN_X[0], 0.08, 0.08]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {MAIN_X.map((x) => (
        <Block
          key={`main-${x}`}
          position={[x, 0.4, MAIN_Z]}
          size={CUBE}
          color={palette.slate}
          highlighted={highlight.has('main')}
          reducedMotion={reducedMotion}
        />
      ))}
      {merged ? (
        <Block
          position={[MERGE_X, 0.4, MAIN_Z]}
          size={CUBE}
          color={palette.violet}
          highlighted={highlight.has('merge')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The feature branch: its line, its commits and its flag */}
      {showFeature && !onLaptop ? (
        <>
          <Block
            position={[MAIN_X[1], 0.4, 0]}
            size={[0.08, 0.08, MAIN_Z - BRANCH_Z]}
            color={palette.orange}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[(MAIN_X[1] + (merged ? MERGE_X : tipX)) / 2, 0.4, BRANCH_Z]}
            size={[(merged ? MERGE_X : tipX) - MAIN_X[1], 0.08, 0.08]}
            color={palette.orange}
            reducedMotion={reducedMotion}
          />
          {merged ? (
            <Block
              position={[MERGE_X, 0.4, 0]}
              size={[0.08, 0.08, MAIN_Z - BRANCH_Z]}
              color={palette.orange}
              reducedMotion={reducedMotion}
            />
          ) : null}
        </>
      ) : null}
      {showFeature ? (
        <Block
          position={onLaptop ? [LAPTOP[0] + 0.6, 0.4, LAPTOP[2]] : [FEATURE_X[0], 0.4, BRANCH_Z]}
          size={CUBE}
          color={palette.orange}
          highlighted={featureLit}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {showFix ? (
        <Block
          position={[FEATURE_X[1], 0.4, BRANCH_Z]}
          size={CUBE}
          color={palette.orange}
          highlighted={highlight.has('fix')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {showFlag ? (
        <>
          <Block
            position={[flagBase[0], 1.15, flagBase[2]]}
            size={[0.06, 0.9, 0.06]}
            color={palette.orange}
            highlighted={featureLit}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[flagBase[0] + 0.22, 1.45, flagBase[2]]}
            size={[0.4, 0.26, 0.04]}
            color={palette.orange}
            highlighted={featureLit}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The Pull Request card */}
      {showCard ? (
        <Block
          position={[1.6, 1.9, BRANCH_Z]}
          size={[2.2, 0.08, 1]}
          color={palette.yellow}
          highlighted={highlight.has('pull-request')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Reviewers and the check light */}
      {showReview ? (
        <>
          {[0.6, 2.6].map((x) => (
            <Block
              key={`reviewer-${x}`}
              position={[x, 0.35, -1.6]}
              size={[0.5, 0.5, 0.5]}
              color={palette.teal}
              highlighted={highlight.has('reviewers')}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[MERGE_X, 0.3, -1.6]}
            size={[0.4, 0.4, 0.4]}
            color={palette.teal}
            highlighted={highlight.has('checks')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
