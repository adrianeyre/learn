import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './dependency-inversion.meta';

/**
 * SOLID Principles · Dependency Inversion — the OrderService first wired straight to the real
 * printer, with test receipts stacking up on it. Then a ReceiptPrinter abstraction appears between
 * them, the composition root hands in the real printer, and a fake printer plugs in for the tests.
 */

const LINK_Y = 0.45;
const ORDER_SERVICE: Vec3 = [-3.2, 0.6, 0];
const ABSTRACTION: Vec3 = [0, 0.35, 0];
const TILL_PRINTER: Vec3 = [3.2, 0.5, -0.9];
const FAKE_PRINTER: Vec3 = [3.2, 0.35, 1.6];
const TESTS: Vec3 = [-3.2, 0.3, 2.6];
const APP: Vec3 = [-3.2, 0.4, -3];

interface LinkProps {
  from: Vec3;
  to: Vec3;
  highlighted: boolean;
  reducedMotion: boolean;
}

/** A thin flat bar joining two blocks on the floor plane. */
function Link({ from, to, highlighted, reducedMotion }: LinkProps) {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const mid: Vec3 = [(from[0] + to[0]) / 2, LINK_Y, (from[2] + to[2]) / 2];
  return (
    <group position={[...mid]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <Block
        position={[0, 0, 0]}
        size={[Math.hypot(dx, dz), highlighted ? 0.14 : 0.08, highlighted ? 0.14 : 0.08]}
        color={palette.slate}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

const STEP_ORDER = [
  'policy-and-details',
  'tests-print-real-receipts',
  'depend-on-an-abstraction',
  'pass-the-parts-in',
  'fake-printer',
  'inversion-vs-injection',
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : STEP_ORDER.indexOf(stepId);
  const inverted = at >= 2;
  const showTests = at === 1 || at === 4;
  const showApp = at === 3;
  const showFake = at >= 4;
  // Test receipts pile up on the real printer while the tests use it.
  const receipts = at === 1 ? 3 : 0;
  const links = highlight.has('links');

  return (
    <>
      <Lights />
      <Floor />

      {/* High-level business rule */}
      <Block
        position={ORDER_SERVICE}
        size={[1.8, 1.2, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('order-service')}
        reducedMotion={reducedMotion}
      />

      {/* The real printer, a low-level detail, with any test receipts stacked on it */}
      <Block
        position={TILL_PRINTER}
        size={[1.4, 1, 1]}
        color={palette.slate}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: receipts }, (_, i) => (
        <Block
          key={`receipt-${i}`}
          position={[TILL_PRINTER[0], 1.05 + i * 0.12, TILL_PRINTER[2]]}
          size={[0.8, 0.06, 0.6]}
          color="#ffffff"
          highlighted={highlight.has('receipts')}
          reducedMotion={reducedMotion}
        />
      ))}

      {inverted ? (
        <>
          {/* The ReceiptPrinter abstraction, with everything pointing at it */}
          <Block
            position={ABSTRACTION}
            size={[1.2, 0.7, 2.6]}
            color={palette.yellow}
            highlighted={highlight.has('abstraction')}
            reducedMotion={reducedMotion}
          />
          <Link from={ORDER_SERVICE} to={ABSTRACTION} highlighted={links} reducedMotion={reducedMotion} />
          <Link from={TILL_PRINTER} to={ABSTRACTION} highlighted={links} reducedMotion={reducedMotion} />
        </>
      ) : (
        <Link
          from={ORDER_SERVICE}
          to={TILL_PRINTER}
          highlighted={highlight.has('direct-link')}
          reducedMotion={reducedMotion}
        />
      )}

      {showFake ? (
        <>
          <Block
            position={FAKE_PRINTER}
            size={[1, 0.7, 0.8]}
            color={palette.teal}
            highlighted={highlight.has('fake')}
            reducedMotion={reducedMotion}
          />
          <Link from={FAKE_PRINTER} to={ABSTRACTION} highlighted={links} reducedMotion={reducedMotion} />
        </>
      ) : null}

      {/* The tests */}
      {showTests ? (
        <Block
          position={TESTS}
          size={[1.6, 0.6, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('tests')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The composition root, build_order_service, handing in the real parts */}
      {showApp ? (
        <>
          <Block
            position={APP}
            size={[1.8, 0.8, 0.8]}
            color={palette.pink}
            highlighted={highlight.has('app')}
            reducedMotion={reducedMotion}
          />
          <Link from={APP} to={ORDER_SERVICE} highlighted={highlight.has('app')} reducedMotion={reducedMotion} />
          <Link from={APP} to={TILL_PRINTER} highlighted={highlight.has('app')} reducedMotion={reducedMotion} />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
