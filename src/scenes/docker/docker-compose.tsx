import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './docker-compose.meta';

/**
 * Docker · Docker Compose — your computer as a platform with a compose.yaml
 * sheet on the left. The file first describes two planned services (see-through),
 * then `up` starts the café and a database on the project's default network,
 * each with a named volume. The café finds the database by name, logs pile up,
 * a change replaces only the café, and `down` leaves just the volumes.
 */

const STEPS = [
  'why-compose',
  'write-compose-file',
  'compose-up',
  'shared-network',
  'logs-and-config',
  'change-and-update',
  'down-and-volumes',
] as const;

const FILE_X = -3.8;
const NET_X = 1;
const CAFE_X = -0.3;
const DB_X = 2.4;
const BOX_Y = 0.9;
const VOLUME_Z = -1.9;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const down = stepId === 'down-and-volumes';
  const planned = index === 1;
  const running = index >= 2 && !down;
  const linked = index >= 3 && !down;
  const logs = index === 4;
  const volumes = index >= 2;

  return (
    <>
      <Lights />
      <Floor />
      {/* Your computer (the host) */}
      <Block position={[0, 0.15, 0]} size={[10, 0.3, 5]} color={palette.slate} reducedMotion={reducedMotion} />
      {/* compose.yaml, standing like a sheet of paper */}
      <Block
        position={[FILE_X, 1.15, 0]}
        size={[1.3, 1.7, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('file')}
        reducedMotion={reducedMotion}
      />
      {/* Logs printed by the services */}
      {logs
        ? [0, 1, 2].map((i) => (
            <Block
              key={i}
              position={[FILE_X, 0.36 + i * 0.14, 1.5]}
              size={[1.2, 0.08, 0.6]}
              color={palette.orange}
              highlighted={highlight.has('logs')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {/* The project's default network */}
      {running ? (
        <Block
          position={[NET_X, 0.35, 0]}
          size={[4.6, 0.1, 2.6]}
          color={palette.violet}
          opacity={0.75}
          highlighted={highlight.has('network')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The cafe and db services: see-through while planned, solid once running */}
      {planned || running ? (
        <>
          <Block
            position={[CAFE_X, BOX_Y, 0]}
            size={[1, 1, 1]}
            color={palette.pink}
            opacity={planned ? 0.35 : 1}
            highlighted={highlight.has('cafe')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[DB_X, BOX_Y, 0]}
            size={[1, 1, 1]}
            color={palette.orange}
            opacity={planned ? 0.35 : 1}
            highlighted={highlight.has('db')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {running ? (
        <>
          {/* Health check light on the database */}
          <Block
            position={[DB_X, 1.6, 0]}
            size={[0.3, 0.3, 0.3]}
            color={palette.teal}
            highlighted={highlight.has('health')}
            reducedMotion={reducedMotion}
          />
          {/* Published host port 8000, linked to the café */}
          <Block
            position={[CAFE_X, 0.45, 2.1]}
            size={[0.6, 0.3, 0.4]}
            color={palette.yellow}
            highlighted={highlight.has('port')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CAFE_X, 0.55, 1.2]}
            size={[0.12, 0.12, 1.4]}
            color={palette.yellow}
            reducedMotion={reducedMotion}
          />
          {/* Mounts from each container to its volume */}
          {[CAFE_X, DB_X].map((x) => (
            <Block
              key={x}
              position={[x, 0.55, -1.05]}
              size={[0.12, 0.12, 1.1]}
              color={palette.teal}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
      {/* The café finds db by name on the default network */}
      {linked ? (
        <Block
          position={[(CAFE_X + 0.5 + DB_X - 0.5) / 2, BOX_Y, 0]}
          size={[DB_X - 0.5 - (CAFE_X + 0.5), 0.12, 0.12]}
          color={palette.violet}
          highlighted={highlight.has('dns-link')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* Named volumes: cafe-data and db-data */}
      {volumes ? (
        <>
          <Block
            position={[CAFE_X, 0.45, VOLUME_Z]}
            size={[0.9, 0.3, 0.6]}
            color={palette.teal}
            highlighted={highlight.has('cafe-volume')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[DB_X, 0.45, VOLUME_Z]}
            size={[0.9, 0.3, 0.6]}
            color={palette.teal}
            highlighted={highlight.has('db-volume')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
