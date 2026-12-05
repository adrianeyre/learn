import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './variables-outputs-locals.meta';

/**
 * Terraform · Variables, Outputs & Locals — the café's code (a grey slab) makes the menu container on its right.
 * Its three hard-coded values lift off onto input-variable stands, a validation gate stops a bad port, locals
 * appear inside the code, an output tag appears by the container, and a weekend .tfvars card brings a longer page.
 * Each shot keeps what the shots before it added.
 */

const ORDER = ['why-variables', 'input-variables', 'validation', 'locals', 'outputs', 'tfvars-files'];
const HIDDEN = -2;
const CREAM = '#fff7ea';
const RED = '#e5484d';

const CODE: Vec3 = [0, 0.3, 0];
const CONTAINER: Vec3 = [3.8, 0.6, 0];
const STAND_X = -4.2;
const LANES = [-1.3, 0, 1.3]; // name, port, menu

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const variables = from('input-variables');
  const gate = from('validation');
  const badValue = stepId === 'validation';
  const locals = from('locals');
  const output = from('outputs');
  const weekend = from('tfvars-files');
  const valuesShown = index >= 0;

  // The three values: on top of the code while hard-coded, then on their stands.
  const value = (lane: number, i: number): Vec3 =>
    !valuesShown ? [0, HIDDEN, 0] : variables ? [STAND_X, 1.05, lane] : [-0.7 + i * 0.7, 0.85, 0];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The café's code, main.tf */}
      <Block
        position={CODE}
        size={[2.6, 0.6, 2.2]}
        color={palette.slate}
        highlighted={highlight.has('code')}
        reducedMotion={reducedMotion}
      />

      {/* The menu container Terraform makes, with its page on top: short on weekdays, taller at the weekend */}
      <Block
        position={CONTAINER}
        size={[1.6, 1.2, 1.6]}
        color={palette.orange}
        highlighted={highlight.has('container')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CONTAINER[0], weekend ? HIDDEN : 1.38, 0]}
        size={[1.1, 0.36, 0.9]}
        color={CREAM}
        highlighted={highlight.has('page')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CONTAINER[0], weekend ? 1.6 : HIDDEN, 0]}
        size={[1.1, 0.8, 0.9]}
        color={CREAM}
        highlighted={highlight.has('weekend-page')}
        reducedMotion={reducedMotion}
      />
      {/* The code makes the container: a short path between them */}
      {[1.8, 2.3].map((x) => (
        <Block
          key={`path-${x}`}
          position={[x, 0.12, 0]}
          size={[0.3, 0.12, 0.3]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Input-variable stands, and the values: cafe_name, menu_port and menu */}
      {LANES.map((lane) => (
        <Block
          key={`stand-${lane}`}
          position={[STAND_X, variables ? 0.4 : HIDDEN, lane]}
          size={[0.9, 0.8, 0.9]}
          color={palette.violet}
          highlighted={highlight.has('stands')}
          reducedMotion={reducedMotion}
        />
      ))}
      {LANES.map((lane, i) => (
        <Block
          key={`value-${lane}`}
          position={value(lane, i)}
          size={[0.5, 0.5, 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('values')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The validation gate on the port's path, and the bad value it stops */}
      {[-0.45, 0.45].map((z) => (
        <Block
          key={`pillar-${z}`}
          position={[-2.4, gate ? 0.6 : HIDDEN, z]}
          size={[0.2, 1.2, 0.2]}
          color={palette.pink}
          highlighted={highlight.has('gate')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[-2.4, gate ? 1.25 : HIDDEN, 0]}
        size={[0.25, 0.16, 1.1]}
        color={palette.pink}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.1, badValue ? 0.25 : HIDDEN, 0]}
        size={[0.5, 0.5, 0.5]}
        color={RED}
        highlighted={highlight.has('bad-value')}
        reducedMotion={reducedMotion}
      />

      {/* Locals inside the code: the prefix and the filled-in menu page */}
      <Block
        position={[-0.6, locals ? 0.75 : HIDDEN, 0.6]}
        size={[0.5, 0.3, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('locals')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.6, locals ? 0.8 : HIDDEN, 0.6]}
        size={[0.7, 0.4, 0.55]}
        color={CREAM}
        highlighted={highlight.has('locals')}
        reducedMotion={reducedMotion}
      />

      {/* The menu_url output, a tag in front of the container */}
      <Block
        position={[CONTAINER[0], output ? 0.25 : HIDDEN, 1.7]}
        size={[1.4, 0.5, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('output')}
        reducedMotion={reducedMotion}
      />

      {/* weekend.tfvars, a card standing beyond the stands */}
      <Block
        position={[weekend ? -5.7 : -7.5, weekend ? 0.65 : HIDDEN, 0]}
        size={[0.3, 1.3, 3.4]}
        color={CREAM}
        highlighted={highlight.has('tfvars')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
