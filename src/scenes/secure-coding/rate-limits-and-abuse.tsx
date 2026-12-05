import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './rate-limits-and-abuse.meta';

/**
 * Secure Coding · Rate Limits & Abuse — a token bucket at the login door. A script on the left floods the lane with
 * login attempts; with no limit they all reach the door and a key (Sam's password) comes back. Then a barrier rises,
 * a bucket of five tokens appears beside the door, a test robot checks it, and on the replay five attempts take the
 * five tokens while the sixth waits at the barrier with a 429 tag. Finally more buckets (one per key) and more
 * attacking computers (one per IP address) appear.
 */

const ORDER = [
  'allowed-but-too-often',
  'exploit-unlimited-logins',
  'what-a-rate-limit-is',
  'the-token-bucket',
  'test-then-fix',
  'replay-the-attack',
  'per-user-or-per-ip',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const LANE_Z = 0.6;
const DOOR_X = 3.6;
const WAITING: Vec3 = [1, 0.18, LANE_Z];
const BUCKET: Vec3 = [1.8, 0.7, -2];

function requestPosition(n: number, stepId: string | null): Vec3 {
  const hidden: Vec3 = [-5.2, HIDDEN_Y, LANE_Z];
  if (stepId === 'allowed-but-too-often') return [-4.2 + n * 1.2, 0.18, LANE_Z];
  if (stepId === 'exploit-unlimited-logins') return n < 4 ? [DOOR_X, 0.5, LANE_Z] : [2.0 + (n - 4) * 0.5, 0.18, LANE_Z];
  if (reached(stepId, 'replay-the-attack')) return n < 5 ? [DOOR_X, 0.5, LANE_Z] : WAITING;
  if (reached(stepId, 'what-a-rate-limit-is')) return n === 5 ? WAITING : hidden;
  return hidden;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const limited = reached(stepId, 'what-a-rate-limit-is');
  const bucketed = reached(stepId, 'the-token-bucket');
  const tested = reached(stepId, 'test-then-fix');
  const emptied = reached(stepId, 'replay-the-attack');
  const keyed = stepId === 'per-user-or-per-ip';
  const stolen = stepId === 'exploit-unlimited-logins';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The lane from the script to the login door */}
      <Block position={[-1, 0.02, LANE_Z]} size={[9, 0.04, 0.8]} color={palette.floor} reducedMotion={reducedMotion} />

      {/* The script: a grey computer with a pink top */}
      <Block
        position={[-5.2, 0.45, LANE_Z]}
        size={[0.9, 0.9, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('script')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-5.2, 1.05, LANE_Z]}
        size={[0.6, 0.3, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('script')}
        reducedMotion={reducedMotion}
      />

      {/* The café's login door */}
      <Block
        position={[DOOR_X, 1, LANE_Z]}
        size={[1.4, 2, 2]}
        color={palette.violet}
        highlighted={highlight.has('door')}
        reducedMotion={reducedMotion}
      />

      {/* Login attempts */}
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <Block
          key={`request-${n}`}
          position={requestPosition(n, stepId)}
          size={[0.35, 0.35, 0.35]}
          color={palette.pink}
          highlighted={highlight.has('requests')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Sam's password, found by the script */}
      <Block
        position={stolen ? [-4.2, 0.12, LANE_Z + 1] : [-4.2, HIDDEN_Y, LANE_Z + 1]}
        size={[0.6, 0.16, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />

      {/* The barrier in front of the door */}
      <Block
        position={[1.8, limited ? 0.6 : HIDDEN_Y, LANE_Z]}
        size={[0.2, 1.2, 1.6]}
        color={palette.orange}
        highlighted={highlight.has('barrier')}
        reducedMotion={reducedMotion}
      />

      {/* The 429 tag over the waiting attempt, and its Retry-After timer */}
      <Block
        position={limited ? [WAITING[0], 0.62, LANE_Z] : [WAITING[0], HIDDEN_Y, LANE_Z]}
        size={[0.5, 0.08, 0.35]}
        color={palette.orange}
        highlighted={highlight.has('tag')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={limited ? [WAITING[0], 0.2, LANE_Z + 0.7] : [WAITING[0], HIDDEN_Y, LANE_Z + 0.7]}
        size={[0.3, 0.4, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('tag')}
        reducedMotion={reducedMotion}
      />

      {/* The token bucket, and its five tokens */}
      <Block
        position={bucketed ? BUCKET : [BUCKET[0], HIDDEN_Y, BUCKET[2]]}
        size={[1.2, 1.4, 1.2]}
        color={palette.teal}
        opacity={0.35}
        highlighted={highlight.has('bucket')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2, 3, 4].map((n) => (
        <Block
          key={`token-${n}`}
          position={bucketed && !emptied ? [BUCKET[0], 0.15 + n * 0.17, BUCKET[2]] : [BUCKET[0], HIDDEN_Y, BUCKET[2]]}
          size={[0.8, 0.12, 0.8]}
          color={palette.yellow}
          highlighted={highlight.has('tokens')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The test robot by the barrier */}
      <Block
        position={tested ? [0.4, 0.35, 2.3] : [0.4, HIDDEN_Y, 2.3]}
        size={[0.45, 0.7, 0.35]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={tested ? [0.4, 0.9, 2.3] : [0.4, HIDDEN_Y, 2.3]}
        size={[0.32, 0.32, 0.32]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />

      {/* One bucket for each key: another email, and an IP address */}
      {[3.4, 5].map((x) => (
        <Block
          key={`bucket-${x}`}
          position={keyed ? [x, 0.5, -2] : [x, HIDDEN_Y, -2]}
          size={[0.9, 1, 0.9]}
          color={palette.teal}
          opacity={0.35}
          highlighted={highlight.has('more-buckets')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* More attacking computers, each a different IP address */}
      {(
        [
          [-5.2, -1.4],
          [-5.2, 2.6],
          [-6.6, LANE_Z],
        ] as const
      ).map(([x, z]) => (
        <Block
          key={`computer-${x}-${z}`}
          position={keyed ? [x, 0.35, z] : [x, HIDDEN_Y, z]}
          size={[0.7, 0.7, 0.7]}
          color={palette.slate}
          highlighted={highlight.has('botnet')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
