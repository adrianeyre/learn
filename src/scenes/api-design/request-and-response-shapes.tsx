import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './request-and-response-shapes.meta';

/**
 * API Design · Request & Response Shapes — an order's fields start as a jumble of odd-sized blocks. A tray (the
 * envelope) slides in and the fields line up inside it, all one size; the total (gold, with a small currency block)
 * and the date (violet) light up. A glass wall (the response model) keeps the pink cost price and the grey till
 * block inside the server. Finally a field with the wrong shape bounces off the tray onto the floor: 422.
 */

const TRAY_X = -1;
const TRAY_Z = 0.6;
const HIDDEN: Vec3 = [0, -2, 0];

interface Field {
  id: string;
  color: string;
  /** Where it lies, and how big it is, before the shapes are made consistent. */
  jumble: { position: Vec3; size: Vec3 };
}

/** The order's fields, in the order they line up in the tray. */
const FIELDS: Field[] = [
  { id: 'id', color: palette.slate, jumble: { position: [-3.6, 0.3, 1.4], size: [0.5, 0.6, 0.5] } },
  { id: 'customer-id', color: palette.teal, jumble: { position: [-2.2, 0.15, -0.6], size: [1.1, 0.3, 0.6] } },
  { id: 'lines', color: palette.orange, jumble: { position: [-0.9, 0.45, 1.6], size: [0.6, 0.9, 0.4] } },
  { id: 'money', color: palette.yellow, jumble: { position: [0.4, 0.1, -0.3], size: [1.3, 0.2, 0.9] } },
  { id: 'status', color: palette.teal, jumble: { position: [-1.6, 0.25, 0.4], size: [0.4, 0.5, 0.8] } },
  { id: 'date', color: palette.violet, jumble: { position: [1.4, 0.35, 1.5], size: [0.9, 0.7, 0.3] } },
];
const SLOT_SIZE: Vec3 = [0.6, 0.5, 0.6];

function slot(index: number): Vec3 {
  return [TRAY_X - 2.1 + index * 0.75, 0.4, TRAY_Z];
}

const JUMBLED = new Set(['shapes-that-dont-match']);
const WALLED = new Set(['models-and-response-models', 'requests-that-dont-fit']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const jumbled = stepId === null || JUMBLED.has(stepId);
  const walled = stepId !== null && WALLED.has(stepId);
  const rejected = stepId === 'requests-that-dont-fit';
  const moneyIndex = FIELDS.findIndex((f) => f.id === 'money');
  const moneySlot = slot(moneyIndex);

  return (
    <>
      <Lights />
      <Floor />

      {/* The café's server, on the right */}
      <Block position={[4, 1, 0]} size={[1.4, 2, 1.4]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* The envelope: a tray with low walls, and room left over at the end */}
      <Block
        position={jumbled ? [TRAY_X, -0.5, TRAY_Z] : [TRAY_X, 0.06, TRAY_Z]}
        size={[5.6, 0.12, 1.2]}
        color="#ffffff"
        highlighted={highlight.has('envelope')}
        reducedMotion={reducedMotion}
      />
      {[-0.6, 0.6].map((dz) => (
        <Block
          key={`rim-${dz}`}
          position={jumbled ? [TRAY_X, -0.5, TRAY_Z + dz] : [TRAY_X, 0.2, TRAY_Z + dz]}
          size={[5.6, 0.2, 0.06]}
          color={palette.slate}
          highlighted={highlight.has('envelope')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The order's fields: jumbled, then lined up in the tray, all one size */}
      {FIELDS.map((field, i) => (
        <Block
          key={field.id}
          position={jumbled ? field.jumble.position : slot(i)}
          size={jumbled ? field.jumble.size : SLOT_SIZE}
          color={field.color}
          highlighted={highlight.has('fields') || highlight.has(field.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The currency that travels with the money */}
      <Block
        position={jumbled ? HIDDEN : [moneySlot[0], 0.75, moneySlot[2]]}
        size={[0.3, 0.2, 0.3]}
        color={palette.slate}
        highlighted={highlight.has('money')}
        reducedMotion={reducedMotion}
      />

      {/* Internal fields: the cost price (leaked at first) and the till, kept inside the server later */}
      <Block
        position={jumbled ? [2.4, 0.2, 0.2] : [3.1, 0.2, 1.2]}
        size={[0.5, 0.4, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('fields')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={jumbled ? HIDDEN : [3.8, 0.2, 1.3]}
        size={[0.5, 0.4, 0.5]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The response model: a glass wall between the server and the envelope */}
      <Block
        position={walled ? [2.45, 0.9, 0.6] : [2.45, 5, 0.6]}
        size={[0.12, 1.8, 2.4]}
        color="#dff4ff"
        opacity={0.3}
        highlighted={highlight.has('wall')}
        reducedMotion={reducedMotion}
      />

      {/* A field with the wrong shape, bounced off the tray: 422 */}
      <Block
        position={rejected ? [-4.6, 0.2, 2.2] : HIDDEN}
        size={[1, 0.4, 0.4]}
        color={palette.orange}
        highlighted={highlight.has('reject')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
