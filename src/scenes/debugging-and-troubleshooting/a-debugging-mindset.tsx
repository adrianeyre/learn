import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './a-debugging-mindset.meta';

/**
 * Debugging & Troubleshooting · A Debugging Mindset — the café's receipt for order 1001 in the middle, with a pink
 * subtotal that's £3.30 short. Four stations stand in a ring around it (observe, hypothesise, test, learn) and a
 * marker goes round them one Step at a time. At the end the fix goes into the till: the subtotal and the two other
 * things that share the bill, the loyalty points and the day report, turn teal.
 */

const HIDDEN_Y = -2;
const RADIUS = 2.6;

interface Station {
  id: 'observe' | 'hypothesise' | 'test' | 'learn';
  angle: number;
  color: string;
}

// Clockwise seen from above, starting front-left: observe, hypothesise (back-left), test (back-right), learn.
const STATIONS: readonly Station[] = [
  { id: 'observe', angle: (3 * Math.PI) / 4, color: palette.violet },
  { id: 'hypothesise', angle: (5 * Math.PI) / 4, color: palette.yellow },
  { id: 'test', angle: (7 * Math.PI) / 4, color: palette.teal },
  { id: 'learn', angle: Math.PI / 4, color: palette.orange },
];

function at(angle: number, radius: number, y: number): Vec3 {
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
}

function activeStation(stepId: string | null): Station['id'] | null {
  switch (stepId) {
    case 'observe':
    case 'hypothesise':
    case 'test':
    case 'learn':
      return stepId;
    default:
      return null;
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const ringShown = stepId !== null && stepId !== 'what-a-bug-is';
  const active = activeStation(stepId);
  const fixed = stepId === 'cause-not-symptom';
  const noteShown = stepId === 'hypothesise' || stepId === 'test' || stepId === 'learn' || fixed;
  const gapShown = stepId === 'what-a-bug-is' || stepId === 'observe';
  const markerStation = STATIONS.find((station) => station.id === active);

  return (
    <>
      <Lights />
      <Floor size={12} />

      {/* The receipt: a tall, thin slab, with its subtotal as a band across it */}
      <Block
        position={[0, 1.1, 0]}
        size={[1.2, 2.2, 0.15]}
        color={palette.floor}
        highlighted={highlight.has('receipt')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 0.9, 0.1]}
        size={[1, 0.25, 0.08]}
        color={fixed ? palette.teal : palette.pink}
        highlighted={highlight.has('receipt')}
        reducedMotion={reducedMotion}
      />

      {/* The gap: one latte's worth, £3.30, beside the receipt */}
      <Block
        position={gapShown ? [1.05, 0.9, 0.1] : [1.05, HIDDEN_Y, 0.1]}
        size={[0.45, 0.25, 0.25]}
        color={palette.pink}
        highlighted={highlight.has('gap')}
        reducedMotion={reducedMotion}
      />

      {/* The four stations of the loop */}
      {STATIONS.map((station) => (
        <Block
          key={station.id}
          position={at(station.angle, RADIUS, ringShown ? 0.35 : HIDDEN_Y)}
          size={[0.9, 0.7, 0.9]}
          color={station.color}
          highlighted={highlight.has(station.id) || highlight.has('stations')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The marker going round the loop */}
      <Block
        position={markerStation ? at(markerStation.angle, RADIUS, 1.05) : [0, HIDDEN_Y, 0]}
        size={[0.35, 0.35, 0.35]}
        color={palette.slate}
        highlighted={false}
        reducedMotion={reducedMotion}
      />

      {/* The hypothesis, written down before any code changes */}
      <Block
        position={noteShown ? at(STATIONS[1]!.angle, RADIUS + 1, 0.06) : [0, HIDDEN_Y, 0]}
        size={[0.7, 0.08, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('note')}
        reducedMotion={reducedMotion}
      />

      {/* What else shares the till's bill: the loyalty points and the day report */}
      {[-1, 1].map((side) => (
        <Block
          key={`shared-${side}`}
          position={fixed ? [side * 1.2, 0.3, 1.4] : [side * 1.2, HIDDEN_Y, 1.4]}
          size={[0.6, 0.6, 0.6]}
          color={palette.teal}
          highlighted={highlight.has('shared')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
