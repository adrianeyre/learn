import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './http-over-the-wire.meta';

/**
 * Networking for Developers · HTTP Over the Wire — the toolbox (teal) and the proxy (violet) are joined by a grey
 * pipe, the TCP connection. Yellow requests go right and pink responses come back; keep-alive sends a second
 * request down the same pipe, HTTP/2 runs three streams side by side, and HTTP/3 breaks the pipe into QUIC pieces.
 */

const STEPS = [
  'http-rides-on-tcp',
  'curl-verbose',
  'the-request',
  'the-response',
  'http-by-hand',
  'keep-alive',
  'http2',
  'http3',
] as const;

const TOOLBOX_X = -4.5;
const PROXY_X = 1;
const MENU_X = 4.2;
const PIPE_FROM = TOOLBOX_X + 0.6;
const PIPE_TO = PROXY_X - 0.7;
const PIPE_Y = 0.6;
const HIDDEN = -1.5;
const STREAM_COLOURS = [palette.yellow, palette.pink, palette.teal] as const;
const QUIC_PIECES = 6;

function shown(position: Vec3, visible: boolean): Vec3 {
  return visible ? position : [position[0], HIDDEN, position[2]];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const connected = index >= 0;
  const quic = index === 7;
  const streams = index >= 6;
  const oneAtATime = index >= 1 && index <= 5;
  const pipeLength = PIPE_TO - PIPE_FROM;

  // Requests travel right, responses travel left.
  const requestX = index === 3 ? PIPE_FROM + pipeLength * 0.2 : PIPE_FROM + pipeLength * 0.6;
  const responseX = index === 3 ? PIPE_FROM + pipeLength * 0.55 : PIPE_FROM + pipeLength * 0.25;
  const showResponse = index === 1 || index === 3;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The toolbox */}
      <Block
        position={[TOOLBOX_X, 0.6, 0]}
        size={[1.2, 1.2, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('toolbox')}
        reducedMotion={reducedMotion}
      />

      {/* The proxy, and the two menu services behind it */}
      <Block
        position={[PROXY_X, 0.7, 0]}
        size={[1.4, 1.4, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('proxy')}
        reducedMotion={reducedMotion}
      />
      {[-0.9, 0.9].map((z) => (
        <Block
          key={z}
          position={[MENU_X, 0.45, z]}
          size={[0.9, 0.9, 0.9]}
          color={palette.orange}
          highlighted={highlight.has('menu')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={shown([(PROXY_X + MENU_X) / 2, 0.45, -0.9], index === 3)}
        size={[MENU_X - PROXY_X - 1.1, 0.08, 0.08]}
        color={palette.slate}
        highlighted={highlight.has('menu-link')}
        reducedMotion={reducedMotion}
      />

      {/* The TCP connection: one solid pipe (HTTP/1.1 and HTTP/2) */}
      <Block
        position={shown([(PIPE_FROM + PIPE_TO) / 2, PIPE_Y, 0], connected && !quic)}
        size={[pipeLength, 0.5, 1.2]}
        color={palette.slate}
        opacity={0.45}
        highlighted={highlight.has('connection')}
        reducedMotion={reducedMotion}
      />

      {/* QUIC over UDP: the pipe in separate pieces */}
      {Array.from({ length: QUIC_PIECES }, (_, i) => {
        const piece = pipeLength / QUIC_PIECES;
        return (
          <Block
            key={`quic-${i}`}
            position={shown([PIPE_FROM + piece * (i + 0.5), PIPE_Y, 0], quic)}
            size={[piece * 0.7, 0.5, 1.2]}
            color={palette.slate}
            opacity={0.45}
            highlighted={highlight.has('quic')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* HTTP/1.1: a request, a response, and with keep-alive a second request behind the first */}
      <Block
        position={shown([requestX, PIPE_Y, 0], oneAtATime)}
        size={index === 2 ? [0.9, 0.42, 0.9] : [0.6, 0.36, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('request')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([responseX, PIPE_Y, 0], showResponse)}
        size={index === 3 ? [0.9, 0.42, 0.9] : [0.6, 0.36, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('response')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([PIPE_FROM + pipeLength * 0.25, PIPE_Y, 0], index === 5)}
        size={[0.6, 0.36, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('second-request')}
        reducedMotion={reducedMotion}
      />

      {/* HTTP/2 and HTTP/3: three streams side by side */}
      {STREAM_COLOURS.map((colour, i) => (
        <Block
          key={`stream-${i}`}
          position={shown([PIPE_FROM + pipeLength * (0.35 + i * 0.12), PIPE_Y, -0.38 + i * 0.38], streams)}
          size={[0.4, 0.3, 0.3]}
          color={colour}
          highlighted={highlight.has('streams')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
