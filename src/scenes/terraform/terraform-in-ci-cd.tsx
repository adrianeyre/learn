import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './terraform-in-ci-cd.meta';

/**
 * Terraform · Terraform in CI/CD — two laptops that used to apply straight to the café step back, and a pipeline
 * takes over: a change card passes the fmt, validate and plan gates on a pull request, a plan card rises for the
 * reviewer, then after the merge an approval gate and a short-lived OIDC key let the pipeline apply, and the café's
 * blocks rise.
 */

const ORDER = [
  'why-run-terraform-in-ci',
  'checks-on-every-pull-request',
  'plan-for-reviewers',
  'read-the-workflow',
  'safe-apply-on-merge',
];

/** Where the change card sits on the track in each shot (x), or null when it isn't there yet. */
const CARD_X: Record<string, number | null> = {
  'why-run-terraform-in-ci': null,
  'checks-on-every-pull-request': -1.2,
  'plan-for-reviewers': 0,
  'read-the-workflow': 1.2,
  'safe-apply-on-merge': 3.3,
};

const GATES = [
  { id: 'gate-fmt', x: -3, color: palette.slate, from: 1 },
  { id: 'gate-validate', x: -1.8, color: palette.slate, from: 1 },
  { id: 'gate-plan', x: -0.6, color: palette.yellow, from: 1 },
  { id: 'gate-approve', x: 2.2, color: palette.violet, from: 3 },
];

const HIDDEN = -3;

interface GateProps {
  x: number;
  color: string;
  shown: boolean;
  highlighted: boolean;
  reducedMotion: boolean;
}

/** A gate across the track: two posts and a bar. */
function Gate({ x, color, shown, highlighted, reducedMotion }: GateProps) {
  const lift = shown ? 0 : HIDDEN;
  return (
    <>
      {[-0.8, 0.8].map((z) => (
        <Block
          key={z}
          position={[x, 0.6 + lift, z]}
          size={[0.16, 1.2, 0.16]}
          color={color}
          highlighted={highlighted}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[x, 1.25 + lift, 0]}
        size={[0.18, 0.16, 1.76]}
        color={color}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const cardX = stepId === null ? null : (CARD_X[stepId] ?? null);
  const pipeline = at >= 0;
  const applied = stepId === 'safe-apply-on-merge';
  const laptopX = pipeline ? -6.4 : -4.6;

  const laptops: Vec3[] = [
    [laptopX, 0.3, -1.6],
    [laptopX, 0.3, 1.6],
  ];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Two laptops: they used to apply straight to the café, and step back once the pipeline takes over */}
      {laptops.map((position, n) => (
        <Block
          key={`laptop-${n}`}
          position={position}
          size={[1, 0.6, 0.8]}
          color={n === 0 ? palette.pink : palette.orange}
          highlighted={highlight.has('laptops')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The track the pipeline runs along */}
      <Block position={[0, 0.03, 0]} size={[9, 0.06, 1.4]} color="#fff7ea" reducedMotion={reducedMotion} />

      {/* The runner: a fresh computer at the start of the track */}
      <Block
        position={[-4.2, pipeline ? 0.45 : HIDDEN, 0]}
        size={[0.9, 0.9, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('runner')}
        reducedMotion={reducedMotion}
      />

      {/* The gates: fmt, validate and plan on every pull request; approval after the merge */}
      {GATES.map(({ id, x, color, from }) => (
        <Gate
          key={id}
          x={x}
          color={color}
          shown={at >= from}
          highlighted={highlight.has(id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The change card: a pull request moving along the track */}
      <Block
        position={[cardX ?? -4.2, cardX === null ? HIDDEN : 0.35, 0]}
        size={[0.7, 0.5, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('change')}
        reducedMotion={reducedMotion}
      />

      {/* The plan card, raised above the change for the reviewer to read */}
      <Block
        position={[0, at >= 2 ? 1.9 : HIDDEN, 0]}
        size={[0.9, 0.6, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('plan')}
        reducedMotion={reducedMotion}
      />

      {/* The short-lived OIDC key beside the approval gate */}
      <Block
        position={[2.2, applied ? 1.9 : HIDDEN, 1.2]}
        size={[0.5, 0.2, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />

      {/* The café's infrastructure: rises when the pipeline applies */}
      {[-1.2, 0, 1.2].map((z) => (
        <Block
          key={`cafe-${z}`}
          position={[5.4, applied ? 0.6 : 0.2, z]}
          size={[0.9, applied ? 1.2 : 0.4, 0.9]}
          color={palette.teal}
          highlighted={highlight.has('cafe')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
