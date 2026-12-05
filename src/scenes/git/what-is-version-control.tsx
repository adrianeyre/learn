import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-is-version-control.meta';

/**
 * Git · What is Version Control? — copies of a file scattered on the floor
 * line up into a timeline of snapshots, inside a repository. A teammate holds
 * a full copy, each snapshot gets an author tag, the history grows to the
 * café's thirteen snapshots and one old snapshot lifts up to be looked at.
 */

/** Scattered hand-made copies (Step 1). */
const SCATTERED: readonly Vec3[] = [
  [-2.6, 0.4, 1.4],
  [1.8, 0.4, -1.6],
  [-0.4, 0.4, 0.2],
  [3.1, 0.4, 1.2],
  [-3.4, 0.4, -1.2],
];

const FEW = 5;
const MANY = 13;

/** Position of snapshot `i` on a timeline of `count` snapshots. */
function slot(i: number, count: number): { x: number; size: number } {
  const spacing = count > FEW ? 0.68 : 1.6;
  return { x: (i - (count - 1) / 2) * spacing, size: count > FEW ? 0.48 : 0.8 };
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const scattered = stepId === 'the-problem';
  const repo = stepId === 'what-git-is';
  const tagged = stepId === 'set-up-git';
  const many = stepId === 'practice-repo' || stepId === 'look-back';
  const lookBack = stepId === 'look-back';
  const count = many ? MANY : FEW;
  const width = -2 * slot(0, count).x + 1.4;

  return (
    <>
      <Lights />
      <Floor />
      {/* The timeline the snapshots sit on */}
      {scattered ? null : (
        <Block
          position={[0, 0.05, 0]}
          size={[width, 0.1, 0.5]}
          color={palette.slate}
          highlighted={highlight.has('timeline')}
          reducedMotion={reducedMotion}
        />
      )}
      {/* The snapshots: loose copies at first, then lined up in order */}
      {Array.from({ length: count }, (_, i) => {
        const { x, size } = slot(i, count);
        const lifted = lookBack && i === 1;
        const position: Vec3 = scattered ? SCATTERED[i]! : [x, lifted ? 1.8 : 0.1 + size / 2, 0];
        return (
          <Block
            key={i}
            position={position}
            size={[size, size, size]}
            color={scattered ? palette.orange : palette.violet}
            highlighted={
              (scattered && highlight.has('copies')) ||
              (!scattered && highlight.has('snapshots')) ||
              (lifted && highlight.has('old-snapshot'))
            }
            reducedMotion={reducedMotion}
          />
        );
      })}
      {/* Author tags: who made each snapshot, and when */}
      {tagged
        ? Array.from({ length: count }, (_, i) => {
            const { x, size } = slot(i, count);
            return (
              <Block
                key={`tag-${i}`}
                position={[x, 0.1 + size + 0.1, 0]}
                size={[0.5, 0.2, 0.3]}
                color={palette.yellow}
                highlighted={highlight.has('author')}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}
      {/* The repository wrapping the history, and a teammate's full copy behind it */}
      {repo ? (
        <>
          <Block
            position={[0, 0.7, 0]}
            size={[width + 0.4, 1.4, 1.4]}
            color={palette.teal}
            opacity={0.3}
            highlighted={highlight.has('repository')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 0.7, -2.6]}
            size={[width + 0.4, 1.4, 1.4]}
            color={palette.teal}
            opacity={0.3}
            highlighted={highlight.has('repository')}
            reducedMotion={reducedMotion}
          />
          {Array.from({ length: count }, (_, i) => {
            const { x, size } = slot(i, count);
            return (
              <Block
                key={`copy-${i}`}
                position={[x, 0.1 + size / 2, -2.6]}
                size={[size, size, size]}
                color={palette.violet}
                reducedMotion={reducedMotion}
              />
            );
          })}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
