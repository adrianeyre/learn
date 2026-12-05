import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './after-the-fix.meta';

/**
 * Debugging & Troubleshooting · After the Fix — the 5 Whys as a staircase going down from left to right: the symptom
 * (pink, tallest), four whys (slate, the immediate cause among them) and the root cause (violet, lowest). Then a
 * regression test (teal) at the foot of the stairs, three checked relatives behind, a write-up in front and an orange
 * commit band tying the test and the write-up together.
 */

const HIDDEN_Y = -3;

const ORDER = [
  'the-fix-is-not-the-finish',
  'symptom-and-root-cause',
  'five-whys',
  'regression-test',
  'same-bug-elsewhere',
  'blameless-write-up',
  'commit-message',
] as const;

/** How far through the clip a shot is: -1 before the first Step, then 0 to 6. */
function stage(stepId: string | null): number {
  return ORDER.indexOf(stepId as (typeof ORDER)[number]);
}

type Kind = 'symptom' | 'why' | 'cause' | 'root';

// The staircase, top to bottom: the symptom, the whys (the third is the immediate cause), and the root cause.
const STAIRS: readonly { id: string; kind: Kind }[] = [
  { id: 'symptom', kind: 'symptom' },
  { id: 'why-1', kind: 'why' },
  { id: 'why-2', kind: 'why' },
  { id: 'cause', kind: 'cause' },
  { id: 'why-4', kind: 'why' },
  { id: 'root', kind: 'root' },
];

const COLORS: Record<Kind, string> = {
  symptom: palette.pink,
  why: palette.slate,
  cause: palette.orange,
  root: palette.violet,
};

const STEP_WIDTH = 1;
const FIRST_X = -3;

function stairX(index: number): number {
  return FIRST_X + index * (STEP_WIDTH + 0.1);
}

function stairHeight(index: number): number {
  return 3 - index * 0.54;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stage(stepId);
  const testShown = at >= 3;
  const relativesShown = at >= 4;
  const writeUpShown = at >= 5;
  const commitShown = at >= 6;
  const rootX = stairX(STAIRS.length - 1);

  // Which steps of the staircase are up: the symptom and cause first, then the root, then every why.
  function stairShown(kind: Kind): boolean {
    if (at < 0) return false;
    if (kind === 'symptom' || kind === 'cause') return true;
    if (kind === 'root') return at >= 1;
    return at >= 2;
  }

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The staircase of whys */}
      {STAIRS.map((stair, index) => {
        const height = stairHeight(index);
        return (
          <Block
            key={stair.id}
            position={[stairX(index), stairShown(stair.kind) ? height / 2 : HIDDEN_Y, 0]}
            size={[STEP_WIDTH, height, 1.2]}
            color={COLORS[stair.kind]}
            highlighted={highlight.has(stair.id) || highlight.has('whys')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The regression test, laid at the foot of the stairs */}
      <Block
        position={testShown ? [rootX + 1.3, 0.2, 0] : [rootX + 1.3, HIDDEN_Y, 0]}
        size={[1.1, 0.4, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('test')}
        reducedMotion={reducedMotion}
      />

      {/* The café's other rules with edges, each checked: happy hour, points and the last croissants */}
      {[-1.2, 0.4, 2].map((x) => (
        <Block
          key={`relative-${x}`}
          position={relativesShown ? [x, 0.25, -1.8] : [x, HIDDEN_Y, -1.8]}
          size={[0.6, 0.5, 0.6]}
          color={palette.teal}
          highlighted={highlight.has('relatives')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The blameless write-up, a note in front of the stairs */}
      <Block
        position={writeUpShown ? [1.6, 0.05, 1.9] : [1.6, HIDDEN_Y, 1.9]}
        size={[1.4, 0.1, 0.9]}
        color={palette.yellow}
        highlighted={highlight.has('write-up')}
        reducedMotion={reducedMotion}
      />

      {/* The commit: a band tying the fix, the test and the write-up together */}
      <Block
        position={commitShown ? [2.6, 0.45, 1] : [2.6, HIDDEN_Y, 1]}
        size={[2.4, 0.12, 0.25]}
        color={palette.orange}
        highlighted={highlight.has('commit')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
