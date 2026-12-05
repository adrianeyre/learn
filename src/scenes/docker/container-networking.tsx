import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './container-networking.meta';

/**
 * Docker · Container Networking — your computer as a platform holding Docker
 * networks (flat pads). The café container starts on the default bridge, gets
 * a published port, moves to cafe-net where curl finds it by name, and a
 * container on other-net cannot reach it.
 */

const STEPS = [
  'own-network',
  'publish-a-port',
  'user-defined-network',
  'find-by-name',
  'separate-networks',
  'tidy-up',
] as const;

const BRIDGE_X = -3.3;
const CAFE_NET_X = 0.3;
const OTHER_NET_X = 3.6;
const PAD_Y = 0.35;

/** A flat, see-through pad standing for one Docker network. */
function NetworkPad({
  x,
  width,
  color,
  highlighted,
  reducedMotion,
}: {
  x: number;
  width: number;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Block
      position={[x, PAD_Y, 0]}
      size={[width, 0.1, 2.6]}
      color={color}
      opacity={0.75}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const tidy = stepId === 'tidy-up';
  const cafeRunning = index >= 0 && !tidy;
  const published = index >= 1 && !tidy;
  const ownNetworks = index >= 2 && !tidy;
  const curlRunning = index >= 3 && !tidy;
  const otherNet = index >= 4 && !tidy;

  const cafeX = ownNetworks ? CAFE_NET_X - 0.9 : BRIDGE_X;
  const cafe: Vec3 = [cafeX, 0.9, 0];
  const curl: Vec3 = [CAFE_NET_X + 1, 0.8, 0];

  return (
    <>
      <Lights />
      <Floor />
      {/* Your computer (the host) */}
      <Block
        position={[0, 0.15, 0]}
        size={[10, 0.3, 5]}
        color={palette.slate}
        highlighted={highlight.has('host')}
        reducedMotion={reducedMotion}
      />
      {/* Built-in default bridge network */}
      <NetworkPad
        x={BRIDGE_X}
        width={2.4}
        color={palette.teal}
        highlighted={highlight.has('bridge')}
        reducedMotion={reducedMotion}
      />
      {/* User-defined network cafe-net */}
      {ownNetworks ? (
        <NetworkPad
          x={CAFE_NET_X}
          width={3.8}
          color={palette.violet}
          highlighted={highlight.has('cafe-net')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* A second, separate network */}
      {otherNet ? (
        <>
          <NetworkPad
            x={OTHER_NET_X}
            width={2}
            color={palette.orange}
            highlighted={highlight.has('other-net')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[OTHER_NET_X, 0.8, 0]}
            size={[0.8, 0.8, 0.8]}
            color={palette.pink}
            highlighted={highlight.has('stranger')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* The café container */}
      {cafeRunning ? (
        <Block
          position={cafe}
          size={[1, 1, 1]}
          color={palette.pink}
          highlighted={highlight.has('cafe')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* Published port: a plug on the host's front edge, linked to the café */}
      {published ? (
        <>
          <Block
            position={[cafeX, 0.45, 2.3]}
            size={[0.6, 0.3, 0.4]}
            color={palette.yellow}
            highlighted={highlight.has('port')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[cafeX, 0.55, 1.3]}
            size={[0.12, 0.12, 1.6]}
            color={palette.yellow}
            highlighted={highlight.has('port-link')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* curl finds the café by name on cafe-net */}
      {curlRunning ? (
        <>
          <Block
            position={curl}
            size={[0.8, 0.8, 0.8]}
            color={palette.yellow}
            highlighted={highlight.has('curl')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[(cafe[0] + 0.5 + curl[0] - 0.4) / 2, 0.9, 0]}
            size={[curl[0] - 0.4 - (cafe[0] + 0.5), 0.12, 0.12]}
            color={palette.violet}
            highlighted={highlight.has('dns-link')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* A lone container on no network (--network none) */}
      {tidy ? (
        <Block
          position={[OTHER_NET_X, 0.7, 0]}
          size={[0.8, 0.8, 0.8]}
          color={palette.pink}
          highlighted={highlight.has('none-box')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
