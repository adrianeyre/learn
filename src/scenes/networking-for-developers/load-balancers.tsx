import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './load-balancers.meta';

/**
 * Networking for Developers · Load Balancers — the café's nginx load balancer
 * in front of menu-1 and menu-2. Request tokens queue in front of each server
 * to show how each rule shares them out: round robin ignores a slow request,
 * least connections avoids it, a stopped server is left out after one failed
 * attempt, and sticky sessions keep each visitor's requests on one server.
 */

const BALANCER_X = -2;
const SERVER_X = 3.5;
const MENU_1 = -1.2;
const MENU_2 = 1.2;
const EXTRA_BACK = -3.4;
const EXTRA_FRONT = 3.4;
const EXTRA = [EXTRA_BACK, EXTRA_FRONT];
const Y = 0.5;

type Token = { z: number; color: string; key: string };

/** Requests queued in front of each server, for each Step. */
function tokensFor(stepId: string | null): Token[] {
  const at = (z: number, n: number, color: string = palette.teal, tag = 't') =>
    Array.from({ length: n }, (_, i) => ({ z, color, key: `${tag}-${z}-${i}` }));
  switch (stepId) {
    case 'share-the-work':
    case 'round-robin':
      return [...at(MENU_1, 2), ...at(MENU_2, 2)];
    case 'least-connections':
      return at(MENU_2, 4);
    case 'health-checks':
      return at(MENU_1, 4);
    case 'sticky-sessions':
      return [...at(MENU_1, 3, palette.orange, 'o'), ...at(MENU_2, 3, palette.yellow, 'y')];
    case 'load-balancers-everywhere':
      return [...at(MENU_1, 1), ...at(MENU_2, 1), ...at(EXTRA_BACK, 1), ...at(EXTRA_FRONT, 1)];
    default:
      return [];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const slow = stepId === 'round-robin' || stepId === 'least-connections';
  const menu2Down = stepId === 'health-checks';
  const layers = stepId === 'layer-4-and-layer-7';
  const scaled = stepId === 'load-balancers-everywhere';
  const servers = scaled ? [MENU_1, MENU_2, ...EXTRA] : [MENU_1, MENU_2];
  const queued = new Map<number, number>();

  return (
    <>
      <Lights />
      <Floor />

      {/* The load balancer: split into layer 4 (below) and layer 7 (above) in one Step */}
      {layers ? (
        <>
          <Block
            position={[BALANCER_X, 0.35, 0]}
            size={[1.3, 0.7, 1.6]}
            color={palette.slate}
            highlighted={highlight.has('layers')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[BALANCER_X, 1.25, 0]}
            size={[1.3, 0.9, 1.6]}
            color={palette.violet}
            highlighted={highlight.has('layers')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : (
        <Block
          position={[BALANCER_X, 0.8, 0]}
          size={[1.3, 1.6, 1.6]}
          color={palette.violet}
          highlighted={highlight.has('balancer')}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Lines from the balancer to each server */}
      {servers.map((z) => (
        <Block
          key={`line-${z}`}
          position={[(BALANCER_X + SERVER_X) / 2, Y - 0.3, z]}
          size={[SERVER_X - BALANCER_X - 1, 0.06, 0.06]}
          color={palette.slate}
          opacity={menu2Down && z === MENU_2 ? 0.25 : 1}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The servers */}
      {servers.map((z) => {
        const extra = EXTRA.includes(z);
        const down = menu2Down && z === MENU_2;
        return (
          <Block
            key={`server-${z}`}
            position={[SERVER_X, 0.5, z]}
            size={[1, 1, 1]}
            color={down ? palette.pink : extra ? palette.slate : palette.teal}
            opacity={down ? 0.3 : 1}
            highlighted={(highlight.has('servers') && !down) || (down && highlight.has('down'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A slow request, busy at menu-1 */}
      {slow ? (
        <Block
          position={[SERVER_X, 1.35, MENU_1]}
          size={[0.7, 0.7, 0.7]}
          color={palette.orange}
          highlighted={highlight.has('slow')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The one failed attempt to reach menu-2 */}
      {menu2Down ? (
        <Block
          position={[(BALANCER_X + SERVER_X) / 2 + 0.6, Y, MENU_2]}
          size={[0.32, 0.32, 0.32]}
          color={palette.pink}
          highlighted={highlight.has('failed')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Requests queued in front of each server */}
      {tokensFor(stepId).map((token) => {
        const n = queued.get(token.z) ?? 0;
        queued.set(token.z, n + 1);
        return (
          <Block
            key={token.key}
            position={[SERVER_X - 0.85 - n * 0.4, Y, token.z]}
            size={[0.3, 0.3, 0.3]}
            color={token.color}
            highlighted={highlight.has('requests') || highlight.has('sticky')}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
