import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './ubiquitous-language.meta';

/**
 * Domain-Driven Design · Ubiquitous Language — a barista and a developer, each with a speech bubble of word
 * tiles (teal for the café's words, pink for the code's). The bubbles merge into one; the pink words fall into a
 * "don't say" pile; the shared words settle onto a glossary board; the code screen's words turn teal; and a new
 * word drops onto the board and the screen together.
 */

const STAGES = [
  'lost-in-translation',
  'one-shared-language',
  'write-it-down',
  'make-the-code-speak-it',
  'keep-it-alive',
] as const;
const ROWS = [0, 1, 2, 3] as const;

const BARISTA_X = -3.4;
const DEVELOPER_X = 3.8;
const BARISTA_BUBBLE: Vec3 = [-2.2, 3.1, 0.6];
const DEVELOPER_BUBBLE: Vec3 = [2.2, 3.1, 0.6];
const SHARED_BUBBLE: Vec3 = [0, 3.3, 0.6];
const BOARD: Vec3 = [0, 1.35, -0.6];
const SCREEN: Vec3 = [2.4, 1.3, -0.5];
const SKIN = '#f2c9a0';
const SCREEN_DARK = '#2a2140';

/** A tile's place inside a bubble: four rows, top to bottom. */
const inBubble = (bubble: Vec3, row: number): Vec3 => [bubble[0], bubble[1] + 0.45 - row * 0.3, bubble[2]];
const onBoard = (row: number): Vec3 => [BOARD[0], 2.27 - row * 0.38, BOARD[2] + 0.1];
const onScreen = (row: number): Vec3 => [SCREEN[0], 1.93 - row * 0.32, SCREEN[2] + 0.07];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const stage = stepId === null ? -1 : STAGES.indexOf(stepId as (typeof STAGES)[number]);
  const merged = stage >= 1;
  const written = stage >= 2;
  const renamed = stage >= 3;
  const added = stage >= 4;

  return (
    <>
      <Lights />
      <Floor />

      {/* The barista (teal) and the developer (purple), facing each other */}
      <Block
        position={[BARISTA_X, 0.7, 0.6]}
        size={[0.8, 1.4, 0.6]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block position={[BARISTA_X, 1.72, 0.6]} size={[0.55, 0.55, 0.55]} color={SKIN} reducedMotion={reducedMotion} />
      <Block
        position={[DEVELOPER_X, 0.7, 0.6]}
        size={[0.8, 1.4, 0.6]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />
      <Block position={[DEVELOPER_X, 1.72, 0.6]} size={[0.55, 0.55, 0.55]} color={SKIN} reducedMotion={reducedMotion} />

      {/* The two speech bubbles, which float together and become one */}
      {[BARISTA_BUBBLE, DEVELOPER_BUBBLE].map((bubble) => (
        <Block
          key={`bubble-${bubble[0]}`}
          position={merged ? SHARED_BUBBLE : bubble}
          size={[1.6, 1.4, 0.3]}
          color="#ffffff"
          opacity={0.35}
          highlighted={highlight.has('shared')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The question mark of translation, hanging between the bubbles */}
      {stepId === 'lost-in-translation' && (
        <>
          <Block
            position={[0, 3.3, 0.6]}
            size={[0.45, 0.45, 0.3]}
            color={palette.slate}
            highlighted={highlight.has('gap')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 2.8, 0.6]}
            size={[0.18, 0.18, 0.18]}
            color={palette.slate}
            highlighted={highlight.has('gap')}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* The café's words (teal): in the barista's bubble, then the shared bubble, then the glossary board */}
      {ROWS.map((row) => (
        <Block
          key={`cafe-word-${row}`}
          position={written ? onBoard(row) : inBubble(merged ? SHARED_BUBBLE : BARISTA_BUBBLE, row)}
          size={[1.2, 0.2, 0.12]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The code's old words (pink): in the developer's bubble, then fallen into the "don't say" pile */}
      {ROWS.map((row) => (
        <Block
          key={`code-word-${row}`}
          position={merged ? [1.1, 0.1 + row * 0.21, 2.3] : inBubble(DEVELOPER_BUBBLE, row)}
          size={[1.2, 0.2, 0.12]}
          color={palette.pink}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The glossary: a yellow board standing between them */}
      <Block
        position={BOARD}
        size={[1.8, 2.3, 0.12]}
        color={palette.yellow}
        highlighted={highlight.has('glossary')}
        reducedMotion={reducedMotion}
      />

      {/* The code screen behind the developer, whose words turn from pink to teal */}
      <Block
        position={SCREEN}
        size={[1.6, 1.9, 0.1]}
        color={SCREEN_DARK}
        highlighted={highlight.has('code')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SCREEN[0], 0.18, SCREEN[2]]}
        size={[0.12, 0.36, 0.12]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {ROWS.map((row) => (
        <Block
          key={`screen-word-${row}`}
          position={onScreen(row)}
          size={[1.1, 0.18, 0.06]}
          color={renamed ? palette.teal : palette.pink}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A new word, dropping onto the board and the screen together */}
      {[onBoard(4), onScreen(4)].map((spot, i) => (
        <Block
          key={`new-word-${i}`}
          position={added ? spot : [spot[0], 8, spot[2]]}
          size={i === 0 ? [1.2, 0.2, 0.12] : [1.1, 0.18, 0.06]}
          color={palette.orange}
          highlighted={highlight.has('new-word')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
