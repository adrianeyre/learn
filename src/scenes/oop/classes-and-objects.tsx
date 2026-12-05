import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './classes-and-objects.meta';

/**
 * Object-Oriented Programming · Classes & Objects — a violet cookie-cutter (the class) stamps out three cups (the
 * objects), each with its own height (size) and lid colour (milk). Slots on the cutter stand for __init__'s
 * parameters, yellow dictionary slabs become violet MenuItem tokens, a twin cup shows identity, a slate plate is a
 * class attribute, and a pink tray with rods to every cup is the shared list.
 */

const ORDER = [
  'blueprint-and-instances',
  'class-init-and-self',
  'a-menu-item-today',
  'turn-dictionaries-into-menuitems',
  'every-object-is-its-own',
  'instance-and-class-attributes',
  'the-shared-list-trap',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const CUTTER_Y = 3.2;

/** The three cups: where each stands, how tall it is (its size) and its lid (its milk). */
const CUPS = [
  { id: 'small', x: -3, height: 0.8, milk: palette.yellow },
  { id: 'regular', x: 0, height: 1.1, milk: palette.floor },
  { id: 'large', x: 3, height: 1.4, milk: palette.orange },
] as const;

/** __init__'s three parameters, as slots along the front of the cutter. */
const SLOTS = [
  { x: -0.7, color: palette.yellow },
  { x: 0, color: palette.orange },
  { x: 0.7, color: palette.teal },
] as const;

function Cup({
  x,
  height,
  milk,
  shown,
  highlighted,
  reducedMotion,
}: {
  x: number;
  height: number;
  milk: string;
  shown: boolean;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  // Before it's stamped, a cup waits inside the cutter.
  const bodyPosition: [number, number, number] = shown ? [x, height / 2, 0] : [0, CUTTER_Y, 0];
  const lidPosition: [number, number, number] = shown ? [x, height + 0.06, 0] : [0, CUTTER_Y, 0];
  return (
    <>
      <Block
        position={bodyPosition}
        size={[0.8, height, 0.8]}
        color={palette.teal}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
        opacity={shown ? 1 : 0.05}
      />
      <Block
        position={lidPosition}
        size={[0.9, 0.12, 0.9]}
        color={milk}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
        opacity={shown ? 1 : 0.05}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const stamped = reached(stepId, 'blueprint-and-instances');
  const slotsShown = reached(stepId, 'class-init-and-self');
  const dictionariesShown = reached(stepId, 'a-menu-item-today');
  const menuItems = reached(stepId, 'turn-dictionaries-into-menuitems');
  const twinShown = reached(stepId, 'every-object-is-its-own');
  const classAttribute = reached(stepId, 'instance-and-class-attributes');
  const sharedList = reached(stepId, 'the-shared-list-trap');

  const cutter = highlight.has('cutter');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The cookie-cutter: a violet square frame hanging over the counter, with a handle on top */}
      <Block
        position={[0, CUTTER_Y, -0.75]}
        size={[1.7, 0.5, 0.2]}
        color={palette.violet}
        highlighted={cutter}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, CUTTER_Y, 0.75]}
        size={[1.7, 0.5, 0.2]}
        color={palette.violet}
        highlighted={cutter}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.75, CUTTER_Y, 0]}
        size={[0.2, 0.5, 1.3]}
        color={palette.violet}
        highlighted={cutter}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.75, CUTTER_Y, 0]}
        size={[0.2, 0.5, 1.3]}
        color={palette.violet}
        highlighted={cutter}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, CUTTER_Y + 0.5, 0]}
        size={[1.2, 0.15, 0.3]}
        color={palette.violet}
        highlighted={cutter}
        reducedMotion={reducedMotion}
      />

      {/* __init__'s parameters: name, kind and price */}
      {SLOTS.map((slot) => (
        <Block
          key={`slot-${slot.x}`}
          position={[slot.x, slotsShown ? CUTTER_Y : HIDDEN_Y, 0.9]}
          size={[0.4, 0.3, 0.12]}
          color={slot.color}
          highlighted={highlight.has('slots')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The three cups the class stamps out */}
      {CUPS.map((cup) => (
        <Cup
          key={cup.id}
          x={cup.x}
          height={cup.height}
          milk={cup.milk}
          shown={stamped}
          highlighted={highlight.has('cups')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A twin of the regular cup: the same values, a separate object */}
      <Cup
        x={1.3}
        height={1.1}
        milk={palette.floor}
        shown={twinShown}
        highlighted={highlight.has('twin')}
        reducedMotion={reducedMotion}
      />

      {/* The menu: yellow dictionary slabs, which become violet MenuItem objects */}
      {[-2.4, 0, 2.4].map((x) => (
        <group key={`menu-${x}`}>
          <Block
            position={[x, dictionariesShown && !menuItems ? 0.15 : HIDDEN_Y, 2.4]}
            size={[1.2, 0.2, 0.8]}
            color={palette.yellow}
            highlighted={highlight.has('dictionaries')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[x, menuItems ? 0.4 : HIDDEN_Y, 2.4]}
            size={[1, 0.7, 0.7]}
            color={palette.violet}
            highlighted={highlight.has('menu-items')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* A class attribute: one slate plate on the cutter, shared by every cup */}
      <Block
        position={[0, classAttribute ? CUTTER_Y + 0.75 : HIDDEN_Y, 0]}
        size={[0.8, 0.12, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('class-attribute')}
        reducedMotion={reducedMotion}
      />

      {/* The shared list: one pink tray on the cutter, with a rod down to every cup, and the syrup in it */}
      <Block
        position={[-1.6, sharedList ? CUTTER_Y : HIDDEN_Y, 0]}
        size={[1, 0.2, 0.8]}
        color={palette.pink}
        highlighted={highlight.has('shared-list')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.6, sharedList ? CUTTER_Y + 0.2 : HIDDEN_Y, 0]}
        size={[0.25, 0.25, 0.25]}
        color={palette.orange}
        highlighted={highlight.has('shared-list')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, sharedList ? CUTTER_Y : HIDDEN_Y, -0.2]}
        size={[6.1, 0.06, 0.06]}
        color={palette.pink}
        highlighted={highlight.has('shared-list')}
        reducedMotion={reducedMotion}
      />
      {[...CUPS.map((cup) => ({ x: cup.x, height: cup.height })), { x: 1.3, height: 1.1 }].map((cup) => {
        const top = cup.height + 0.15;
        const length = CUTTER_Y - top;
        return (
          <Block
            key={`rod-${cup.x}`}
            position={[cup.x, sharedList ? top + length / 2 : HIDDEN_Y, -0.2]}
            size={[0.06, length, 0.06]}
            color={palette.pink}
            highlighted={highlight.has('shared-list')}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
