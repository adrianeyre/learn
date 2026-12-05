import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './thinking-like-an-attacker.meta';

/**
 * Secure Coding · Thinking Like an Attacker — the café's API as a map. Clients on the left, the database and kitchen
 * screen on the right, packages at the back. An attacker appears, then a box (your own computer) drops over it all.
 * Glass walls rise at the four trust boundaries, pink threats appear where data crosses them, a request to
 * POST /orders stops at B1, and finally the threats rise into green shields, all but the missing audit log.
 */

const ORDER = [
  'the-attackers-question',
  'ethics-first',
  'get-the-practice-repo',
  'trust-boundaries',
  'stride',
  'threat-model-an-endpoint',
  'what-to-do-about-it',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  const at = ORDER.indexOf(stepId as (typeof ORDER)[number]);
  return at >= ORDER.indexOf(step);
}

const GLASS = '#dff4ff';
const DARK = '#2b2f3a';
const HIDDEN_Y = -2;

/** Threats where data crosses a boundary: [id, wall, position on the wall, fixed later?]. */
const THREATS: readonly { id: string; wall: string; at: [number, number]; fixed: boolean; endpoint: boolean }[] = [
  { id: 'forged-token', wall: 'b1', at: [-2.6, -1.8], fixed: true, endpoint: true },
  { id: 'negative-quantity', wall: 'b1', at: [-2.6, -0.6], fixed: true, endpoint: true },
  { id: 'someone-elses-order', wall: 'b1', at: [-2.6, 0.6], fixed: true, endpoint: true },
  { id: 'no-audit-log', wall: 'b1', at: [-2.6, 1.8], fixed: false, endpoint: false },
  { id: 'injection', wall: 'b2', at: [2.6, -1.4], fixed: true, endpoint: false },
  { id: 'kitchen-script', wall: 'b3', at: [2.6, 1.6], fixed: true, endpoint: false },
  { id: 'old-package', wall: 'b4', at: [0, -3], fixed: true, endpoint: false },
];

const WALLS: readonly { id: string; position: Vec3; size: Vec3 }[] = [
  { id: 'b1', position: [-2.6, 0.5, 0], size: [0.1, 1, 5.2] },
  { id: 'b2', position: [2.6, 0.5, -1.4], size: [0.1, 1, 2.2] },
  { id: 'b3', position: [2.6, 0.5, 1.6], size: [0.1, 1, 2.2] },
  { id: 'b4', position: [0, 0.5, -3], size: [3.6, 1, 0.1] },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const attackerShown = reached(stepId, 'the-attackers-question');
  const boxed = reached(stepId, 'ethics-first');
  const walls = reached(stepId, 'trust-boundaries');
  const threats = reached(stepId, 'stride');
  const shields = reached(stepId, 'what-to-do-about-it');
  const request = stepId === 'threat-model-an-endpoint';

  const attacker: Vec3 = !attackerShown ? [-7, HIDDEN_Y, 0] : boxed ? [-6.2, 0.55, 0.3] : [-8.4, 0.55, 0.3];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The café's API */}
      <Block
        position={[0, 0.6, 0]}
        size={[1.8, 1.2, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {/* Clients: the customer's app (a phone) and the till */}
      <Block position={[-5, 0.5, -1.2]} size={[0.5, 1, 0.12]} color={palette.teal} reducedMotion={reducedMotion} />
      <Block position={[-5, 0.35, 1.4]} size={[1, 0.7, 0.8]} color={palette.teal} reducedMotion={reducedMotion} />

      {/* The database: two stacked slabs */}
      <Block position={[4.6, 0.3, -1.4]} size={[1, 0.55, 1]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[4.6, 0.9, -1.4]} size={[1, 0.55, 1]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The kitchen screen on a stand */}
      <Block position={[4.6, 0.3, 1.6]} size={[0.14, 0.6, 0.14]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[4.6, 0.95, 1.6]} size={[0.12, 0.8, 1.3]} color={palette.orange} reducedMotion={reducedMotion} />

      {/* Packages from PyPI: a pile of crates at the back */}
      <Block position={[-0.7, 0.3, -4.3]} size={[0.6, 0.6, 0.6]} color={palette.yellow} reducedMotion={reducedMotion} />
      <Block position={[0.1, 0.3, -4.5]} size={[0.6, 0.6, 0.6]} color={palette.yellow} reducedMotion={reducedMotion} />
      <Block position={[-0.3, 0.9, -4.4]} size={[0.6, 0.6, 0.6]} color={palette.yellow} reducedMotion={reducedMotion} />

      {/* The attacker: you, looking for ways in */}
      <Block
        position={attacker}
        size={[0.5, 1.1, 0.4]}
        color={DARK}
        highlighted={highlight.has('attacker')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[attacker[0], attacker[1] + 0.8, attacker[2]]}
        size={[0.36, 0.36, 0.36]}
        color={DARK}
        highlighted={highlight.has('attacker')}
        reducedMotion={reducedMotion}
      />

      {/* Your own computer: see-through walls round everything */}
      {(
        [
          [
            [0, 1, -5.4],
            [15.4, 2, 0.1],
          ],
          [
            [0, 1, 3.4],
            [15.4, 2, 0.1],
          ],
          [
            [-7.7, 1, -1],
            [0.1, 2, 8.8],
          ],
          [
            [7.7, 1, -1],
            [0.1, 2, 8.8],
          ],
        ] as [Vec3, Vec3][]
      ).map(([position, size], i) => (
        <Block
          key={`computer-${i}`}
          position={boxed ? position : [position[0], -3, position[2]]}
          size={size}
          color={GLASS}
          opacity={0.25}
          highlighted={highlight.has('computer')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The trust boundaries: glass walls B1 to B4 */}
      {WALLS.map((wall) => (
        <Block
          key={wall.id}
          position={walls ? wall.position : [wall.position[0], HIDDEN_Y, wall.position[2]]}
          size={wall.size}
          color={GLASS}
          opacity={0.45}
          highlighted={highlight.has(wall.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Threats where data crosses: flat pink warnings, which rise into tall green shields once fixed */}
      {THREATS.map((threat) => {
        const shielded = shields && threat.fixed;
        const [x, z] = threat.at;
        const lit =
          highlight.has('threats') ||
          (threat.endpoint && highlight.has('b1-threats')) ||
          (shielded && highlight.has('shields'));
        return (
          <Block
            key={threat.id}
            position={!threats ? [x, HIDDEN_Y, z] : shielded ? [x, 1.4, z] : [x, 1.08, z]}
            size={shielded ? [0.3, 0.8, 0.3] : [0.45, 0.15, 0.45]}
            color={shielded ? palette.teal : palette.pink}
            highlighted={lit}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A request to POST /orders, travelling from the app to wall B1 */}
      <Block
        position={request ? [-3.1, 0.5, -0.6] : [-4.6, HIDDEN_Y, -1.2]}
        size={[0.4, 0.3, 0.3]}
        color={palette.teal}
        highlighted={highlight.has('request')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
