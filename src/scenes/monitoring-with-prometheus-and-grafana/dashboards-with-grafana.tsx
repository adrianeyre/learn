import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './dashboards-with-grafana.meta';

/**
 * Monitoring with Prometheus & Grafana · Dashboards with Grafana — Prometheus, Loki and Tempo along the back, Grafana
 * in the middle with its data source roads, and a dashboard wall in front. Later Steps add the RED panels, the
 * service drop-down, a logs panel linked to Tempo, and the folder of JSON files Grafana loads, with Git beside it.
 */

const HIDDEN_Y = -2;
const STORES_Z = -3;
const GRAFANA_Z = -0.5;
const WALL_Z = 1.8;
const FOLDER_X = -4.5;

const STORES = [
  { x: -2.5, color: palette.orange },
  { x: 0, color: palette.yellow },
  { x: 2.5, color: palette.teal },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const panelsShown = stepId !== null && stepId !== 'data-sources' && stepId !== 'data-sources-as-code';
  const variableShown =
    stepId === 'variables' ||
    stepId === 'logs-and-traces' ||
    stepId === 'dashboards-as-code' ||
    stepId === 'change-the-code';
  const logsShown = stepId === 'logs-and-traces' || stepId === 'dashboards-as-code' || stepId === 'change-the-code';
  const fileShown = stepId === 'dashboards-as-code' || stepId === 'change-the-code';

  return (
    <>
      <Lights />
      <Floor size={24} />

      {/* Prometheus, Loki and Tempo along the back */}
      {STORES.map(({ x, color }) => (
        <Block
          key={`store-${x}`}
          position={[x, 0.7, STORES_Z]}
          size={[1.6, 1.4, 1.4]}
          color={color}
          highlighted={highlight.has('stores')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Grafana, its data source file, and a road to each store */}
      <Block
        position={[0, 0.5, GRAFANA_Z]}
        size={[2.4, 1, 1.2]}
        color={palette.pink}
        highlighted={highlight.has('grafana')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.6, 0.25, GRAFANA_Z]}
        size={[0.6, 0.5, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('ds-file')}
        reducedMotion={reducedMotion}
      />
      {STORES.map(({ x }) => (
        <Block
          key={`road-${x}`}
          position={[x * 0.4, 0.15, (STORES_Z + GRAFANA_Z) / 2]}
          size={[0.18, 0.1, 1.2]}
          color={palette.slate}
          highlighted={highlight.has('roads')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The dashboard wall: the service drop-down, three RED panels and a logs panel */}
      <Block
        position={[-2.2, variableShown ? 2.8 : HIDDEN_Y, WALL_Z]}
        size={[1, 0.3, 0.12]}
        color={palette.violet}
        highlighted={highlight.has('variable')}
        reducedMotion={reducedMotion}
      />
      {[-1.8, 0, 1.8].map((x) => (
        <Block
          key={`panel-${x}`}
          position={[x, panelsShown ? 1.9 : HIDDEN_Y, WALL_Z]}
          size={[1.6, 1.1, 0.12]}
          color={palette.yellow}
          highlighted={highlight.has('panels')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[0, logsShown ? 0.7 : HIDDEN_Y, WALL_Z]}
        size={[5.2, 0.9, 0.12]}
        color={palette.yellow}
        highlighted={highlight.has('logs-panel')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[2.6, logsShown ? 0.5 : HIDDEN_Y, 0]}
        size={[0.15, 0.1, 3.5]}
        color={palette.teal}
        highlighted={highlight.has('trace-link')}
        reducedMotion={reducedMotion}
      />

      {/* The folder of dashboard JSON files, and Git beside it */}
      <Block
        position={[FOLDER_X, fileShown ? 0.4 : HIDDEN_Y, 1]}
        size={[1.6, 0.8, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('folder')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FOLDER_X, fileShown ? 1 : HIDDEN_Y, 1]}
        size={[0.8, 0.5, 1]}
        color={palette.yellow}
        highlighted={highlight.has('file')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FOLDER_X, fileShown ? 0.4 : HIDDEN_Y, 2.8]}
        size={[0.7, 0.8, 0.7]}
        color={palette.violet}
        highlighted={highlight.has('git')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
