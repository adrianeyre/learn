import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './promql-basics.meta';

/**
 * Monitoring with Prometheus & Grafana · PromQL Basics — a query as a production line: rows of series on the left,
 * a selector gate, a range window, a rate machine, a sum funnel and three answer boards. A second line of bucket rows
 * runs through its own funnel to a percentile scale.
 */

const HIDDEN_Y = -2;
const SERIES_X = -6;
const GATE_X = -4;
const WINDOW_X = -2.3;
const RATE_X = 0;
const FUNNEL_X = 2.2;
const ANSWERS_X = 5.2;
const BUCKETS_Z = 2.8;

const ROWS = [-1.2, -0.6, 0, 0.6, 1.2];
const PASSED = [-0.6, 0, 0.6];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const bucketsShown = stepId === 'histogram-quantile' || stepId === 'red-method' || stepId === 'mistakes-and-the-ui';

  return (
    <>
      <Lights />
      <Floor size={24} />

      {/* Every series of the metric, one row each */}
      {ROWS.map((z) =>
        [0, 1, 2].map((i) => (
          <Block
            key={`series-${z}-${i}`}
            position={[SERIES_X + i * 0.4, 0.15 + i * 0.1, z]}
            size={[0.3, 0.3 + i * 0.2, 0.3]}
            color={palette.orange}
            highlighted={highlight.has('series')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The selector gate */}
      <Block
        position={[GATE_X, 0.8, 0]}
        size={[0.3, 1.6, 3.2]}
        color={palette.slate}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* The range window around the last few samples of the rows that passed */}
      {PASSED.map((z) => (
        <Block
          key={`window-${z}`}
          position={[WINDOW_X, 0.35, z]}
          size={[1.4, 0.5, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('window')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* rate(): the machine that turns counts into speeds */}
      <Block
        position={[RATE_X, 0.7, 0]}
        size={[1.4, 1.4, 2.2]}
        color={palette.teal}
        highlighted={highlight.has('rate')}
        reducedMotion={reducedMotion}
      />

      {/* sum by: the funnel */}
      <Block
        position={[FUNNEL_X, 0.6, 0]}
        size={[1, 1.2, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('funnel')}
        reducedMotion={reducedMotion}
      />

      {/* Three answer boards: Rate, Errors, Duration */}
      {[-1, 0, 1].map((z) => (
        <Block
          key={`answer-${z}`}
          position={[ANSWERS_X, 0.9, z * 1.1]}
          size={[0.15, 1.2, 0.9]}
          color={palette.yellow}
          highlighted={highlight.has('answers')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Bucket rows, their own funnel, and the percentile scale */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Block
          key={`bucket-${i}`}
          position={[GATE_X + i * 0.5, bucketsShown ? 0.2 + i * 0.12 : HIDDEN_Y, BUCKETS_Z]}
          size={[0.35, 0.4 + i * 0.24, 0.35]}
          color={palette.violet}
          highlighted={highlight.has('buckets')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[FUNNEL_X, bucketsShown ? 0.5 : HIDDEN_Y, BUCKETS_Z]}
        size={[0.9, 1, 1]}
        color={palette.violet}
        highlighted={highlight.has('buckets')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ANSWERS_X - 0.8, bucketsShown ? 0.4 : HIDDEN_Y, BUCKETS_Z]}
        size={[1.4, 0.8, 1]}
        color={palette.pink}
        highlighted={highlight.has('scale')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
