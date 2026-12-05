import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './debugging-code-you-didnt-write.meta';

/**
 * Debugging & Troubleshooting · Debugging Code You Didn't Write — the café's codebase as a row of module blocks on a
 * desk, built up one Step at a time: the entry point (violet) and a path to report.py, top_sellers (pink) on top of
 * it, the tests (teal) in front with a gap for top_sellers, the library (see-through violet) and the history (orange
 * slabs) behind, a rubber duck (yellow) on the desk, and finally the request for help, the fix and the missing test.
 */

const HIDDEN_Y = -2;
const ROW_Z = 0;
const TESTS_Z = 1.3;
const PATH_Z = -0.75;

const ORDER = [
  'start-from-what-it-does',
  'entry-point',
  'search',
  'read-the-tests',
  'ask-python',
  'rubber-duck',
  'ask-the-history',
  'ask-for-help',
] as const;

/** How far through the clip a shot is: -1 before the first Step, then 0 to 7. */
function stage(stepId: string | null): number {
  return ORDER.indexOf(stepId as (typeof ORDER)[number]);
}

const ENTRY_X = -4.4;
const REPORT_X = 0.4;

// The café's modules, left to right; report.py is the one on the path.
const MODULES: readonly { id: string; x: number }[] = [
  { id: 'orders', x: -3.2 },
  { id: 'till', x: -2 },
  { id: 'menu', x: -0.8 },
  { id: 'report', x: REPORT_X },
  { id: 'receipts', x: 1.6 },
  { id: 'loyalty', x: 2.8 },
  { id: 'stock', x: 4 },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stage(stepId);
  const pathShown = at >= 1;
  const topSellersShown = at >= 2;
  const testsShown = at >= 3;
  const libraryShown = at >= 4;
  const duckShown = at >= 5;
  const historyShown = at >= 6;
  const fixed = at >= 7;

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The entry point, __main__.py */}
      <Block
        position={[ENTRY_X, 0.45, ROW_Z]}
        size={[0.9, 0.9, 0.9]}
        color={palette.violet}
        highlighted={highlight.has('entry')}
        reducedMotion={reducedMotion}
      />

      {/* The modules: grey until they're on the path */}
      {MODULES.map((module) => (
        <Block
          key={module.id}
          position={[module.x, 0.4, ROW_Z]}
          size={[0.9, 0.8, 0.9]}
          color={module.id === 'report' && pathShown ? palette.violet : palette.slate}
          highlighted={highlight.has('modules') || (module.id === 'report' && highlight.has('report'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The path from the entry point to report.py: main → day → daily_report */}
      <Block
        position={pathShown ? [(ENTRY_X + REPORT_X) / 2, 0.06, PATH_Z] : [(ENTRY_X + REPORT_X) / 2, HIDDEN_Y, PATH_Z]}
        size={[REPORT_X - ENTRY_X, 0.12, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('path')}
        reducedMotion={reducedMotion}
      />
      {[ENTRY_X, REPORT_X].map((x) => (
        <Block
          key={`path-end-${x}`}
          position={pathShown ? [x, 0.06, PATH_Z + 0.2] : [x, HIDDEN_Y, PATH_Z + 0.2]}
          size={[0.2, 0.12, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('path')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* top_sellers, on top of report.py: pink while it's wrong, teal once it's fixed */}
      <Block
        position={topSellersShown ? [REPORT_X, 1.05, ROW_Z] : [REPORT_X, HIDDEN_Y, ROW_Z]}
        size={[0.6, 0.4, 0.6]}
        color={fixed ? palette.teal : palette.pink}
        highlighted={highlight.has('top-sellers')}
        reducedMotion={reducedMotion}
      />

      {/* The tests, in front of each module; report.py's is missing until the fix adds it */}
      {MODULES.map((module) => {
        const missing = module.id === 'report' && !fixed;
        return (
          <Block
            key={`test-${module.id}`}
            position={testsShown && !missing ? [module.x, 0.2, TESTS_Z] : [module.x, HIDDEN_Y, TESTS_Z]}
            size={[0.7, 0.4, 0.4]}
            color={palette.teal}
            highlighted={highlight.has('tests') || (module.id === 'report' && highlight.has('new-test'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The library the café uses: Python's collections, behind the code */}
      <Block
        position={libraryShown ? [2.6, 0.5, -2] : [2.6, HIDDEN_Y, -2]}
        size={[1.6, 1, 0.9]}
        color={palette.violet}
        opacity={0.55}
        highlighted={highlight.has('library')}
        reducedMotion={reducedMotion}
      />

      {/* The history of report.py: one slab for each commit that changed it */}
      {[0, 1, 2].map((commit) => (
        <Block
          key={`commit-${commit}`}
          position={historyShown ? [REPORT_X, 0.06 + commit * 0.14, -2] : [REPORT_X, HIDDEN_Y, -2]}
          size={[1, 0.1, 0.7]}
          color={palette.orange}
          highlighted={highlight.has('history')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The rubber duck on the desk: body, head and beak */}
      <Block
        position={duckShown ? [3.6, 0.2, 2.7] : [3.6, HIDDEN_Y, 2.7]}
        size={[0.6, 0.4, 0.45]}
        color={palette.yellow}
        highlighted={highlight.has('duck')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={duckShown ? [3.75, 0.55, 2.7] : [3.75, HIDDEN_Y, 2.7]}
        size={[0.32, 0.3, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('duck')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={duckShown ? [3.97, 0.52, 2.7] : [3.97, HIDDEN_Y, 2.7]}
        size={[0.16, 0.08, 0.14]}
        color={palette.orange}
        highlighted={highlight.has('duck')}
        reducedMotion={reducedMotion}
      />

      {/* The request for help, written down beside the duck */}
      <Block
        position={fixed ? [2.4, 0.04, 2.7] : [2.4, HIDDEN_Y, 2.7]}
        size={[0.8, 0.08, 0.55]}
        color={palette.pink}
        highlighted={highlight.has('note')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
