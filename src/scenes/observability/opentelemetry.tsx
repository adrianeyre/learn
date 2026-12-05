import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './opentelemetry.meta';

/**
 * Observability · OpenTelemetry — the pipeline from the services' code, through the thin API, to the SDK's
 * provider, processor and exporter, and out to telemetry files. Packets of telemetry travel along it: they gain a
 * resource label, change from odd pink shapes (made-up names) to one teal shape (semantic conventions), and finally
 * flow to a real backend that appears beside the files, while the code and the API stay where they are.
 */

const HIDDEN_Y = -2;
const API_X = -3.4;
const PROVIDER_X = -1;
const PROCESSOR_X = 1;
const EXPORTER_X = 3;
const FILES: Vec3 = [5.6, 0.6, -1];
const BACKEND: Vec3 = [5.6, 0.8, 1.6];

/** Where the three packets of telemetry sit: on the conveyor between the API and the exporter, or at the backend. */
function packetPosition(i: number, stepId: string | null): Vec3 {
  if (stepId === 'swap-the-exporter') return [BACKEND[0] - 0.5 + i * 0.5, 1.9, BACKEND[2]];
  if (stepId === null || stepId === 'api-and-sdk') return [-2 + i * 2, HIDDEN_Y, 0];
  return [-2.2 + i * 2.2, 1.9, 0];
}

/** With made-up names every packet is a different shape; with the semantic conventions they all match. */
const ODD_SHAPES: readonly Vec3[] = [
  [0.6, 0.3, 0.3],
  [0.3, 0.55, 0.3],
  [0.45, 0.45, 0.2],
];
const SAME_SHAPE: Vec3 = [0.45, 0.4, 0.4];

function packetSize(i: number, stepId: string | null): Vec3 {
  return stepId === 'made-up-names' ? (ODD_SHAPES[i] ?? SAME_SHAPE) : SAME_SHAPE;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const conventional = stepId === 'semantic-conventions' || stepId === 'swap-the-exporter';
  const labelled = stepId === 'the-resource' || stepId === 'made-up-names' || conventional;
  const backendShown = stepId === 'swap-the-exporter';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The café's two services: the only code that records telemetry, through the API */}
      <Block position={[-5.4, 0.5, -0.8]} size={[1.3, 1, 1.1]} color={palette.violet} reducedMotion={reducedMotion} />
      <Block position={[-5.4, 0.5, 0.8]} size={[1.3, 1, 1.1]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* The API: a thin layer in front of the code */}
      <Block
        position={[API_X, 0.8, 0]}
        size={[0.25, 1.6, 3]}
        color={palette.teal}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {/* The SDK: a see-through case around the provider, the processor and the exporter */}
      <Block
        position={[1, 0.9, 0]}
        size={[6, 1.8, 3.2]}
        color={palette.slate}
        opacity={0.25}
        highlighted={highlight.has('sdk')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROVIDER_X, 0.5, 0]}
        size={[1.2, 1, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('provider')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROCESSOR_X, 0.5, 0]}
        size={[1.2, 1, 1.4]}
        color={palette.orange}
        highlighted={highlight.has('processor')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[EXPORTER_X, 0.5, 0]}
        size={[1.2, 1, 1.4]}
        color={palette.yellow}
        highlighted={highlight.has('exporter')}
        reducedMotion={reducedMotion}
      />

      {/* Where the telemetry goes: a pile of files, and a real backend that appears when the exporter is swapped */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`file-${i}`}
          position={[FILES[0], 0.15 + i * 0.32, FILES[2]]}
          size={[1, 0.26, 1.3]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={backendShown ? BACKEND : [BACKEND[0], HIDDEN_Y, BACKEND[2]]}
        size={[1.4, 1.6, 1.4]}
        color={palette.teal}
        highlighted={highlight.has('backend')}
        reducedMotion={reducedMotion}
      />

      {/* Packets of telemetry, each with its resource label on top */}
      {[0, 1, 2].map((i) => {
        const position = packetPosition(i, stepId);
        const size = packetSize(i, stepId);
        return (
          <group key={`packet-${i}`}>
            <Block
              position={position}
              size={size}
              color={conventional ? palette.teal : palette.pink}
              highlighted={highlight.has('packets')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={
                labelled
                  ? [position[0], position[1] + size[1] / 2 + 0.08, position[2]]
                  : [position[0], HIDDEN_Y, position[2]]
              }
              size={[0.36, 0.12, 0.36]}
              color={palette.yellow}
              highlighted={highlight.has('resource')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
