import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './merging.meta';

/**
 * Git · Merging — two lines of commits: main and feature/specials. First the
 * main label slides forward onto a commit straight ahead (a fast-forward),
 * then a larger merge commit joins the two lines with two parents, and finally
 * the merged branch labels are deleted while every commit stays.
 */

const COMMIT_Y = 0.4;
const COMMIT_SIZE = 0.6;
const STEP_X = 1.5;

/** main's commits, oldest on the left; the last is "Add porridge". */
const MAIN_LINE: readonly Vec3[] = [-4.5, -3, -1.5, 0].map((x): Vec3 => [x, COMMIT_Y, 0]);
const TIP = MAIN_LINE[MAIN_LINE.length - 1]!;
/** The merge base: the last commit main and feature/specials share. */
const BASE = MAIN_LINE[1]!;
const SPECIALS: readonly Vec3[] = [
  [BASE[0] + STEP_X, COMMIT_Y, -2],
  [BASE[0] + 2 * STEP_X, COMMIT_Y, -2],
];
const SPECIALS_TIP = SPECIALS[SPECIALS.length - 1]!;
/** The oat milk commit on add-milk, straight ahead of main. */
const MILK_COMMIT: Vec3 = [TIP[0] + STEP_X, COMMIT_Y, 0];
/** The merge commit, where the two lines meet. */
const MERGE_COMMIT: Vec3 = [MILK_COMMIT[0] + STEP_X, COMMIT_Y + 0.1, -1];

function labelAt(commit: Vec3, slot: number): Vec3 {
  return [commit[0], 1.3 + slot * 0.7, commit[2]];
}

interface LinkProps {
  from: Vec3;
  to: Vec3;
  highlighted?: boolean;
  reducedMotion: boolean;
}

/** A thin bar joining a commit back to its parent. */
function Link({ from, to, highlighted = false, reducedMotion }: LinkProps) {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const mid: Vec3 = [(from[0] + to[0]) / 2, COMMIT_Y, (from[2] + to[2]) / 2];
  return (
    <group position={[...mid]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <Block
        position={[0, 0, 0]}
        size={[Math.hypot(dx, dz), highlighted ? 0.14 : 0.08, highlighted ? 0.14 : 0.08]}
        color={palette.slate}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

interface LabelProps {
  at: Vec3;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}

/** A branch label: a flat flag with a short stick pointing down at its commit. */
function Label({ at, color, highlighted, reducedMotion }: LabelProps) {
  return (
    <>
      <Block
        position={at}
        size={[0.9, 0.42, 0.18]}
        color={color}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[at[0], at[1] - 0.38, at[2]]}
        size={[0.06, 0.34, 0.06]}
        color={color}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

const MERGED_STEPS = new Set(['three-way-merge', 'two-parents', 'tidy-up']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const merged = stepId !== null && MERGED_STEPS.has(stepId);
  const fastForwarded = stepId === 'fast-forward' || merged;
  const labelsKept = stepId !== 'tidy-up';

  // Where main points: the tip, then the oat milk commit, then the merge commit.
  const mainLabel = merged ? labelAt(MERGE_COMMIT, 0) : fastForwarded ? labelAt(MILK_COMMIT, 1) : labelAt(TIP, 0);
  const headAt: Vec3 = [mainLabel[0], mainLabel[1] + 0.7, mainLabel[2]];
  const specialsLit = highlight.has('specials-commits');

  return (
    <>
      <Lights />
      <Floor />

      {/* main's commits; the merge base glows in the three-way merge Step */}
      {MAIN_LINE.map((p, i) => (
        <Block
          key={`commit-${i}`}
          position={p}
          size={[COMMIT_SIZE, COMMIT_SIZE, COMMIT_SIZE]}
          color={palette.slate}
          highlighted={p === BASE && highlight.has('merge-base')}
          reducedMotion={reducedMotion}
        />
      ))}
      {MAIN_LINE.slice(1).map((p, i) => (
        <Link key={`link-${i}`} from={p} to={MAIN_LINE[i]!} reducedMotion={reducedMotion} />
      ))}

      {/* feature/specials: two commits on a line that split off at the merge base */}
      {SPECIALS.map((p, i) => (
        <Block
          key={`specials-${i}`}
          position={p}
          size={[COMMIT_SIZE, COMMIT_SIZE, COMMIT_SIZE]}
          color={palette.orange}
          highlighted={specialsLit}
          reducedMotion={reducedMotion}
        />
      ))}
      <Link from={SPECIALS[0]!} to={BASE} highlighted={specialsLit} reducedMotion={reducedMotion} />
      <Link from={SPECIALS_TIP} to={SPECIALS[0]!} highlighted={specialsLit} reducedMotion={reducedMotion} />

      {/* The oat milk commit, straight ahead of main */}
      {fastForwarded ? (
        <>
          <Block
            position={MILK_COMMIT}
            size={[COMMIT_SIZE, COMMIT_SIZE, COMMIT_SIZE]}
            color={palette.teal}
            highlighted={highlight.has('milk-commit')}
            reducedMotion={reducedMotion}
          />
          <Link from={MILK_COMMIT} to={TIP} reducedMotion={reducedMotion} />
        </>
      ) : null}

      {/* The merge commit, with a link back to each of its two parents */}
      {merged ? (
        <>
          <Block
            position={MERGE_COMMIT}
            size={[0.8, 0.8, 0.8]}
            color={palette.pink}
            highlighted={highlight.has('merge-commit') || highlight.has('parents')}
            reducedMotion={reducedMotion}
          />
          <Link
            from={MERGE_COMMIT}
            to={MILK_COMMIT}
            highlighted={highlight.has('parents')}
            reducedMotion={reducedMotion}
          />
          <Link
            from={MERGE_COMMIT}
            to={SPECIALS_TIP}
            highlighted={highlight.has('parents')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* Branch labels and HEAD */}
      <Label at={mainLabel} color={palette.violet} highlighted={highlight.has('main')} reducedMotion={reducedMotion} />
      {fastForwarded && labelsKept ? (
        <Label at={labelAt(MILK_COMMIT, 0)} color={palette.teal} highlighted={false} reducedMotion={reducedMotion} />
      ) : null}
      {labelsKept ? (
        <Label
          at={labelAt(SPECIALS_TIP, 0)}
          color={palette.orange}
          highlighted={highlight.has('specials')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      <Block
        position={headAt}
        size={[0.6, 0.36, 0.36]}
        color={palette.yellow}
        highlighted={highlight.has('head')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
