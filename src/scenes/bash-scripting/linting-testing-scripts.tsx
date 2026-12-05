import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './linting-testing-scripts.meta';

/**
 * Bash Scripting · Linting & Testing Scripts — the café's stock check as a
 * stack of line slabs. The bug line glows pink; the two pinned tools arrive;
 * a shellcheck scanner flags four lines (the bug's flag pink); a wiki page opens
 * beside it; the flags go as lines are fixed; a .shellcheckrc block sits on top;
 * a bench of five bats tests (one goes pink when the bug is put back); and a
 * check.sh gate stands in front of lint and tests together.
 */

const X = -2;
const LINE: Vec3 = [2, 0.22, 1];
const GAP = 0.3;
const LINES = 8;
/** The lines shellcheck flags, from the top: the cd line, read, the != test (the bug) and the [ ] test. */
const FLAGGED = [2, 3, 4, 5];
const BUG = 4;
const BENCH_X = 2.2;

const ORDER = [
  'hasty-change',
  'install-the-tools',
  'read-shellcheck',
  'look-up-a-code',
  'fix-the-warnings',
  'house-rules',
  'bats-tests',
  'check-before-changing',
];

/** y of line `i` (0 is the top line). */
function lineY(i: number): number {
  return 0.25 + (LINES - 1 - i) * GAP;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const bugFixed = at >= 4;
  const scanning = at >= 2;
  const flags = at >= 2 && at <= 3 ? FLAGGED : at === 4 ? [5] : [];
  const hasRc = at >= 5;
  const hasTests = at >= 6;
  const top = lineY(0);

  return (
    <>
      <Lights />
      <Floor />

      {/* The stock check's lines */}
      {Array.from({ length: LINES }, (_, i) => {
        const pink = i === BUG && at >= 0 && !bugFixed;
        return (
          <Block
            key={`line-${i}`}
            position={[X, lineY(i), 0]}
            size={LINE}
            color={pink ? palette.pink : palette.slate}
            highlighted={pink && highlight.has('bug')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* .shellcheckrc: the house rules on top */}
      {hasRc ? (
        <Block
          position={[X, top + GAP, 0]}
          size={[1, 0.22, 0.8]}
          color={palette.violet}
          highlighted={highlight.has('rc')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The two pinned tools */}
      {at === 1 ? (
        <>
          <Block
            position={[-0.2, 0.3, 1.4]}
            size={[0.6, 0.6, 0.6]}
            color={palette.violet}
            highlighted={highlight.has('tools')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.8, 0.3, 1.4]}
            size={[0.6, 0.6, 0.6]}
            color={palette.orange}
            highlighted={highlight.has('tools')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The shellcheck scanner, in front of the script */}
      {scanning ? (
        <Block
          position={[X, at === 2 ? lineY(5) : lineY(LINES - 1) - 0.1, 0.75]}
          size={[2.3, 0.08, 0.12]}
          color={palette.violet}
          opacity={0.6}
          highlighted={highlight.has('scanner')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* A flag beside each line shellcheck warns about */}
      {flags.map((i) => (
        <Block
          key={`flag-${i}`}
          position={[X + 1.35, lineY(i), 0]}
          size={[0.26, 0.2, 0.26]}
          color={i === BUG ? palette.pink : palette.yellow}
          highlighted={highlight.has('flags')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The wiki page for a code */}
      {stepId === 'look-up-a-code' ? (
        <Block
          position={[X + 2.4, lineY(BUG), 0]}
          size={[1, 1.2, 0.08]}
          color={palette.yellow}
          highlighted={highlight.has('wiki')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The bats test bench */}
      <Block position={[BENCH_X, 0.1, 0]} size={[2.6, 0.2, 1.2]} color={palette.slate} reducedMotion={reducedMotion} />
      {hasTests
        ? Array.from({ length: 5 }, (_, i) => (
            <Block
              key={`test-${i}`}
              position={[BENCH_X - 1 + i * 0.5, 0.38, 0]}
              size={[0.34, 0.34, 0.5]}
              color={stepId === 'bats-tests' && i === 3 ? palette.pink : palette.teal}
              highlighted={highlight.has('tests')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* scripts/check.sh: one gate in front of lint and tests together */}
      {stepId === 'check-before-changing' ? (
        <Block
          position={[0, 0.6, 1.6]}
          size={[5.6, 1.2, 0.15]}
          color={palette.yellow}
          opacity={0.45}
          highlighted={highlight.has('check')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
