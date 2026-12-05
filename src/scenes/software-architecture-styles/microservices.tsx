import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './microservices.meta';

/**
 * Software Architecture Styles · Microservices — the café starts as one slab (one process) holding Ordering,
 * Supplies and Loyalty. Loyalty slides off onto a slab of its own: a separate process. Copies of Loyalty appear
 * beside it (scaling one service alone). A slate router rises at the front door, and pink dashed lines, the network,
 * join the processes. White messages travel along them, then the network and the one shared database behind both
 * services glow as costs. Last, each service gets a see-through container box.
 */

const SLAB_H = 0.2;
const TOWER: Vec3 = [1, 1.2, 1.2];
const TOWER_Y = SLAB_H + TOWER[1] / 2;
const ORDERING_X = -0.55;
const SUPPLIES_X = 0.55;
const LOYALTY_TOGETHER_X = 1.75;
const LOYALTY_APART_X = 4;
const ROUTER_X = -4;
const HIDDEN = -2;
const DASH = 0.3;
const ROD = 0.08;
const WHITE = '#ffffff';

const COPIES = [5.4, 6.8];

/** Where the white messages sit on the network while the café is being called. */
const MESSAGES: Vec3[] = [
  [(ROUTER_X + ORDERING_X) / 2, 0.95, 0],
  [(SUPPLIES_X + LOYALTY_APART_X) / 2, 0.95, 0.2],
  [0, 0.32, 1.5],
];

/** A dashed line along x, from `x1` to `x2`, at height `y` and depth `z`. */
function dashes(x1: number, x2: number, y: number, z: number): Vec3[] {
  const count = Math.max(1, Math.floor(Math.abs(x2 - x1) / (DASH * 2)));
  return Array.from({ length: count }, (_, i) => [x1 + (x2 - x1) * ((i + 0.5) / count), y, z]);
}

const NETWORK: { id: string; from: number; to: number; y: number; z: number; needsRouter: boolean }[] = [
  { id: 'router-cafe', from: ROUTER_X + 0.7, to: ORDERING_X - 0.6, y: 0.75, z: 0, needsRouter: true },
  { id: 'cafe-loyalty', from: SUPPLIES_X + 0.6, to: LOYALTY_APART_X - 0.6, y: 0.75, z: 0.2, needsRouter: false },
  { id: 'router-loyalty', from: ROUTER_X, to: LOYALTY_APART_X, y: 0.12, z: 1.5, needsRouter: true },
];

const APART = new Set([
  'what-a-microservice-is',
  'why-teams-split',
  'split-out-loyalty',
  'run-the-services',
  'what-it-costs',
  'containers-and-compose',
]);
const ROUTER = new Set(['split-out-loyalty', 'run-the-services', 'what-it-costs', 'containers-and-compose']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const apart = stepId !== null && APART.has(stepId);
  const routerUp = stepId !== null && ROUTER.has(stepId);
  const copiesUp = stepId === 'why-teams-split';
  const messagesUp = stepId === 'run-the-services';
  const containersUp = stepId === 'containers-and-compose';
  const loyaltyX = apart ? LOYALTY_APART_X : LOYALTY_TOGETHER_X;

  const show = (visible: boolean, at: Vec3): Vec3 => (visible ? at : [at[0], HIDDEN, at[2]]);

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The cafe process's slab: wide enough for Loyalty too while they're one process */}
      <Block
        position={apart ? [0, SLAB_H / 2, 0] : [0.6, SLAB_H / 2, 0]}
        size={apart ? [2.6, SLAB_H, 2] : [3.8, SLAB_H, 2]}
        color={palette.slate}
        highlighted={highlight.has('processes')}
        reducedMotion={reducedMotion}
      />
      {/* Ordering and Supplies stay together in the cafe service */}
      <Block
        position={[ORDERING_X, TOWER_Y, 0]}
        size={TOWER}
        color={palette.orange}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SUPPLIES_X, TOWER_Y, 0]}
        size={TOWER}
        color={palette.teal}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />

      {/* Loyalty, and the slab of its own process once it's split out */}
      <Block
        position={[loyaltyX, TOWER_Y, 0]}
        size={TOWER}
        color={palette.violet}
        highlighted={highlight.has('loyalty')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={show(apart, [LOYALTY_APART_X, SLAB_H / 2, 0])}
        size={[1.6, SLAB_H, 2]}
        color={palette.slate}
        highlighted={highlight.has('loyalty') || highlight.has('processes')}
        reducedMotion={reducedMotion}
      />

      {/* More copies of Loyalty alone: scaling one service */}
      {COPIES.map((x) => (
        <Block
          key={`copy-${x}`}
          position={show(copiesUp, [x, TOWER_Y, 0])}
          size={TOWER}
          color={palette.violet}
          opacity={0.55}
          highlighted={highlight.has('copies')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The router: the front door, on its own slab */}
      <Block
        position={show(routerUp, [ROUTER_X, 0.65, 0])}
        size={[1.2, 0.9, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('router')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={show(routerUp, [ROUTER_X, 0.5, 0.65])}
        size={[0.5, 0.6, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('router')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={show(routerUp, [ROUTER_X, SLAB_H / 2, 0])}
        size={[1.6, SLAB_H, 2]}
        color={palette.slate}
        highlighted={highlight.has('processes')}
        reducedMotion={reducedMotion}
      />

      {/* The network between processes, drawn as pink dashes: every hop is a cost */}
      {NETWORK.flatMap((line) =>
        dashes(line.from, line.to, line.y, line.z).map((at) => (
          <Block
            key={`${line.id}-${at[0].toFixed(2)}`}
            position={show(apart && (!line.needsRouter || routerUp), at)}
            size={[DASH, ROD * 1.5, ROD * 1.5]}
            color={palette.pink}
            highlighted={highlight.has('network')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* Messages travelling along the network */}
      {MESSAGES.map((at) => (
        <Block
          key={`message-${at.join(',')}`}
          position={show(messagesUp, at)}
          size={[0.3, 0.22, 0.22]}
          color={WHITE}
          highlighted={highlight.has('messages')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* One database, still shared by both services, with a pipe to each */}
      <Block
        position={[1.9, 0.3, -2.7]}
        size={[4.6, 0.6, 1]}
        color={palette.slate}
        highlighted={highlight.has('database')}
        reducedMotion={reducedMotion}
      />
      {[0, loyaltyX].map((x, i) => (
        <Block
          key={`pipe-${i}`}
          position={[x, 0.3, -1.4]}
          size={[ROD * 1.5, ROD * 1.5, 1.6]}
          color={palette.slate}
          highlighted={highlight.has('database')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Containers: a see-through box around each service */}
      {[
        { x: ROUTER_X, w: 1.8 },
        { x: 0, w: 2.8 },
        { x: LOYALTY_APART_X, w: 1.8 },
      ].map((box) => (
        <Block
          key={`container-${box.x}`}
          position={show(containersUp, [box.x, 0.95, 0])}
          size={[box.w, 1.9, 2.2]}
          color={palette.yellow}
          opacity={0.2}
          highlighted={highlight.has('containers')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
