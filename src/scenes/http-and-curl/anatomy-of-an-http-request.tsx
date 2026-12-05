import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './anatomy-of-an-http-request.meta';

/**
 * HTTP & curl · Anatomy of an HTTP Request — a request and a response stacked like two order slips, each with a
 * start line split in three, header strips, a gap for the blank line and a body. The request's body (and its
 * Content-Type and Content-Length headers) slide in when it has one, and the terminal behind them shows curl -v
 * with an arrow to each side.
 */

const REQUEST_X = -1.8;
const RESPONSE_X = 1.8;

/** A start line's three pieces as offsets and widths: method, target, version (request) or version, code, reason. */
const REQUEST_LINE: readonly { dx: number; width: number }[] = [
  { dx: -0.85, width: 0.5 },
  { dx: 0.05, width: 1.1 },
  { dx: 0.9, width: 0.5 },
];
const STATUS_LINE: readonly { dx: number; width: number }[] = [
  { dx: -0.85, width: 0.5 },
  { dx: -0.2, width: 0.6 },
  { dx: 0.6, width: 0.9 },
];

/** Header strips, top to bottom. The last two in a request only appear when it has a body. */
const HEADER_Y: readonly number[] = [2.05, 1.8, 1.55, 1.3, 1.05];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const hasBody = stepId === 'request-body' || stepId === 'a-request-with-a-body';
  const verbose = stepId === 'curl-verbose';
  const requestGlow = highlight.has('request');
  const responseGlow = highlight.has('response');

  return (
    <>
      <Lights />
      <Floor />
      {/* The terminal behind the two stacks, where curl -v prints */}
      <Block
        position={[0, 1.9, -1.8]}
        size={[6, 3.2, 0.2]}
        color={palette.slate}
        highlighted={highlight.has('terminal')}
        reducedMotion={reducedMotion}
      />
      {/* curl -v's arrows: > towards the request, < towards the response */}
      {[REQUEST_X / 2, RESPONSE_X / 2].map((x, i) => (
        <Block
          key={`arrow-${i}`}
          position={[x, verbose ? 3 : -0.6, -0.9]}
          size={[0.5, 0.2, 0.9]}
          color={palette.yellow}
          highlighted={highlight.has('arrows')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The request: request line in three pieces */}
      {REQUEST_LINE.map((piece, i) => (
        <Block
          key={`request-line-${i}`}
          position={[REQUEST_X + piece.dx, 2.45, 0]}
          size={[piece.width, 0.35, 0.8]}
          color={palette.violet}
          highlighted={requestGlow || highlight.has('request-line')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Request headers: three always, two more (Content-Type, Content-Length) when there's a body */}
      {HEADER_Y.map((y, i) => {
        const shown = i < 3 || hasBody;
        return (
          <Block
            key={`request-header-${i}`}
            position={[REQUEST_X, shown ? y : -0.6, 0]}
            size={[2.3, 0.18, 0.8]}
            color={palette.yellow}
            highlighted={requestGlow || highlight.has('request-headers') || (i >= 3 && highlight.has('request-body'))}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {/* The request body, below the gap that is the blank line */}
      <Block
        position={[REQUEST_X, hasBody ? 0.4 : -0.6, 0]}
        size={[2.3, 0.6, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('request-body')}
        reducedMotion={reducedMotion}
      />

      {/* The response: status line in three pieces */}
      {STATUS_LINE.map((piece, i) => (
        <Block
          key={`status-line-${i}`}
          position={[RESPONSE_X + piece.dx, 2.45, 0]}
          size={[piece.width, 0.35, 0.8]}
          color={palette.teal}
          highlighted={responseGlow || highlight.has('status-line')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Response headers */}
      {HEADER_Y.slice(0, 4).map((y, i) => (
        <Block
          key={`response-header-${i}`}
          position={[RESPONSE_X, y, 0]}
          size={[2.3, 0.18, 0.8]}
          color={palette.yellow}
          highlighted={responseGlow || highlight.has('response-headers')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The response body, below the blank line */}
      <Block
        position={[RESPONSE_X, 0.4, 0]}
        size={[2.3, 0.6, 0.8]}
        color={palette.orange}
        highlighted={responseGlow || highlight.has('response-body')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
