import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './methods-and-behaviour.meta';

/**
 * Object-Oriented Programming · Methods & Behaviour — an order's lines sit on an open grey tray, and pink function
 * blocks reach into it with rods. A see-through violet Order shell rises round the tray, the functions become teal
 * method buttons on its front, a yellow front desk (the class method from_words) sends out a new small order, a
 * slate tool on the side wall is the static method parse_word, and an orange caller sends teal messages to the
 * buttons, while the receipt's pink rod still reaches over the top into the lines.
 */

const ORDER = [
  'functions-that-reach-in',
  'methods-belong-to-a-class',
  'move-the-functions-onto-order',
  'class-methods',
  'static-methods',
  'tell-dont-ask',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2.5;

/** The loose functions that reach into the tray, and the rod each one reaches in with. */
const FUNCTIONS = [
  { id: 'add-item', at: [0, 0.6, 2.9], rod: { position: [0, 0.5, 1.75], size: [0.12, 0.12, 1.5] } },
  { id: 'order-total', at: [-3.4, 0.6, 0], rod: { position: [-2.15, 0.5, 0], size: [1.9, 0.12, 0.12] } },
  { id: 'vat-included', at: [3.4, 0.6, 0], rod: { position: [2.15, 0.5, 0], size: [1.9, 0.12, 0.12] } },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const reaching = reached(stepId, 'functions-that-reach-in');
  const shelled = reached(stepId, 'methods-belong-to-a-class');
  const moved = reached(stepId, 'move-the-functions-onto-order');
  const classMethod = reached(stepId, 'class-methods');
  const staticMethod = reached(stepId, 'static-methods');
  const told = reached(stepId, 'tell-dont-ask');

  const functionsShown = reaching && !moved;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The tray: the order's data, and its three lines */}
      <Block position={[0, 0.1, 0]} size={[2.4, 0.2, 1.6]} color={palette.slate} reducedMotion={reducedMotion} />
      {[-0.65, 0, 0.65].map((x) => (
        <Block
          key={`line-${x}`}
          position={[x, 0.45, 0]}
          size={[0.5, 0.5, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('lines')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The loose functions and their rods, until they move onto the Order */}
      {FUNCTIONS.map((fn) => (
        <group key={fn.id}>
          <Block
            position={[fn.at[0], functionsShown ? fn.at[1] : HIDDEN_Y, fn.at[2]]}
            size={[0.9, 1.2, 0.9]}
            color={palette.pink}
            highlighted={highlight.has('functions')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[fn.rod.position[0], functionsShown ? fn.rod.position[1] : HIDDEN_Y, fn.rod.position[2]]}
            size={[...fn.rod.size]}
            color={palette.pink}
            highlighted={highlight.has('rods')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* The receipt: a function that stays, and still reaches in (over the top once the shell is there) */}
      <Block
        position={[0, reaching ? 0.6 : HIDDEN_Y, -2.9]}
        size={[0.9, 1.2, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('functions')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, reaching ? (shelled ? 2.05 : 0.5) : HIDDEN_Y, shelled ? -1.35 : -1.75]}
        size={shelled ? [0.12, 0.12, 2.3] : [0.12, 0.12, 1.5]}
        color={palette.pink}
        highlighted={highlight.has('rods') || highlight.has('receipt-rod')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, shelled ? 1.6 : HIDDEN_Y, -2.5]}
        size={[0.12, 0.9, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('receipt-rod')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, shelled ? 1.4 : HIDDEN_Y, -0.25]}
        size={[0.12, 1.3, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('receipt-rod')}
        reducedMotion={reducedMotion}
      />

      {/* The Order: a see-through violet shell round the tray */}
      <Block
        position={[0, shelled ? 0.95 : HIDDEN_Y - 1, 0]}
        size={[3, 1.9, 2.2]}
        color={palette.violet}
        opacity={0.3}
        highlighted={highlight.has('order')}
        reducedMotion={reducedMotion}
      />

      {/* Instance methods: three teal buttons on the Order's front (add, total, vat) */}
      {[-0.8, 0, 0.8].map((x) => (
        <Block
          key={`button-${x}`}
          position={[x, moved ? 1.2 : HIDDEN_Y, 1.2]}
          size={[0.5, 0.5, 0.16]}
          color={palette.teal}
          highlighted={highlight.has('buttons')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Class method: a yellow front desk, from_words, and the new small Order it sends out */}
      <Block
        position={[-3.4, classMethod ? 0.5 : HIDDEN_Y, 0]}
        size={[1.1, 1, 1.1]}
        color={palette.yellow}
        highlighted={highlight.has('from-words')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.4, classMethod ? 0.35 : HIDDEN_Y, classMethod ? 1.7 : 0]}
        size={[0.7, 0.7, 0.7]}
        color={palette.violet}
        opacity={0.6}
        highlighted={highlight.has('new-order')}
        reducedMotion={reducedMotion}
      />

      {/* Static method: a slate tool hanging on the Order's side wall, parse_word */}
      <Block
        position={[1.62, staticMethod ? 1.1 : HIDDEN_Y, 0]}
        size={[0.16, 0.7, 0.7]}
        color={palette.slate}
        highlighted={highlight.has('parse-word')}
        reducedMotion={reducedMotion}
      />

      {/* Tell, don't ask: an orange caller sends teal messages to the buttons */}
      <Block
        position={[0, told ? 0.6 : HIDDEN_Y, 3.6]}
        size={[0.9, 1.2, 0.9]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />
      {[-0.8, 0].map((x, i) => (
        <Block
          key={`message-${x}`}
          position={[told ? x * 0.6 : 0, told ? 1.2 : HIDDEN_Y, told ? 2.0 + i * 0.6 : 3.6]}
          size={[0.3, 0.3, 0.3]}
          color={palette.teal}
          highlighted={highlight.has('messages')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
