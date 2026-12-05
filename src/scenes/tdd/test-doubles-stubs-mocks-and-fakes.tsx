import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './test-doubles-stubs-mocks-and-fakes.meta';

/**
 * Test-Driven Development · Test Doubles: Stubs, Mocks & Fakes — the café till
 * with places for a card reader, a card store and text messages. The real card
 * reader shows a red light, then three stand-ins take the places one by one: a
 * cardboard cut-out (stub), a figure with a clipboard (mock) and a working toy
 * box of cards (fake). The real loyalty card stays as it is.
 */

const TILL_TOP = 1;
const SLOT_X = { reader: -2.2, store: 0, messages: 2.2 } as const;
const RED = '#e5484d';

const ORDER = ['devices-you-cannot-test', 'stand-ins', 'stubs', 'mocks', 'fakes', 'use-doubles-well'];

/** True once the clip has reached `step` (or gone past it). */
function reached(stepId: string | null, step: string): boolean {
  return stepId !== null && ORDER.indexOf(stepId) >= ORDER.indexOf(step);
}

function onTill(x: number, height: number): Vec3 {
  return [x, TILL_TOP + height / 2, 0];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const steppedUp = stepId === 'stand-ins';
  const stubIn = reached(stepId, 'stubs');
  const mockIn = reached(stepId, 'mocks');
  const fakeIn = reached(stepId, 'fakes');

  // Waiting in front of the till; stepping up closer for 'stand-ins'; then in their places.
  const waitZ = steppedUp ? 2.2 : 3.2;
  const stubAt: Vec3 = stubIn ? onTill(SLOT_X.reader, 1.2) : [-2, 0.6, waitZ];
  const mockAt: Vec3 = mockIn ? onTill(SLOT_X.messages, 1) : [2, 0.5, waitZ];
  const fakeAt: Vec3 = fakeIn ? onTill(SLOT_X.store, 0.7) : [0, 0.35, waitZ];
  const readerAt: Vec3 = stubIn ? [-4.6, 0.4, 1] : onTill(SLOT_X.reader, 0.8);

  return (
    <>
      <Lights />
      <Floor />

      {/* The till */}
      <Block
        position={[0, 0.5, 0]}
        size={[7, 1, 2]}
        color={palette.slate}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />

      {/* The real card reader, with its red "not connected" light */}
      <Block
        position={readerAt}
        size={[0.9, 0.8, 0.7]}
        color={palette.slate}
        highlighted={highlight.has('real-reader')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[readerAt[0], readerAt[1] + 0.5, readerAt[2]]}
        size={[0.22, 0.22, 0.22]}
        color={RED}
        highlighted={highlight.has('real-reader')}
        reducedMotion={reducedMotion}
      />

      {/* The stub: a flat cardboard cut-out of a card reader */}
      <Block
        position={stubAt}
        size={[0.9, 1.2, 0.06]}
        color={palette.orange}
        highlighted={highlight.has('stub')}
        reducedMotion={reducedMotion}
      />

      {/* The mock: a figure holding a clipboard, one line per call */}
      <Block
        position={mockAt}
        size={[0.6, 1, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('mock')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[mockAt[0] + 0.5, mockAt[1], mockAt[2] + 0.3]}
        size={[0.5, 0.7, 0.05]}
        color={palette.yellow}
        highlighted={highlight.has('clipboard')}
        reducedMotion={reducedMotion}
      />
      {mockIn ? (
        <Block
          position={[mockAt[0] + 0.5, mockAt[1] + 0.15, mockAt[2] + 0.34]}
          size={[0.36, 0.06, 0.03]}
          color={palette.slate}
          highlighted={highlight.has('clipboard')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The fake: a working toy box of cards */}
      <Block
        position={fakeAt}
        size={[1.2, 0.7, 0.9]}
        color={palette.violet}
        highlighted={highlight.has('fake')}
        reducedMotion={reducedMotion}
      />
      {fakeIn
        ? [-0.3, 0, 0.3].map((dx) => (
            <Block
              key={`card-${dx}`}
              position={[fakeAt[0] + dx, fakeAt[1] + 0.45, fakeAt[2]]}
              size={[0.22, 0.3, 0.04]}
              color={palette.pink}
              highlighted={highlight.has('fake')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The real loyalty card: plain Python, never replaced */}
      <Block
        position={[-1.1, TILL_TOP + 0.03, 0.5]}
        size={[0.6, 0.06, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('real-card')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
