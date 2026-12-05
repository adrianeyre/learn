import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './alerting-with-alertmanager.meta';

/**
 * Monitoring with Prometheus & Grafana · Alerting with Alertmanager — Prometheus on the left with its alerting rules
 * and a state lamp (inactive, pending, firing), promtool's test bench in front of it, Alertmanager in the middle and
 * the three pager receivers on the right. Later Steps light the road to the wrong pager, then the routing tree, a
 * group of alerts bundled into one, a silence over the kitchen's road, and Grafana above it all.
 */

const HIDDEN_Y = -2;
const PROM_X = -4.5;
const AM_X = 0.5;
const RECEIVERS_X = 5.5;
const JUNCTION_X = 2.8;
const RECEIVER_Z = { cafe: -2, kitchen: 0, tickets: 2 } as const;

/** Which Steps the alert is pending or firing in. */
const PENDING_STEPS = new Set(['pending-and-firing']);
const FIRING_STEPS = new Set(['fire-an-alert', 'routing', 'grouping', 'silences', 'alerts-in-grafana']);
/** Steps after the routing tree is loaded. */
const ROUTED_STEPS = new Set(['routing', 'grouping', 'silences', 'alerts-in-grafana']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const firing = FIRING_STEPS.has(stepId ?? '');
  const pending = PENDING_STEPS.has(stepId ?? '');
  const routed = ROUTED_STEPS.has(stepId ?? '');
  const testing = stepId === 'test-with-promtool';
  const grouped = stepId === 'grouping';
  const silenced = stepId === 'silences';
  const grafanaShown = stepId === 'alerts-in-grafana';
  const lampColour = firing ? palette.orange : pending ? palette.yellow : palette.slate;

  return (
    <>
      <Lights />
      <Floor size={22} />

      {/* Prometheus, with its alerting rules stacked on top and a lamp for the alert's state */}
      <Block
        position={[PROM_X, 0.8, 0]}
        size={[2, 1.6, 2.2]}
        color={palette.orange}
        highlighted={highlight.has('prometheus')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((i) => (
        <Block
          key={`rule-${i}`}
          position={[PROM_X - 0.5 + i * 0.5, 1.75, 0]}
          size={[0.4, 0.3, 1.2]}
          color={palette.yellow}
          highlighted={highlight.has('rules')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[PROM_X + 0.6, 2.2, -0.7]}
        size={[0.5, 0.5, 0.5]}
        color={lampColour}
        highlighted={highlight.has('lamp')}
        reducedMotion={reducedMotion}
      />

      {/* promtool's test bench: made-up series in, expected alerts out */}
      {[0.4, 0.8, 1.2].map((h, i) => (
        <Block
          key={`series-${i}`}
          position={[PROM_X - 0.6 + i * 0.6, testing ? h / 2 : HIDDEN_Y, 2.8]}
          size={[0.4, h, 0.4]}
          color={palette.orange}
          highlighted={highlight.has('promtool')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[PROM_X, testing ? 0.15 : HIDDEN_Y, 3.6]}
        size={[2.4, 0.3, 0.6]}
        color={palette.slate}
        highlighted={highlight.has('promtool')}
        reducedMotion={reducedMotion}
      />

      {/* The road from Prometheus to Alertmanager, used once the alert fires */}
      <Block
        position={[(PROM_X + AM_X) / 2, 0.3, 0]}
        size={[AM_X - PROM_X - 2.2, 0.1, 0.2]}
        color={firing ? palette.orange : palette.slate}
        highlighted={highlight.has('to-alertmanager')}
        reducedMotion={reducedMotion}
      />

      {/* Alertmanager */}
      <Block
        position={[AM_X, 0.9, 0]}
        size={[2, 1.8, 2.6]}
        color={palette.pink}
        highlighted={highlight.has('alertmanager')}
        reducedMotion={reducedMotion}
      />
      {/* A group: alerts bundled into one notification */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`grouped-${i}`}
          position={[AM_X, grouped ? 2 + i * 0.32 : HIDDEN_Y, 0]}
          size={[0.6, 0.26, 0.6]}
          color={palette.orange}
          highlighted={highlight.has('group')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The three receivers: café pager, kitchen pager and café tickets */}
      {(
        [
          ['cafe', palette.violet],
          ['kitchen', palette.teal],
          ['tickets', palette.yellow],
        ] as const
      ).map(([name, colour]) => (
        <Block
          key={`receiver-${name}`}
          position={[RECEIVERS_X, 0.5, RECEIVER_Z[name]]}
          size={[1.2, 1, 1.2]}
          color={colour}
          highlighted={highlight.has('receivers') || highlight.has(`receiver-${name}`)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Roads out: before routing, everything goes to the café's pager; after, each route has its own road */}
      {/* A trunk out of Alertmanager to a junction, then one branch along to each receiver */}
      <Block
        position={[(AM_X + 1 + JUNCTION_X) / 2, 0.3, 0]}
        size={[JUNCTION_X - AM_X - 1, 0.1, 0.2]}
        color={palette.pink}
        highlighted={highlight.has('routes') || highlight.has('wrong-road')}
        reducedMotion={reducedMotion}
      />
      {(['cafe', 'kitchen', 'tickets'] as const).map((name) => {
        const shown = name === 'cafe' || routed;
        const z = RECEIVER_Z[name];
        const roadHighlighted = highlight.has('routes') || (name === 'cafe' && highlight.has('wrong-road'));
        return (
          <group key={`road-${name}`}>
            {z !== 0 && (
              <Block
                position={[JUNCTION_X, shown ? 0.3 : HIDDEN_Y, z / 2]}
                size={[0.2, 0.1, Math.abs(z)]}
                color={palette.pink}
                highlighted={roadHighlighted}
                reducedMotion={reducedMotion}
              />
            )}
            <Block
              position={[(JUNCTION_X + RECEIVERS_X - 0.6) / 2, shown ? 0.3 : HIDDEN_Y, z]}
              size={[RECEIVERS_X - 0.6 - JUNCTION_X, 0.1, 0.2]}
              color={palette.pink}
              highlighted={roadHighlighted}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* A silence: a lid over the road to the kitchen's pager */}
      <Block
        position={[(JUNCTION_X + RECEIVERS_X - 0.6) / 2, silenced ? 0.4 : HIDDEN_Y, RECEIVER_Z.kitchen]}
        size={[1.2, 0.6, 1]}
        color={palette.slate}
        highlighted={highlight.has('silence')}
        reducedMotion={reducedMotion}
      />

      {/* Grafana over Prometheus and Alertmanager */}
      <Block
        position={[(PROM_X + AM_X) / 2, grafanaShown ? 3.4 : HIDDEN_Y, 0]}
        size={[6, 0.8, 2.4]}
        color={palette.pink}
        highlighted={highlight.has('grafana')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
