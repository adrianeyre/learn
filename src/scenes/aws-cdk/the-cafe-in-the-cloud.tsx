import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './the-cafe-in-the-cloud.meta';

/**
 * AWS CDK in TypeScript · The Café in the Cloud — your laptop on the left (with a credentials badge once you sign
 * in), CloudFormation and the bootstrap staging bucket in the middle, and the dev café's two stacks on the right: the
 * messaging stack's queue at the back, then the café stack's menu bucket, API, place-order function and orders table.
 * A curl line and an order cube show an order going through, the function and menu glow for the change, a pink card
 * lifts for the refused deploy, and at the clean-up everything sinks except the retained log groups.
 */

const ORDER = ['get-ready', 'deploy-dev', 'place-an-order', 'change-and-diff', 'a-failed-deploy', 'clean-up'];
const HIDDEN = -2.5;
const CREAM = '#fff7ea';

const LAPTOP: Vec3 = [-6, 0.4, 0.6];
const CFN: Vec3 = [-2.2, 0.8, 0];
const STAGING: Vec3 = [-2.2, 0.5, -2.6];
const QUEUE: Vec3 = [3.5, 0.35, -3.2];
const MENU: Vec3 = [1.2, 0.6, -0.6];
const API: Vec3 = [1.6, 0.9, 2];
const FUNCTION: Vec3 = [4, 0.6, 1.4];
const TABLE: Vec3 = [6.4, 0, 0.6];
const LOGS: Vec3[] = [
  [2.4, 0.15, 3.8],
  [3.4, 0.15, 3.8],
  [4.4, 0.15, 3.8],
  [5.4, 0.15, 3.8],
  [6.4, 0.15, 3.8],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const signedIn = from('get-ready');
  const cleanedUp = from('clean-up');
  const deployed = from('deploy-dev') && !cleanedUp;
  const ordering = stepId === 'place-an-order';
  const ordered = from('place-an-order') && !cleanedUp;
  const refused = stepId === 'a-failed-deploy';

  // Lower anything that isn't there yet, or has been destroyed, into the floor.
  const at = (p: Vec3, shown: boolean): Vec3 => (shown ? p : [p[0], HIDDEN, p[2]]);

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* Your computer, and the credentials badge from aws login */}
      <Block position={LAPTOP} size={[2.2, 0.5, 1.6]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={at([LAPTOP[0], 0.85, LAPTOP[2]], signedIn)}
        size={[0.6, 0.3, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('badge')}
        reducedMotion={reducedMotion}
      />

      {/* CloudFormation, and the CDKToolkit stack's staging bucket behind it */}
      <Block position={CFN} size={[1.4, 1.6, 1.4]} color={palette.violet} reducedMotion={reducedMotion} />
      <Block
        position={at(STAGING, signedIn && !cleanedUp)}
        size={[1.2, 1, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('staging')}
        reducedMotion={reducedMotion}
      />

      {/* Dev-Messaging: the order-placed queue */}
      <Block
        position={at(QUEUE, deployed)}
        size={[3, 0.7, 0.9]}
        color={palette.yellow}
        highlighted={highlight.has('queue')}
        reducedMotion={reducedMotion}
      />

      {/* Dev-Cafe: the menu bucket, the orders API, the place-order function and the orders table */}
      <Block
        position={at(MENU, deployed)}
        size={[1.2, 1.2, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('cafe') || highlight.has('menu')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at(API, deployed)}
        size={[1.2, 1.8, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at(FUNCTION, deployed)}
        size={[1.3, 1.2, 1.3]}
        color={palette.orange}
        highlighted={highlight.has('cafe') || highlight.has('function')}
        reducedMotion={reducedMotion}
      />
      {[0.25, 0.75, 1.25].map((y) => (
        <Block
          key={`slab-${y}`}
          position={at([TABLE[0], y, TABLE[2]], deployed)}
          size={[2, 0.4, 2]}
          color={palette.teal}
          highlighted={highlight.has('cafe')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* curl: a cream line from the laptop to the API, while an order is placed */}
      <Block
        position={at([(LAPTOP[0] + API[0]) / 2, 0.08, (LAPTOP[2] + API[2]) / 2 + 0.4], ordering)}
        size={[7.4, 0.08, 0.18]}
        color={CREAM}
        highlighted={highlight.has('curl')}
        reducedMotion={reducedMotion}
      />

      {/* The latte order, saved in the table */}
      <Block
        position={at([TABLE[0], 1.7, TABLE[2]], ordered)}
        size={[0.5, 0.5, 0.5]}
        color={CREAM}
        highlighted={highlight.has('order')}
        reducedMotion={reducedMotion}
      />

      {/* The refused change: a pink card lifts above the function */}
      <Block
        position={at([FUNCTION[0], 2.2, FUNCTION[2]], refused)}
        size={[1.4, 0.8, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('refused')}
        reducedMotion={reducedMotion}
      />

      {/* Retained log groups: they rise with the café, and stay behind when it's destroyed */}
      {LOGS.map((p) => (
        <Block
          key={`log-${p[0]}`}
          position={at(p, from('deploy-dev'))}
          size={[0.7, 0.3, 0.7]}
          color={palette.slate}
          opacity={0.6}
          highlighted={highlight.has('logs')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
