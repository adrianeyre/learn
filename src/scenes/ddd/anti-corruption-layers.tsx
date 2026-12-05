import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './anti-corruption-layers.meta';

/**
 * Domain-Driven Design · Anti-Corruption Layers — the café on the left and SupplyCo's grey warehouse on
 * the right. SupplyCo's orange forms first drift into the café (corruption); then a yellow translator
 * booth rises between them, the forms go back to SupplyCo's side, and café forms go in one side of the
 * booth while SupplyCo forms come out of the other. For tests, a pink stand-in replaces SupplyCo.
 */

const CAFE_X = -3.6;
const SUPPLYCO_X = 3.6;

/** Where SupplyCo's three orange forms are: stacked by SupplyCo's door, or scattered over the café. */
const FORMS_AT_SUPPLYCO: Vec3[] = [
  [2.1, 0.04, 1.2],
  [2.1, 0.1, 1.2],
  [2.1, 0.16, 1.2],
];
const FORMS_IN_CAFE: Vec3[] = [
  [-2, 0.04, 1.4],
  [-3.2, 1.76, 0.3],
  [-1.6, 0.04, 0.2],
];
const FORMS_IN_FLIGHT: Vec3[] = [
  [1.3, 0.9, 0.2],
  [2.1, 0.04, 1.2],
  [2.1, 0.1, 1.2],
];

const BOOTH_UP: Vec3 = [0, 0.8, 0];
const BOOTH_DOWN: Vec3 = [0, -1.2, 0];
const CAFE_FORM_IDLE: Vec3 = [-2.1, 0.04, -0.4];
const CAFE_FORM_IN_FLIGHT: Vec3 = [-1.3, 0.9, 0.2];

const WITH_BOOTH = new Set(['the-translator-booth', 'inside-the-acl', 'testing-the-translation']);
const IN_FLIGHT = new Set(['inside-the-acl', 'testing-the-translation']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const boothUp = stepId !== null && WITH_BOOTH.has(stepId);
  const inFlight = stepId !== null && IN_FLIGHT.has(stepId);
  const corrupted = stepId === 'what-corruption-looks-like';
  const testing = stepId === 'testing-the-translation';
  const forms = corrupted ? FORMS_IN_CAFE : inFlight ? FORMS_IN_FLIGHT : FORMS_AT_SUPPLYCO;
  const supplycoZ = testing ? -4 : 0;

  return (
    <>
      <Lights />
      <Floor />

      {/* The Learn Café: a purple building with a door */}
      <Block
        position={[CAFE_X, 0.85, 0]}
        size={[2.6, 1.7, 2.2]}
        color={palette.violet}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      <Block position={[CAFE_X + 1.31, 0.5, 0.4]} size={[0.04, 1, 0.6]} color="#f1ecfb" reducedMotion={reducedMotion} />

      {/* SupplyCo: a grey warehouse with an orange sign; it slides away for tests */}
      <Block
        position={[SUPPLYCO_X, 0.95, supplycoZ]}
        size={[2.4, 1.9, 2.2]}
        color={palette.slate}
        highlighted={highlight.has('supplyco')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SUPPLYCO_X, 2.05, supplycoZ + 0.6]}
        size={[1.6, 0.3, 0.1]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />

      {/* The stand-in used by tests: a small pink block where SupplyCo was */}
      <Block
        position={testing ? [2.6, 0.35, 0] : [2.6, -1, 0]}
        size={[0.8, 0.7, 0.8]}
        color={palette.pink}
        highlighted={highlight.has('stand-in')}
        reducedMotion={reducedMotion}
      />

      {/* The translator booth: the Anti-Corruption Layer, with a window on each side */}
      <Block
        position={boothUp ? BOOTH_UP : BOOTH_DOWN}
        size={[1.2, 1.6, 1.1]}
        color={palette.yellow}
        highlighted={highlight.has('booth')}
        reducedMotion={reducedMotion}
      />
      {[-0.61, 0.61].map((dx) => (
        <Block
          key={`window-${dx}`}
          position={boothUp ? [dx, 1.1, 0.2] : [dx, -0.9, 0.2]}
          size={[0.04, 0.4, 0.5]}
          color="#dff4ff"
          reducedMotion={reducedMotion}
        />
      ))}

      {/* SupplyCo's odd forms (orange) */}
      {forms.map((position, i) => (
        <Block
          key={`odd-form-${i}`}
          position={position}
          size={[0.5, 0.04, 0.7]}
          color={palette.orange}
          highlighted={highlight.has('odd-forms')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A café form (teal): a Purchase Order in the café's own words */}
      <Block
        position={inFlight ? CAFE_FORM_IN_FLIGHT : CAFE_FORM_IDLE}
        size={[0.5, 0.04, 0.7]}
        color={palette.teal}
        highlighted={highlight.has('cafe-form')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
