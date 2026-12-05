import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './how-the-web-talks.meta';

/**
 * HTTP & curl · How the Web Talks — the client (curl) on the left and the café's server on the right, inside
 * Docker. A request glides from the client to the server and a response glides back, a URL lies in front in six
 * pieces (the fragment staying on the client's side), and three separate requests show statelessness, each later
 * carrying its own session ticket.
 */

const DOCKER_BLUE = '#3d8bff';

/** The URL's six parts, left to right: scheme, host, port, path, query and fragment. */
const URL_PARTS: readonly { x: number; width: number; color: string }[] = [
  { x: -2.6, width: 0.7, color: palette.violet },
  { x: -1.6, width: 1.1, color: palette.teal },
  { x: -0.7, width: 0.5, color: palette.yellow },
  { x: 0.35, width: 1.4, color: palette.orange },
  { x: 1.6, width: 0.9, color: palette.pink },
  { x: 2.55, width: 0.6, color: palette.slate },
];

/** Where the three separate requests stand for the stateless Steps. */
const REQUEST_X: readonly number[] = [-1.4, 0, 1.4];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const docker = stepId === 'start-the-cafe' || stepId === 'request-and-response';
  const roundTrip = stepId === 'request-and-response';
  const url = stepId === 'parts-of-a-url' || stepId === 'exploring-urls';
  const sent = stepId === 'exploring-urls';
  const separate = stepId === 'http-is-stateless' || stepId === 'remembering-you';
  const tickets = stepId === 'remembering-you';

  return (
    <>
      <Lights />
      <Floor />
      {/* The client: curl on your laptop */}
      <Block
        position={[-3.2, 0.5, 0]}
        size={[1.2, 1, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('client')}
        reducedMotion={reducedMotion}
      />
      {/* The café's server, taller, on the right */}
      <Block
        position={[3.2, 0.8, 0]}
        size={[1.2, 1.6, 1.2]}
        color={palette.orange}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />
      {/* Docker, wrapping the server */}
      {docker ? (
        <Block
          position={[3.2, 1, 0]}
          size={[2, 2.2, 2]}
          color={DOCKER_BLUE}
          opacity={0.25}
          highlighted={highlight.has('docker')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The request: starts inside the client, glides to the server along the top */}
      <Block
        position={roundTrip ? [1.6, 1.5, 0] : [-3.2, 0.5, 0]}
        size={[0.7, 0.4, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('request')}
        reducedMotion={reducedMotion}
      />
      {/* The response: starts inside the server, glides back to the client along the bottom */}
      <Block
        position={roundTrip ? [-1.6, 0.3, 0] : [3.2, 0.8, 0]}
        size={[0.7, 0.4, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('response')}
        reducedMotion={reducedMotion}
      />
      {/* The URL in six pieces; for "change one part" the sent pieces slide right and the fragment stays put */}
      {URL_PARTS.map((part, i) => {
        const isFragment = i === URL_PARTS.length - 1;
        const x = sent && !isFragment ? part.x + 0.9 : sent && isFragment ? -3.2 : part.x;
        return (
          <Block
            key={`url-${i}`}
            position={[x, url ? 0.2 : -0.6, 2.2]}
            size={[part.width, 0.36, 0.5]}
            color={part.color}
            highlighted={highlight.has('url') || (isFragment && highlight.has('fragment'))}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {/* Three separate requests, each on its own; later each carries a pink ticket (the session id) */}
      {REQUEST_X.map((x, i) => (
        <Block
          key={`request-${i}`}
          position={[x, separate ? 0.25 : -0.6, 1.2]}
          size={[0.8, 0.5, 0.6]}
          color={palette.yellow}
          highlighted={highlight.has('requests')}
          reducedMotion={reducedMotion}
        />
      ))}
      {REQUEST_X.map((x, i) => (
        <Block
          key={`ticket-${i}`}
          position={[x, tickets ? 0.65 : -0.6, 1.2]}
          size={[0.4, 0.22, 0.3]}
          color={palette.pink}
          highlighted={highlight.has('ticket')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
