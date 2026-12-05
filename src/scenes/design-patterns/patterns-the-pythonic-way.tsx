import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './patterns-the-pythonic-way.meta';

/**
 * Design Patterns · Patterns the Pythonic Way — a heavy toolbox of one-method discount
 * classes beside the order and the kitchen. The toolbox shrinks to a thin tray of small
 * function tiles, and one tile sits on the order. The kitchen gains three listeners of
 * three shapes, a maker block turns out new discount tiles (a closure), a see-through
 * shell wraps a tile (a decorator), and finally a command and a stack of stages stay
 * as classes.
 */

interface Look {
  /** The discounts are big one-method classes, or small function tiles. */
  functions: boolean;
  listeners: boolean;
  maker: boolean;
  wrapper: boolean;
  classes: boolean;
}

const LOOKS: Readonly<Record<string, Look>> = {
  'functions-are-objects': { functions: false, listeners: false, maker: false, wrapper: false, classes: false },
  'strategy-as-functions': { functions: true, listeners: false, maker: false, wrapper: false, classes: false },
  'observer-with-callables': { functions: true, listeners: true, maker: false, wrapper: false, classes: false },
  closures: { functions: true, listeners: true, maker: true, wrapper: false, classes: false },
  decorators: { functions: true, listeners: true, maker: false, wrapper: true, classes: false },
  'what-stays-a-class': { functions: true, listeners: true, maker: false, wrapper: false, classes: true },
};
const RESTING: Look = { functions: false, listeners: false, maker: false, wrapper: false, classes: false };

const TOOLBOX_X = -3;
const ORDER: Vec3 = [0, 0.4, 0];
const KITCHEN_X = 3.2;

/** The four discount classes, two by two in the toolbox. */
const CLASS_SPOTS: readonly Vec3[] = [
  [TOOLBOX_X - 0.6, 0.7, -0.45],
  [TOOLBOX_X + 0.6, 0.7, -0.45],
  [TOOLBOX_X - 0.6, 0.7, 0.45],
  [TOOLBOX_X + 0.6, 0.7, 0.45],
];

