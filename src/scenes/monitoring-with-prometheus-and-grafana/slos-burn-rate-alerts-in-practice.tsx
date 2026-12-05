import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './slos-burn-rate-alerts-in-practice.meta';

/**
 * Monitoring with Prometheus & Grafana · SLOs & Burn-Rate Alerts in Practice — the café on the left, Prometheus in
 * the middle, Alertmanager and the error budget (a yellow tank) on the right. Later Steps add the café's requests,
 * seven recording-rule bars (one per window), the two burn-rate alerts, promtool, the pager and ticket receivers,
 * a draining budget and a Grafana panel.
 */

const HIDDEN_Y = -2;
const CAFE_X = -6;
const PROMETHEUS_X = -1.6;
const WINDOWS_X = 0.4;
const ALERTS_X = 2.6;
const ALERTMANAGER_X = 4.4;
const BUDGET_X = 6.6;
const BUDGET_HEIGHT = 3;

/** The seven recording-rule windows, from 5 minutes to 3 days, as bars of growing height. */
const WINDOWS = [0.4, 0.7, 0.9, 1.1, 1.4, 1.7, 2];
/** The café's requests, two of which failed. */
const REQUESTS = [0, 1, 2, 3, 4, 5, 6, 7];
const FAILED = new Set([2, 6]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const requestsShown = stepId === 'measure-the-sli';
  const step = stepId ?? '';
  const windowsShown = step !== '' && !['the-cafes-slo', 'measure-the-sli'].includes(step);
  const alertsShown = ['burn-rate-alerts', 'test-the-rules', 'watch-it-burn', 'slo-dashboard'].includes(step);
  const promtoolShown = stepId === 'test-the-rules';
  const burning = stepId === 'watch-it-burn' || stepId === 'slo-dashboard';
  const grafanaShown = stepId === 'slo-dashboard';
  const budgetHeight = burning ? 1.2 : BUDGET_HEIGHT;

  return (
    <>
      <Lights />
      <Floor size={22} />

      {/* The café, and the requests it answers on their way to Prometheus */}
      <Block
        position={[CAFE_X, 0.8, 0]}
        size={[1.6, 1.6, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      {REQUESTS.map((i) => (
        <Block
          key={`request-${i}`}
          position={[CAFE_X + 1.4 + i * 0.42, requestsShown ? 0.2 : HIDDEN_Y, 0]}
          size={[0.3, 0.3, 0.3]}
          color={FAILED.has(i) ? palette.orange : palette.violet}
          highlighted={highlight.has('requests')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Prometheus, and one recording-rule bar per window */}
      <Block
        position={[PROMETHEUS_X, 1, 0]}
        size={[1.8, 2, 1.8]}
        color={palette.orange}
        highlighted={highlight.has('prometheus')}
        reducedMotion={reducedMotion}
      />
      {WINDOWS.map((h, i) => (
        <Block
          key={`window-${i}`}
          position={[WINDOWS_X + (i % 2) * 0.5, windowsShown ? h / 2 : HIDDEN_Y, -1.5 + i * 0.5]}
          size={[0.36, h, 0.36]}
          color={palette.teal}
          highlighted={highlight.has('windows') || highlight.has('window-pairs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The two burn-rate alerts: a fast burn pages, a slow burn opens a ticket */}
      <Block
        position={[ALERTS_X, alertsShown ? 0.6 : HIDDEN_Y, -0.8]}
        size={[1, 1.2, 1]}
        color={palette.pink}
        highlighted={highlight.has('alerts')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ALERTS_X, alertsShown ? 0.4 : HIDDEN_Y, 0.8]}
        size={[1, 0.8, 1]}
        color={palette.yellow}
        highlighted={highlight.has('alerts')}
        reducedMotion={reducedMotion}
      />

      {/* promtool checks and tests the rules before they're loaded */}
      <Block
        position={[1.4, promtoolShown ? 0.3 : HIDDEN_Y, 2.2]}
        size={[1.6, 0.6, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('promtool')}
        reducedMotion={reducedMotion}
      />

      {/* Alertmanager, with the pager and the ticket tray it routes to */}
      <Block
        position={[ALERTMANAGER_X, 0.8, 0]}
        size={[1.2, 1.6, 2]}
        color={palette.slate}
        highlighted={highlight.has('alertmanager')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ALERTMANAGER_X, alertsShown ? 0.25 : HIDDEN_Y, -1.8]}
        size={[0.8, 0.5, 0.8]}
        color={palette.pink}
        highlighted={highlight.has('receivers')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ALERTMANAGER_X, alertsShown ? 0.1 : HIDDEN_Y, 1.8]}
        size={[1, 0.2, 0.8]}
        color={palette.yellow}
        highlighted={highlight.has('receivers')}
        reducedMotion={reducedMotion}
      />

      {/* The error budget: a tank that drains when the café fails too often */}
      <Block
        position={[BUDGET_X, budgetHeight / 2, 0]}
        size={[1.4, budgetHeight, 1.4]}
        color={palette.yellow}
        highlighted={highlight.has('budget')}
        reducedMotion={reducedMotion}
      />

      {/* The SLO dashboard in Grafana, above the alerts and the budget */}
      <Block
        position={[5.2, grafanaShown ? 3.4 : HIDDEN_Y, 0]}
        size={[4.2, 1.4, 2.4]}
        color={palette.pink}
        highlighted={highlight.has('grafana')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
