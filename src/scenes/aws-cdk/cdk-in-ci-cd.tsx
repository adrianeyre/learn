import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './cdk-in-ci-cd.meta';

/**
 * AWS CDK in TypeScript · CDK in CI/CD — a laptop that used to deploy straight to the café steps back and a pipeline
 * takes over: a change card passes the npm ci, cdk synth and npm test gates, a diff card rises for the reviewer, an
 * OIDC key unlocks the AWS gate and the Dev Stage's blocks rise. Last, an orange CDK Pipelines loop appears in AWS.
 */

const ORDER = [
  'why-check-every-change',
  'the-check-job',
  'read-the-workflow',
  'diff-for-reviewers',
  'deploy-with-oidc',
  'cdk-pipelines-compared',
];

/** Where the change card sits on the track in each shot (x), or null when it isn't there yet. */
const CARD_X: Record<string, number | null> = {
  'why-check-every-change': null,
  'the-check-job': -0.2,
  'read-the-workflow': 0.6,
  'diff-for-reviewers': 1.2,
  'deploy-with-oidc': 3.3,
  'cdk-pipelines-compared': 3.3,
};

const GATES = [
  { id: 'gate-ci', x: -3, color: palette.slate, from: 1 },
  { id: 'gate-synth', x: -2, color: palette.slate, from: 1 },
  { id: 'gate-test', x: -1, color: palette.slate, from: 1 },
  { id: 'gate-aws', x: 2.2, color: palette.violet, from: 2 },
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
  const deployed = at >= 4;
  const pipelines = at >= 5;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The laptop: it used to deploy straight to the café, and steps back once the pipeline takes over */}
      <Block
        position={[pipeline ? -6.4 : -4.6, 0.3, 0]}
        size={[1, 0.6, 0.8]}
        color={palette.pink}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />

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

      {/* The gates: npm ci, cdk synth and npm test for every change; the AWS jobs' gate after them */}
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

      {/* The diff card, raised above the change for the reviewer to read */}
      <Block
        position={[1.2, at >= 3 ? 1.9 : HIDDEN, 0]}
        size={[0.9, 0.6, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('diff')}
        reducedMotion={reducedMotion}
      />

      {/* The short-lived OIDC key beside the AWS gate */}
      <Block
        position={[2.2, deployed ? 1.9 : HIDDEN, 1.2]}
        size={[0.5, 0.2, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />

      {/* The Dev Stage: two stacks, Messaging and Cafe, that rise when the pipeline deploys */}
      {[-0.7, 0.7].map((z) => (
        <Block
          key={`cafe-${z}`}
          position={[5.4, deployed ? 0.6 : 0.2, z]}
          size={[0.9, deployed ? 1.2 : 0.4, 0.9]}
          color={palette.teal}
          highlighted={highlight.has('cafe')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* CDK Pipelines: an orange loop inside AWS, behind the café */}
      {[
        [4.4, -2.6],
        [5.4, -2.6],
        [6.4, -2.6],
        [6.4, -3.6],
        [5.4, -3.6],
        [4.4, -3.6],
      ].map(([x, z]) => (
        <Block
          key={`loop-${x}-${z}`}
          position={[x!, pipelines ? 0.25 : HIDDEN, z!]}
          size={[0.8, 0.3, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('pipelines')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
