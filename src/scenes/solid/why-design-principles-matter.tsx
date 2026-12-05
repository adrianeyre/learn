import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-design-principles-matter.meta';

/**
 * SOLID Principles · Why Design Principles Matter — the café till's four jobs
 * (menu, pricing, payment, receipt) packed inside one OrderSystem box, so a
 * receipt change moves them all and breaks the pricing tests. In the last shot
 * the box goes and the parts stand apart, each joined to a small order block.
 */

const PART = 0.85;
const Y = 0.55;

interface Part {
  id: string;
  color: string;
  tangled: Vec3;
  apart: Vec3;
}

const PARTS: readonly Part[] = [
  { id: 'menu', color: palette.teal, tangled: [-0.45, Y, -0.45], apart: [-2.3, Y, -1.3] },
  { id: 'pricing', color: palette.orange, tangled: [0.45, Y, -0.45], apart: [2.3, Y, -1.3] },
  { id: 'payment', color: palette.pink, tangled: [-0.45, Y, 0.45], apart: [-2.3, Y, 1.3] },
  { id: 'receipt', color: palette.yellow, tangled: [0.45, Y, 0.45], apart: [2.3, Y, 1.3] },
];

const CENTRE: Vec3 = [0, 0.35, 0];
const TESTS: readonly Vec3[] = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x): Vec3 => [x, 0.2, 2.9]);
/** The three pricing tests that fail when the receipt changes. */
const FAILING = new Set([1, 2, 3]);
const LETTERS: readonly Vec3[] = [-2, -1, 0, 1, 2].map((x): Vec3 => [x, 2.6, -0.5]);

interface LinkProps {
  from: Vec3;
  to: Vec3;
  reducedMotion: boolean;
}

/** A thin bar joining two blocks. */
function Link({ from, to, reducedMotion }: LinkProps) {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const mid: Vec3 = [(from[0] + to[0]) / 2, 0.35, (from[2] + to[2]) / 2];
  return (
    <group position={[...mid]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <Block
        position={[0, 0, 0]}
        size={[Math.hypot(dx, dz), 0.08, 0.08]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const apart = stepId === 'solid-in-five-letters';
  const shaken = stepId === 'feel-the-tangle';
  const lift = shaken ? 0.8 : 0;
  const shift = shaken ? 0.4 : 0;
  const onSlab = stepId === 'get-the-practice-repo';

  return (
    <>
      <Lights />
      <Floor />

      {onSlab ? (
        <Block position={[0, 0.06, 0.8]} size={[6.6, 0.12, 5]} color={palette.slate} reducedMotion={reducedMotion} />
      ) : null}

      {/* The four jobs: packed together (and moving together), or standing apart */}
      {PARTS.map((part) => {
        const at: Vec3 = apart ? part.apart : [part.tangled[0] + shift, part.tangled[1] + lift, part.tangled[2]];
        return (
          <Block
            key={part.id}
            position={at}
            size={[PART, PART, PART]}
            color={part.color}
            highlighted={highlight.has(part.id)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* OrderSystem: one see-through box wrapped around every job */}
      {apart ? null : (
        <Block
          position={[shift, Y + lift, 0]}
          size={[2.1, 1.25, 2.1]}
          color={palette.violet}
          opacity={0.3}
          highlighted={highlight.has('order-system')}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Apart: a small order block in the middle, joined to each part by one thin bar */}
      {apart ? (
        <>
          <Block position={CENTRE} size={[0.6, 0.5, 0.6]} color={palette.violet} reducedMotion={reducedMotion} />
          {PARTS.map((part) => (
            <Link key={`link-${part.id}`} from={CENTRE} to={part.apart} reducedMotion={reducedMotion} />
          ))}
          {LETTERS.map((p, i) => (
            <Block
              key={`letter-${i}`}
              position={p}
              size={[0.5, 0.5, 0.2]}
              color={palette.yellow}
              highlighted={highlight.has('letters')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* The tests; three pricing tests sink when the receipt changes */}
      {TESTS.map((p, i) => {
        const failed = shaken && FAILING.has(i);
        return (
          <Block
            key={`test-${i}`}
            position={failed ? [p[0], 0.05, p[2]] : p}
            size={[0.6, 0.4, 0.6]}
            color={palette.slate}
            highlighted={highlight.has('tests') || (failed && highlight.has('failing-tests'))}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
