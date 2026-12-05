import { useEffect, useState } from 'react';
import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './running-containers.meta';

/**
 * Docker · Running Containers — one image on the left starts containers that
 * move between three floor areas: Created, Running and Stopped. New
 * containers appear in Created and then move to Running (or jump straight
 * there with reduced motion).
 */

type Zone = 'created' | 'running' | 'stopped';
type Name = 'cafe' | 'cafe-2' | 'cafe-3';

const IMAGE_X = -4.2;
const ZONE_X: Record<Zone, number> = { created: -1.4, running: 1.2, stopped: 3.8 };
const ZONE_COLOR: Record<Zone, string> = { created: palette.yellow, running: palette.teal, stopped: palette.slate };
const SLOT_Z: Record<Name, number> = { cafe: -1.4, 'cafe-2': 0, 'cafe-3': 1.4 };
const BOX = 0.9;
const BOX_Y = 0.06 + BOX / 2;

interface Placement {
  zone: Zone;
  /** Created in this Step, so it pauses in Created before it starts. */
  isNew?: boolean;
}

/** Where each container is in each Step; missing means it doesn't exist. */
const LAYOUT: Record<string, Partial<Record<Name, Placement>>> = {
  'run-a-container': { cafe: { zone: 'running', isNew: true } },
  'list-containers': { cafe: { zone: 'running' } },
  'look-inside': { cafe: { zone: 'running' } },
  'stop-and-start': { cafe: { zone: 'stopped' } },
  'many-containers': {
    cafe: { zone: 'running' },
    'cafe-2': { zone: 'running', isNew: true },
    'cafe-3': { zone: 'running', isNew: true },
  },
  'clean-up-and-restart': { cafe: { zone: 'running', isNew: true } },
};

/** Milliseconds a new container waits in Created before it starts. */
const CREATED_PAUSE = 900;

function Container({
  name,
  zone,
  highlighted,
  portHighlighted,
  reducedMotion,
}: {
  name: Name;
  zone: Zone;
  highlighted: boolean;
  portHighlighted: boolean;
  reducedMotion: boolean;
}) {
  const x = ZONE_X[zone];
  const z = SLOT_Z[name];
  const stopped = zone === 'stopped';
  return (
    <>
      {/* The container shell, with the app inside */}
      <Block
        position={[x, BOX_Y, z]}
        size={[BOX, BOX, BOX]}
        color={stopped ? palette.slate : palette.pink}
        opacity={stopped ? 0.4 : 0.5}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[x, BOX_Y - 0.1, z]}
        size={[0.4, 0.4, 0.4]}
        color={stopped ? palette.slate : palette.violet}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      {/* A published port: only while the container is running */}
      {zone === 'running' ? (
        <Block
          position={[x + 0.55, BOX_Y - 0.15, z]}
          size={[0.2, 0.3, 0.3]}
          color={palette.orange}
          highlighted={portHighlighted}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  // New containers rest in Created until the pause for this Step is over.
  const [startedFor, setStartedFor] = useState<string | null>(null);
  useEffect(() => {
    if (reducedMotion) return undefined;
    const timer = setTimeout(() => setStartedFor(stepId), CREATED_PAUSE);
    return () => clearTimeout(timer);
  }, [stepId, reducedMotion]);
  const waiting = !reducedMotion && startedFor !== stepId;

  const layout = (stepId !== null ? LAYOUT[stepId] : undefined) ?? {};
  const cafe = layout.cafe;
  const showLogs = stepId === 'look-inside';
  const showRestart = stepId === 'clean-up-and-restart';

  return (
    <>
      <Lights />
      <Floor size={16} />
      {/* The image: a stack of layers */}
      {[0, 1, 2].map((layer) => (
        <Block
          key={layer}
          position={[IMAGE_X, 0.2 + layer * 0.42, 0]}
          size={[1.6 - layer * 0.2, 0.36, 1.6 - layer * 0.2]}
          color={palette.violet}
          highlighted={highlight.has('image')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The three state areas on the floor */}
      {(Object.keys(ZONE_X) as Zone[]).map((zone) => (
        <Block
          key={zone}
          position={[ZONE_X[zone], 0.03, 0]}
          size={[2.2, 0.06, 4.4]}
          color={ZONE_COLOR[zone]}
          opacity={0.75}
          highlighted={highlight.has(zone)}
          reducedMotion={reducedMotion}
        />
      ))}
      {(Object.keys(SLOT_Z) as Name[]).map((name) => {
        const placement = layout[name];
        if (!placement) return null;
        const zone = placement.isNew && waiting ? 'created' : placement.zone;
        return (
          <Container
            // A container that is new in this Step mounts afresh in Created;
            // others keep their mesh so they glide between areas.
            key={placement.isNew ? `${name}-new-${stepId ?? ''}` : name}
            name={name}
            zone={zone}
            highlighted={highlight.has(name)}
            portHighlighted={highlight.has('port')}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {/* Logs: a sheet of output above the running cafe container */}
      {showLogs && cafe ? (
        <Block
          position={[ZONE_X[cafe.zone], 1.55, SLOT_Z.cafe]}
          size={[0.7, 0.5, 0.05]}
          color={palette.yellow}
          highlighted={highlight.has('logs')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* Restart policy: a ring around the cafe container */}
      {showRestart ? (
        <mesh position={[ZONE_X.running, 0.12, SLOT_Z.cafe]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.8, 0.07, 12, 48]} />
          <meshStandardMaterial
            color={palette.yellow}
            emissive={highlight.has('restart') ? '#ffe066' : '#000000'}
            emissiveIntensity={highlight.has('restart') ? 0.45 : 0}
          />
        </mesh>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
