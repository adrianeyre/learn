import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './evolving-an-architecture.meta';

/**
 * Software Architecture Styles · Evolving an Architecture — the café's monolith (Ordering on top of Supplies, with
 * route tiles on its front) behind the router. A big-bang rewrite stands alone at the back, then fades; green vines
 * start to climb the monolith; a see-through Stock service rises beside it, fed by an event line; the GET /stock tile
 * slides across to Stock, which turns solid; last, Supplies fades away and the vines reach the top.
 */

const GREY = '#8a8fa0';
const VINE_GREEN = '#3f9b4f';
const ROD = 0.07;
const HIDDEN_Y = -3;

const ORDERING_AT: Vec3 = [-1.5, 2.35, 0];
const SUPPLIES_AT: Vec3 = [-1.5, 0.85, 0];
const STOCK_AT: Vec3 = [2.8, 1.05, 0];
const TILE: Vec3 = [0.9, 0.35, 0.1];
const STOCK_TILE_OLD: Vec3 = [-1.5, 0.85, 1.05];
const STOCK_TILE_NEW: Vec3 = [2.8, 1.05, 0.85];

/** The monolith's four corners, where the vines climb. */
const CORNERS: [number, number][] = [
  [-3.05, -1.05],
  [-3.05, 1.05],
  [0.05, -1.05],
  [0.05, 1.05],
];

/** The Lesson's Steps, in order; the Scene grows a little more at each one. */
const ORDER = [
  'big-bang-rewrites',
  'the-strangler-fig',
  'bring-in-the-shadow',
  'shadow-and-compare',
  'route-one-endpoint',
  'finish-the-job',
];

/** How high the vines have climbed at each Step. */
const VINE_HEIGHT: Record<string, number> = {
  'the-strangler-fig': 1,
  'bring-in-the-shadow': 1,
  'shadow-and-compare': 1.2,
  'route-one-endpoint': 2,
  'finish-the-job': 2.95,
};

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const rewriteShown = stepId === 'big-bang-rewrites';
  const stockShown = at >= ORDER.indexOf('bring-in-the-shadow');
  const routed = at >= ORDER.indexOf('route-one-endpoint');
  const suppliesGone = stepId === 'finish-the-job';
  const vine = (stepId !== null && VINE_HEIGHT[stepId]) || 0;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The monolith: Ordering on top, Supplies below */}
      <Block
        position={ORDERING_AT}
        size={[3, 1.3, 2]}
        color={palette.orange}
        highlighted={highlight.has('monolith')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={SUPPLIES_AT}
        size={[3, 1.5, 2]}
        color={palette.yellow}
        opacity={suppliesGone ? 0.12 : 1}
        highlighted={highlight.has('supplies') || highlight.has('monolith')}
        reducedMotion={reducedMotion}
      />

      {/* Route tiles on the monolith's front: GET /menu and POST /orders stay; GET /stock moves to Stock */}
      <Block
        position={[-2.2, 2.35, 1.05]}
        size={TILE}
        color={palette.slate}
        highlighted={highlight.has('routes')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.8, 2.35, 1.05]}
        size={TILE}
        color={palette.slate}
        highlighted={highlight.has('routes')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={routed ? STOCK_TILE_NEW : STOCK_TILE_OLD}
        size={TILE}
        color={palette.slate}
        highlighted={highlight.has('stock-route') || highlight.has('routes')}
        reducedMotion={reducedMotion}
      />

      {/* The router, the café's front door */}
      <Block
        position={[-0.3, 0.3, 3]}
        size={[2.6, 0.5, 0.7]}
        color={palette.violet}
        highlighted={highlight.has('router')}
        reducedMotion={reducedMotion}
      />

      {/* The new Stock service: see-through in shadow, solid once it answers GET /stock */}
      <Block
        position={stockShown ? STOCK_AT : [STOCK_AT[0], HIDDEN_Y, STOCK_AT[2]]}
        size={[1.6, 1.9, 1.6]}
        color={palette.teal}
        opacity={routed ? 1 : 0.4}
        highlighted={highlight.has('stock')}
        reducedMotion={reducedMotion}
      />
      {/* The order-placed events, from Ordering to Stock */}
      <Block
        position={stockShown ? [1.025, 1.9, 0] : [1.025, HIDDEN_Y, 0]}
        size={[1.95, ROD, ROD]}
        color={palette.pink}
        highlighted={highlight.has('event')}
        reducedMotion={reducedMotion}
      />

      {/* A big-bang rewrite, being built on the side with nothing joined to it */}
      <Block
        position={rewriteShown ? [4.4, 1.5, -3] : [4.4, HIDDEN_Y, -3]}
        size={[2.6, 2.8, 2]}
        color={GREY}
        opacity={0.3}
        highlighted={highlight.has('rewrite')}
        reducedMotion={reducedMotion}
      />

      {/* The strangler fig's vines, climbing the monolith's corners */}
      {CORNERS.map(([x, z]) => (
        <Block
          key={`vine-${x},${z}`}
          position={vine > 0 ? [x, vine / 2, z] : [x, HIDDEN_Y, z]}
          size={[0.14, vine > 0 ? vine : 0.2, 0.14]}
          color={VINE_GREEN}
          highlighted={highlight.has('vine')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