/** The four discount functions in a row on the tray; the second (happy_hour) is the one the order holds. */
const FUNCTION_SPOTS: readonly Vec3[] = [
  [TOOLBOX_X - 0.9, 0.18, 0],
  [TOOLBOX_X - 0.3, 0.18, 0],
  [TOOLBOX_X + 0.3, 0.18, 0],
  [TOOLBOX_X + 0.9, 0.18, 0],
];
const ON_ORDER: Vec3 = [ORDER[0], 0.88, ORDER[2]];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const look = (stepId !== null ? LOOKS[stepId] : undefined) ?? RESTING;
  const toolbox = highlight.has('toolbox');
  const functions = highlight.has('functions');

  return (
    <>
      <Lights />
      <Floor />

      {/* The toolbox: a heavy box while the discounts are classes, a thin tray once they are functions */}
      {look.functions ? (
        <Block
          key="tray"
          position={[TOOLBOX_X, 0.05, 0]}
          size={[2.4, 0.1, 0.8]}
          color={palette.slate}
          highlighted={functions}
          reducedMotion={reducedMotion}
        />
      ) : (
        <>
          <Block
            key="toolbox"
            position={[TOOLBOX_X, 0.1, 0]}
            size={[2.8, 0.2, 2.2]}
            color={palette.slate}
            highlighted={toolbox}
            reducedMotion={reducedMotion}
          />
          <Block
            key="handle"
            position={[TOOLBOX_X, 1.55, 0]}
            size={[1.4, 0.15, 0.2]}
            color={palette.slate}
            highlighted={toolbox}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* The discounts: big classes, each with one small method tab, or small function tiles */}
      {look.functions
        ? FUNCTION_SPOTS.map((spot, i) => (
            <Block
              key={`function-${i}`}
              position={i === 1 ? ON_ORDER : spot}
              size={[0.45, 0.16, 0.45]}
              color={palette.teal}
              highlighted={functions || (i === 1 && highlight.has('wrapper'))}
              reducedMotion={reducedMotion}
            />
          ))
        : CLASS_SPOTS.map((spot, i) => (
            <group key={`class-${i}`}>
              <Block
                position={spot}
                size={[1, 1, 0.75]}
                color={palette.violet}
                highlighted={toolbox}
                reducedMotion={reducedMotion}
              />
              <Block
                position={[spot[0], spot[1] + 0.58, spot[2]]}
                size={[0.3, 0.16, 0.3]}
                color={palette.yellow}
                highlighted={toolbox}
                reducedMotion={reducedMotion}
              />
            </group>
          ))}

      {/* The order, which calls whatever discount it holds */}
      <Block
        position={ORDER}
        size={[1.2, 0.8, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('order')}
        reducedMotion={reducedMotion}
      />

      {/* A decorator: a see-through shell around the function on the order */}
      {look.wrapper ? (
        <Block
          position={[ON_ORDER[0], ON_ORDER[1] + 0.06, ON_ORDER[2]]}
          size={[0.75, 0.4, 0.75]}
          color={palette.yellow}
          opacity={0.4}
          highlighted={highlight.has('wrapper')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The kitchen and, once any callable will do, three listeners of three shapes */}
      <Block
        position={[KITCHEN_X, 0.5, 0]}
        size={[1.2, 1, 1]}
        color={palette.slate}
        highlighted={highlight.has('kitchen')}
        reducedMotion={reducedMotion}
      />
      {look.listeners ? (
        <>
          {/* A screen's bound method */}
          <Block
            position={[KITCHEN_X + 1.3, 1, -0.3]}
            size={[0.9, 0.6, 0.1]}
            color={palette.yellow}
            highlighted={highlight.has('listeners')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[KITCHEN_X + 1.3, 0.35, -0.3]}
            size={[0.1, 0.7, 0.1]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          {/* The kitchen bell, a lambda */}
          <Block
            position={[KITCHEN_X + 1.2, 0.18, 0.55]}
            size={[0.36, 0.36, 0.36]}
            color={palette.pink}
            highlighted={highlight.has('listeners')}
            reducedMotion={reducedMotion}
          />
          {/* A list's append method */}
          {[0, 1, 2].map((i) => (
            <Block
              key={`heard-${i}`}
              position={[KITCHEN_X - 0.4 + i * 0.4, 0.1, 1.05]}
              size={[0.3, 0.2, 0.3]}
              color={palette.teal}
              highlighted={highlight.has('listeners')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* A closure: a maker that turns out new discount functions, each with its own setting */}
      {look.maker ? (
        <>
          <Block
            position={[-0.6, 0.4, 2]}
            size={[0.8, 0.8, 0.8]}
            color={palette.violet}
            highlighted={highlight.has('maker')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.4, 0.15, 2]}
            size={[0.45, 0.3, 0.45]}
            color={palette.teal}
            highlighted={highlight.has('made')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1, 0.3, 2]}
            size={[0.45, 0.6, 0.45]}
            color={palette.teal}
            highlighted={highlight.has('made')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* What stays a class: a command with three methods, and a stack of order stages */}
      {look.classes ? (
        <>
          <Block
            position={[-1.6, 0.45, 2]}
            size={[1, 0.9, 0.8]}
            color={palette.violet}
            highlighted={highlight.has('command')}
            reducedMotion={reducedMotion}
          />
          {[-0.3, 0, 0.3].map((dx) => (
            <Block
              key={`method-${dx}`}
              position={[-1.6 + dx, 1, 2]}
              size={[0.22, 0.16, 0.3]}
              color={palette.yellow}
              highlighted={highlight.has('command')}
              reducedMotion={reducedMotion}
            />
          ))}
          {[0, 1, 2].map((i) => (
            <Block
              key={`stage-${i}`}
              position={[1.6, 0.2 + i * 0.42, 2]}
              size={[1, 0.38, 0.8]}
              color={palette.violet}
              highlighted={highlight.has('state')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
