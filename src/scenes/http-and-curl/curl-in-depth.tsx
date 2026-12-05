import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './curl-in-depth.meta';

/**
 * HTTP & curl · curl in Depth — a laptop running curl (left) and the café's API (right), joined by a path. Four
 * input files sit on the desk behind the laptop: order.json (violet), latte.jpg (pink), a headers file (white) and
 * a config file (slate). Each Step sends or catches something: a JSON parcel, a three-part multipart parcel, a
 * redirect signpost, two saved files in front of the laptop, a timing bar along the path, and a tall trace log.
 */

const LAPTOP_X = -4.5;
const API_X = 4.5;
const HIDDEN = -1.5;
const DESK_Z = -1.4;
const FRONT_Z = 1.6;

/** The input files on the desk behind the laptop. */
const INPUTS: { id: string; x: number; color: string }[] = [
  { id: 'order-file', x: -5.7, color: palette.violet },
  { id: 'photo-file', x: -5, color: palette.pink },
  { id: 'headers-file', x: -4.3, color: '#ffffff' },
  { id: 'config-file', x: -3.6, color: palette.slate },
];

/** The timing bar's parts, in seconds-ish widths: resolve, connect, wait for the first byte, download. */
const TIMING: { id: string; width: number; color: string }[] = [
  { id: 'resolve', width: 0.2, color: palette.teal },
  { id: 'connect', width: 0.2, color: palette.yellow },
  { id: 'wait', width: 4.4, color: palette.orange },
  { id: 'download', width: 0.7, color: palette.violet },
];

const TRACE_LINES = 12;
const AMPERSAND_LINE = 5;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const showJson = step === 'send-json';
  const showForm = step === 'send-forms-and-files';
  const showRedirect = step === 'headers-and-redirects';
  const showSaved = step === 'save-the-answer' || step === 'time-a-request';
  const showTiming = step === 'time-a-request';
  const showTrace = step === 'trace-a-failing-call';

  // Timing bar parts, laid end to end from x = -3.
  const timing = TIMING.reduce<{ x: number; parts: { id: string; x: number; width: number; color: string }[] }>(
    (acc, part) => {
      acc.parts.push({ ...part, x: acc.x + part.width / 2 });
      acc.x += part.width + 0.05;
      return acc;
    },
    { x: -3, parts: [] },
  ).parts;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The laptop running curl */}
      <Block position={[LAPTOP_X, 0.1, 0]} size={[1.6, 0.2, 1.1]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[LAPTOP_X, 0.75, -0.5]} size={[1.6, 1.1, 0.1]} color="#2a2140" reducedMotion={reducedMotion} />

      {/* The café's API */}
      <Block position={[API_X, 1, 0]} size={[1.3, 2, 1.3]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* The path */}
      <Block position={[0, 0.02, 0]} size={[7.4, 0.04, 0.6]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* Input files on the desk */}
      {INPUTS.map((file) => (
        <Block
          key={file.id}
          position={[file.x, 0.3, DESK_Z]}
          size={[0.5, 0.6, 0.08]}
          color={file.color}
          highlighted={highlight.has(file.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A JSON parcel on its way */}
      <Block
        position={[-1, showJson ? 0.3 : HIDDEN, 0]}
        size={[0.9, 0.5, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('json-parcel')}
        reducedMotion={reducedMotion}
      />

      {/* A multipart parcel: message, rating and photo parts stacked */}
      {[
        { id: 'message', y: 0.15, color: '#ffffff', h: 0.22 },
        { id: 'rating', y: 0.4, color: '#ffffff', h: 0.2 },
        { id: 'photo', y: 0.78, color: palette.pink, h: 0.5 },
      ].map((part) => (
        <Block
          key={`part-${part.id}`}
          position={[-1, showForm ? part.y : HIDDEN, 0]}
          size={[0.9, part.h, 0.6]}
          color={part.color}
          highlighted={highlight.has('form-parcel')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A request with header labels, a redirect signpost and the new address */}
      <Block
        position={[-1.5, showRedirect ? 0.3 : HIDDEN, 0]}
        size={[0.9, 0.5, 0.6]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />
      {[0, 1].map((i) => (
        <Block
          key={`label-${i}`}
          position={[-1.5, showRedirect ? 0.6 + i * 0.11 : HIDDEN, 0]}
          size={[0.95, 0.08, 0.65]}
          color="#ffffff"
          highlighted={highlight.has('headers-file')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[1.5, showRedirect ? 0.8 : HIDDEN, 0.5]}
        size={[0.12, 1.6, 0.12]}
        color={palette.yellow}
        highlighted={highlight.has('detour')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.5, showRedirect ? 0.25 : HIDDEN, -1.6]}
        size={[0.7, 0.5, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('detour')}
        reducedMotion={reducedMotion}
      />

      {/* Saved files in front of the laptop: headers (-D) and body (-o) */}
      <Block
        position={[-5.1, showSaved ? 0.3 : HIDDEN, FRONT_Z]}
        size={[0.5, 0.6, 0.08]}
        color="#ffffff"
        highlighted={highlight.has('saved-headers')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-4.3, showSaved ? 0.3 : HIDDEN, FRONT_Z]}
        size={[0.5, 0.6, 0.08]}
        color={palette.violet}
        highlighted={highlight.has('saved-body')}
        reducedMotion={reducedMotion}
      />

      {/* The timing bar along the path */}
      {timing.map((part) => (
        <Block
          key={part.id}
          position={[part.x, showTiming ? 0.15 : HIDDEN, FRONT_Z]}
          size={[part.width, 0.3, 0.4]}
          color={part.color}
          highlighted={highlight.has('timing-bar') && part.id === 'wait'}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The trace log: one strip per line, one of them the body with the & in it */}
      {Array.from({ length: TRACE_LINES }, (_, i) => (
        <Block
          key={`trace-${i}`}
          position={[-6.4, showTrace ? 0.1 + i * 0.2 : HIDDEN, 0.8]}
          size={[1.1, 0.14, 0.5]}
          color={i === AMPERSAND_LINE ? palette.pink : '#ffffff'}
          highlighted={highlight.has('ampersand') && i === AMPERSAND_LINE}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
