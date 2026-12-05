import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './commits-and-the-three-areas.meta';

/**
 * Git · Commits & the Three Areas — three platforms in a row: the working
 * tree, the staging area and the repository. The menu file changes, moves
 * onto the staging area and lands on the repository's stack as a new commit,
 * while an untracked file stays behind on the working tree.
 */

const WORKING_X = -3.2;
const STAGING_X = 0;
const REPO_X = 3.2;
const PLATFORM_TOP = 0.2;
const OLD_COMMITS = 3;
const COMMIT_HEIGHT = 0.36;
const GAP = 0.14;

/** Centre height of commit `i` in the repository's stack. */
function commitY(i: number): number {
  return PLATFORM_TOP + COMMIT_HEIGHT / 2 + i * (COMMIT_HEIGHT + GAP);
}

interface PlatformProps {
  x: number;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}

function Platform({ x, color, highlighted, reducedMotion }: PlatformProps) {
  return (
    <Block
      position={[x, PLATFORM_TOP / 2, 0]}
      size={[2.6, PLATFORM_TOP, 2.2]}
      color={color}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const edited = stepId === 'edit-the-working-tree' || stepId === 'stage-changes';
  const staged = stepId === 'stage-changes';
  const committed = stepId === 'make-a-commit' || stepId === 'inside-a-commit';
  const untracked = edited || committed;
  const inside = stepId === 'inside-a-commit';

  /** The menu.txt change: on the working tree, then staged, then a commit on top of the stack. */
  const menuAt: Vec3 = committed
    ? [REPO_X, commitY(OLD_COMMITS), 0]
    : staged
      ? [STAGING_X, PLATFORM_TOP + 0.4, 0]
      : [WORKING_X - 0.5, PLATFORM_TOP + 0.4, 0];

  return (
    <>
      <Lights />
      <Floor />
      <Platform
        x={WORKING_X}
        color={palette.teal}
        highlighted={highlight.has('working-tree')}
        reducedMotion={reducedMotion}
      />
      <Platform
        x={STAGING_X}
        color={palette.yellow}
        highlighted={highlight.has('staging-area')}
        reducedMotion={reducedMotion}
      />
      <Platform
        x={REPO_X}
        color={palette.violet}
        highlighted={highlight.has('repository')}
        reducedMotion={reducedMotion}
      />
      {/* Earlier commits in the repository, stacked oldest at the bottom */}
      {Array.from({ length: OLD_COMMITS }, (_, i) => (
        <Block
          key={i}
          position={[REPO_X, commitY(i), 0]}
          size={[1.4, COMMIT_HEIGHT, 1.2]}
          color={palette.slate}
          highlighted={inside && i === OLD_COMMITS - 1 && highlight.has('parent')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Parent links between the commits */}
      {inside
        ? Array.from({ length: OLD_COMMITS }, (_, i) => (
            <Block
              key={`link-${i}`}
              position={[REPO_X, commitY(i) + (COMMIT_HEIGHT + GAP) / 2, 0]}
              size={[0.12, GAP + 0.04, 0.12]}
              color={palette.pink}
              highlighted={i === OLD_COMMITS - 1 && highlight.has('parent')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {/* menu.txt, which becomes the new commit */}
      <Block
        position={menuAt}
        size={committed ? [1.4, COMMIT_HEIGHT, 1.2] : [0.7, 0.6, 0.5]}
        color={palette.orange}
        highlighted={committed ? highlight.has('new-commit') : highlight.has('menu')}
        reducedMotion={reducedMotion}
      />
      {/* allergens.txt: a new, untracked file that stays on the working tree */}
      {untracked ? (
        <Block
          position={[WORKING_X + 0.6, PLATFORM_TOP + 0.4, 0.2]}
          size={[0.7, 0.6, 0.5]}
          color={palette.pink}
          opacity={0.7}
          highlighted={highlight.has('allergens')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
