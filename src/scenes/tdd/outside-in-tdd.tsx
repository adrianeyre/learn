import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './outside-in-tdd.meta';

/**
 * Test-Driven Development · Outside-In TDD — the till as an onion: a see-through till screen
 * around a see-through loyalty service around the solid card rules. An acceptance test bar
 * waits in front, red, while the till is built against a grey mock service, then the real
 * service fills in and the bar turns green.
 */

const ACCEPTANCE_STEPS = new Set([
  'start-with-an-acceptance-test',
  'test-drive-the-till-with-a-mock',
  'work-inwards-to-green',
  'which-school',
]);
const GREEN_STEPS = new Set(['work-inwards-to-green', 'which-school']);
const PURCHASE_STEPS = new Set(['test-drive-the-till-with-a-mock', 'work-inwards-to-green', 'which-school']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const acceptance = stepId !== null && ACCEPTANCE_STEPS.has(stepId);
  const green = stepId !== null && GREEN_STEPS.has(stepId);
  const noTillYet = stepId === 'start-with-an-acceptance-test';
  const mocked = stepId === 'test-drive-the-till-with-a-mock';
  const purchase = stepId !== null && PURCHASE_STEPS.has(stepId);
  const serviceTested = green;

  return (
    <>
      <Lights />
      <Floor />

      {/* The core: the loyalty card rules */}
      <Block
        position={[0, 0.5, 0]}
        size={[1.2, 1, 1]}
        color={palette.orange}
        highlighted={highlight.has('rules')}
        reducedMotion={reducedMotion}
      />

      {/* The middle layer: the loyalty service, or a grey mock standing in for it */}
      <Block
        position={[0, 0.85, 0]}
        size={[2.4, 1.7, 2]}
        color={mocked ? palette.slate : palette.teal}
        opacity={mocked ? 0.6 : 0.4}
        highlighted={highlight.has('service') || highlight.has('mock')}
        reducedMotion={reducedMotion}
      />

      {/* The outer skin: the till screen (only a faint outline before it exists) */}
      <Block
        position={[0, 1.25, 0]}
        size={[3.8, 2.5, 3]}
        color={palette.violet}
        opacity={noTillYet ? 0.08 : 0.25}
        highlighted={highlight.has('skin')}
        reducedMotion={reducedMotion}
      />

      {/* The Purchase the till discovered it needs, passed between the till and the service */}
      {purchase ? (
        <Block
          position={[0, 1.95, 1.25]}
          size={[0.7, 0.45, 0.06]}
          color={palette.yellow}
          highlighted={highlight.has('purchase')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Inner-loop tests: one beside the till, then one beside the service */}
      {purchase ? (
        <Block
          position={[-2.5, 0.35, 0.8]}
          size={[0.5, 0.7, 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('till-test')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {serviceTested ? (
        <Block
          position={[2.5, 0.35, 0.8]}
          size={[0.5, 0.7, 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('service-test')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The acceptance test: a bar in front of the onion, red until every layer is ready */}
      {acceptance ? (
        <Block
          position={[0, 0.3, 2.6]}
          size={[3.6, 0.6, 0.3]}
          color={green ? palette.teal : palette.pink}
          highlighted={highlight.has('acceptance')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
