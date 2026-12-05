import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-to-measure.meta';

/**
 * Observability · What to Measure — the Kitchen's control panel: four gauges for the Golden Signals (latency,
 * traffic, errors and saturation), with the one oven in front. Too many readings clutter the panel; then the four
 * gauges light up; RED is the first three and USE is the oven; in a rush, toasties queue and saturation shoots up.
 */

const HIDDEN_Y = -2;
const PANEL_Z = -1.5;
const GAUGE_BASE_Y = 0.7;
const GAUGE_MAX = 2.4;
const GAUGE_WIDTH = 0.9;
const OVEN: Vec3 = [3.4, 0.6, 2];
const TOASTIE: Vec3 = [0.6, 0.3, 0.6];

type Gauge = 'latency' | 'traffic' | 'errors' | 'saturation';

const GAUGES: { id: Gauge; x: number; color: string }[] = [
  { id: 'latency', x: -3.3, color: palette.teal },
  { id: 'traffic', x: -1.1, color: palette.violet },
  { id: 'errors', x: 1.1, color: palette.pink },
  { id: 'saturation', x: 3.3, color: palette.orange },
];

/** How full each gauge is, from 0 to 1, in each Step. */
function readings(stepId: string | null): Record<Gauge, number> {
  switch (stepId) {
    case 'golden-signals':
    case 'red-for-services':
    case 'use-for-resources':
    case 'add-the-kitchen-metrics':
      return { latency: 0.45, traffic: 0.5, errors: 0.15, saturation: 0.08 };
    case 'read-the-control-panel':
    case 'choosing-well':
      return { latency: 0.55, traffic: 0.9, errors: 0.18, saturation: 0.85 };
    default:
      return { latency: 0.02, traffic: 0.02, errors: 0.02, saturation: 0.02 };
  }
}

/** Small grey readings scattered over the panel: everything you could measure. */
const CLUTTER: [number, number][] = [
  [-4, 3.4],
  [-2.6, 2.9],
  [-1.9, 3.6],
  [-0.4, 3.1],
  [0.4, 3.7],
  [1.7, 2.8],
  [2.4, 3.5],
  [3.9, 3.0],
  [-3.4, 1.4],
  [-0.2, 1.8],
  [2.0, 1.2],
  [4.2, 1.9],
];

/** Where a toastie waits in the queue: slot 0 is next to the oven. */
function queueSlot(n: number): Vec3 {
  return [OVEN[0] - 1.3 - n * 0.8, TOASTIE[1] / 2, OVEN[2]];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const cluttered = stepId === 'too-many-numbers';
  const level = readings(stepId);
  const ovenInUse = stepId !== null && stepId !== 'too-many-numbers' && stepId !== 'golden-signals';
  const rush = stepId === 'read-the-control-panel' || stepId === 'choosing-well';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The control panel */}
      <Block position={[0, 2.3, PANEL_Z]} size={[9.6, 3.6, 0.3]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* Four gauges: a pale track, and a coloured fill that rises from its base */}
      {GAUGES.map((gauge) => {
        const height = Math.max(0.05, level[gauge.id] * GAUGE_MAX);
        return [
          <Block
            key={`${gauge.id}-track`}
            position={[gauge.x, GAUGE_BASE_Y + GAUGE_MAX / 2, PANEL_Z + 0.2]}
            size={[GAUGE_WIDTH + 0.2, GAUGE_MAX + 0.2, 0.1]}
            color={palette.floor}
            reducedMotion={reducedMotion}
          />,
          <Block
            key={`${gauge.id}-fill`}
            position={[gauge.x, GAUGE_BASE_Y + height / 2, PANEL_Z + 0.32]}
            size={[GAUGE_WIDTH, height, 0.16]}
            color={gauge.color}
            highlighted={highlight.has(gauge.id)}
            reducedMotion={reducedMotion}
          />,
        ];
      })}

      {/* Too many numbers: small readings all over the panel */}
      {CLUTTER.map(([x, y], i) => (
        <Block
          key={`clutter-${i}`}
          position={cluttered ? [x, y, PANEL_Z + 0.45] : [x, HIDDEN_Y, PANEL_Z]}
          size={[0.5, 0.3, 0.1]}
          color={palette.slate}
          highlighted={highlight.has('clutter')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The one oven */}
      <Block
        position={OVEN}
        size={[1.4, 1.2, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('oven')}
        reducedMotion={reducedMotion}
      />
      {/* The toastie in the oven (on top, so it can be seen) */}
      <Block
        position={ovenInUse ? [OVEN[0], 1.2 + TOASTIE[1] / 2, OVEN[2]] : [OVEN[0], HIDDEN_Y, OVEN[2]]}
        size={TOASTIE}
        color={palette.yellow}
        highlighted={highlight.has('oven')}
        reducedMotion={reducedMotion}
      />
      {/* Toasties waiting for the oven: only in the rush */}
      {[0, 1, 2].map((n) => (
        <Block
          key={`waiting-${n}`}
          position={rush ? queueSlot(n) : [queueSlot(n)[0], HIDDEN_Y, OVEN[2]]}
          size={TOASTIE}
          color={palette.yellow}
          highlighted={highlight.has('queue')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
