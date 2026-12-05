import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './headers-content-types.meta';

/**
 * HTTP & curl · Headers & Content Types — a laptop running curl (left) and the café's API (right). A request is a
 * parcel: a body box with thin label strips (headers) stacked on top. Its Content-Type label is violet and its
 * Accept label yellow. An answer parcel comes back with a taller stack. In front of the API, the same menu comes
 * back as three bodies (violet JSON, teal text, yellow CSV) and an empty grey slot for XML (406). For charsets, the
 * text body opens into a row of byte blocks where é and £ take two blocks each.
 */

const LAPTOP_X = -4.5;
const API_X = 4.5;
const HIDDEN = -1.5;
const REQUEST_X = -2.6;
const ANSWER_X = 2.6;
const LABEL_H = 0.08;

/** A stack of thin label strips on top of a parcel, starting just above `baseY`. */
function labelY(baseY: number, i: number): number {
  return baseY + LABEL_H / 2 + i * (LABEL_H + 0.03);
}

/** Bytes of "Café £", as blocks: 1 for each plain letter, 2 for é and £ (shown in pink). */
const BYTES: { wide: boolean }[] = [
  { wide: false },
  { wide: false },
  { wide: false },
  { wide: true },
  { wide: false },
  { wide: true },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const withBody = [
    'what-headers-are',
    'content-type',
    'accept',
    'content-negotiation',
    'character-encodings',
  ].includes(step);
  const extraHeader = step === 'request-headers';
  const showContentType = ['content-type', 'accept'].includes(step);
  const showAccept = ['accept', 'content-negotiation', 'character-encodings'].includes(step);
  const showAnswer = step === 'response-headers';
  const showMenus = step === 'content-negotiation' || step === 'character-encodings';
  const showBytes = step === 'character-encodings';

  const requestBodyY = 0.3;
  const requestTop = requestBodyY + 0.25;
  const answerTop = 0.55;

  // The request's labels: Host, User-Agent, Accept, then (when used) Content-Type and one added with -H.
  const requestLabels: { id: string; color: string; shown: boolean }[] = [
    { id: 'host', color: '#ffffff', shown: true },
    { id: 'user-agent', color: '#ffffff', shown: true },
    { id: 'accept', color: showAccept ? palette.yellow : '#ffffff', shown: true },
    { id: 'content-type', color: palette.violet, shown: showContentType },
    { id: 'custom', color: palette.teal, shown: extraHeader },
  ];
  const shownLabels = requestLabels.filter((label) => label.shown).map((label) => label.id);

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

      {/* The request parcel: a body box (only when there is a body) and its header labels */}
      <Block
        position={[REQUEST_X, withBody ? requestBodyY : HIDDEN, 0]}
        size={[1, 0.5, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('request-body')}
        reducedMotion={reducedMotion}
      />
      {requestLabels.map((label) => {
        const y = label.shown ? labelY(withBody ? requestTop : 0.06, shownLabels.indexOf(label.id)) : HIDDEN;
        return (
          <Block
            key={label.id}
            position={[REQUEST_X, y, 0]}
            size={[1.05, LABEL_H, 0.75]}
            color={label.color}
            highlighted={
              highlight.has('request-labels') ||
              (label.id === 'content-type' && highlight.has('content-type-label')) ||
              (label.id === 'accept' && highlight.has('accept-label'))
            }
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The answer parcel and its taller stack of labels */}
      <Block
        position={[ANSWER_X, showAnswer ? 0.3 : HIDDEN, 0]}
        size={[1, 0.5, 0.7]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: 8 }, (_, i) => (
        <Block
          key={`answer-label-${i}`}
          position={[ANSWER_X, showAnswer ? labelY(answerTop, i) : HIDDEN, 0]}
          size={[1.05, LABEL_H, 0.75]}
          color={i === 0 ? palette.violet : '#ffffff'}
          highlighted={highlight.has('answer-labels')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* One menu, three formats (and an empty slot for XML) in front of the API */}
      {[
        { id: 'json', x: -0.6, color: palette.violet },
        { id: 'text', x: 0.6, color: palette.teal },
        { id: 'csv', x: 1.8, color: palette.yellow },
        { id: 'xml', x: 3, color: palette.slate },
      ].map((menu) => (
        <Block
          key={menu.id}
          position={[menu.x, showMenus ? (menu.id === 'xml' ? 0.05 : 0.35) : HIDDEN, 2]}
          size={menu.id === 'xml' ? [0.9, 0.1, 0.9] : [0.9, 0.7, 0.9]}
          color={menu.color}
          opacity={menu.id === 'xml' ? 0.5 : 1}
          highlighted={highlight.has('menus') && menu.id !== 'xml'}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* "Café £" as bytes: é and £ take two blocks each */}
      {BYTES.reduce<{ x: number; blocks: { position: Vec3; width: number; wide: boolean }[] }>(
        (acc, b) => {
          const width = b.wide ? 0.62 : 0.3;
          acc.blocks.push({ position: [acc.x + width / 2, 0.15, 3.3], width, wide: b.wide });
          acc.x += width + 0.08;
          return acc;
        },
        { x: -1.2, blocks: [] },
      ).blocks.map((b, i) => (
        <Block
          key={`byte-${i}`}
          position={showBytes ? b.position : [b.position[0], HIDDEN, b.position[2]]}
          size={[b.width, 0.3, 0.3]}
          color={b.wide ? palette.pink : palette.teal}
          highlighted={highlight.has('bytes') && b.wide}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
