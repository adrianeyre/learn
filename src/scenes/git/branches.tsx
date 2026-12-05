import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './branches.meta';

/**
 * Git · Branches — a commit graph of cubes joined by bars. Branch labels float
 * above the commits they point at, and a yellow HEAD marker sits on the label
 * of the branch you are on. Labels appear, move forward with a new commit, and
 * HEAD hops between branches as the Steps go on.
 */

const COMMIT_Y = 0.4;
const COMMIT_SIZE = 0.6;
const STEP_X = 1.5;

/** The main line of commits, oldest on the left; the last is "Add porridge". */
const MAIN_LINE: readonly Vec3[] = [-4.5, -3, -1.5, 0, 1.5].map((x): Vec3 => [x, COMMIT_Y, 0]);
const TIP = MAIN_LINE[MAIN_LINE.length - 1]!;
/** feature/cakes splits off at the second commit ("Add opening hours"). */
const FORK = MAIN_LINE[1]!;
const CAKES_COMMIT: Vec3 = [FORK[0] + STEP_X, COMMIT_Y, -2];
/** The Learner's own commit on add-milk, straight ahead of main. */
const MILK_COMMIT: Vec3 = [TIP[0] + STEP_X, COMMIT_Y, 0];

/** Where a label sits above a commit; `slot` stacks labels on the same commit. */
function labelAt(commit: Vec3, slot: number): Vec3 {
  return [commit[0], 1.3 + slot * 0.7, commit[2]];
}

interface LinkProps {
  from: Vec3;
  to: Vec3;
  highlighted?: boolean;
  reducedMotion: boolean;
}

/** A thin bar joining two commits, pointing back from the newer one to its parent. */
function Link({ from, to, highlighted = false, reducedMotion }: LinkProps) {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const length = Math.hypot(dx, dz);
  const mid: Vec3 = [(from[0] + to[0]) / 2, COMMIT_Y, (from[2] + to[2]) / 2];
  return (
    <group position={[...mid]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <Block
        position={[0, 0, 0]}
        size={[length, 0.08, 0.08]}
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

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const hasMilkBranch =
    stepId === 'create-a-branch' ||
    stepId === 'commit-on-a-branch' ||
    stepId === 'switch-branches' ||
    stepId === 'see-the-graph';
  const hasMilkCommit = hasMilkBranch && stepId !== 'create-a-branch';
  const headOn =
    stepId === 'switch-branches' ? 'cakes' : hasMilkBranch && stepId !== 'see-the-graph' ? 'add-milk' : 'main';

  const mainLabel = labelAt(TIP, 0);
  const milkLabel = hasMilkCommit ? labelAt(MILK_COMMIT, 0) : labelAt(TIP, 1);
  const cakesLabel = labelAt(CAKES_COMMIT, 0);
  const headBelow = headOn === 'cakes' ? cakesLabel : headOn === 'add-milk' ? milkLabel : mainLabel;
  const headAt: Vec3 = [headBelow[0], headBelow[1] + 0.7, headBelow[2]];

  return (
    <>
      <Lights />
      <Floor />

      {/* The commits on main, joined by bars back to their parents */}
      {MAIN_LINE.map((p, i) => (
        <Block
          key={`commit-${i}`}
          position={p}
          size={[COMMIT_SIZE, COMMIT_SIZE, COMMIT_SIZE]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
      {MAIN_LINE.slice(1).map((p, i) => (
        <Link key={`link-${i}`} from={p} to={MAIN_LINE[i]!} reducedMotion={reducedMotion} />
      ))}

      {/* feature/cakes: one commit on a side line that split off earlier */}
      <Block
        position={CAKES_COMMIT}
        size={[COMMIT_SIZE, COMMIT_SIZE, COMMIT_SIZE]}
        color={palette.orange}
        highlighted={highlight.has('cakes-commit')}
        reducedMotion={reducedMotion}
      />
      <Link from={CAKES_COMMIT} to={FORK} highlighted={highlight.has('cakes-commit')} reducedMotion={reducedMotion} />

      {/* The Learner's oat milk commit, straight ahead of main */}
      {hasMilkCommit ? (
        <>
          <Block
            position={MILK_COMMIT}
            size={[COMMIT_SIZE, COMMIT_SIZE, COMMIT_SIZE]}
            color={palette.teal}
            highlighted={highlight.has('milk-commit')}
            reducedMotion={reducedMotion}
          />
          <Link from={MILK_COMMIT} to={TIP} highlighted={highlight.has('milk-commit')} reducedMotion={reducedMotion} />
        </>
      ) : null}

      {/* Branch labels */}
      <Label at={mainLabel} color={palette.violet} highlighted={highlight.has('main')} reducedMotion={reducedMotion} />
      <Label
        at={cakesLabel}
        color={palette.orange}
        highlighted={highlight.has('cakes')}
        reducedMotion={reducedMotion}
      />
      {hasMilkBranch ? (
        <Label
          at={milkLabel}
          color={palette.teal}
          highlighted={highlight.has('add-milk')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* HEAD: sits on the label of the branch you are on */}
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
