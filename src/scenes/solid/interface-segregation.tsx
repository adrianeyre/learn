import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './interface-segregation.meta';

/**
 * SOLID Principles · Interface Segregation — three kitchen devices under one fat KitchenDevice
 * interface. Each device carries a cube per job; the jobs it can't do are see-through stubs. The fat
 * interface then splits into four small ones, the stubs vanish, and closing time asks only for the
 * Descalable devices.
 */

type Job = 'brew' | 'steam' | 'toast' | 'descale';
const JOBS: readonly Job[] = ['brew', 'steam', 'toast', 'descale'];
const JOB_COLOUR: Record<Job, string> = {
  brew: palette.orange,
  steam: palette.teal,
  toast: palette.yellow,
  descale: palette.pink,
};

interface Device {
  id: 'coffee' | 'kettle' | 'toaster';
  x: number;
  size: Vec3;
  /** The jobs this device can really do. */
  can: readonly Job[];
}

const DEVICES: readonly Device[] = [
  { id: 'coffee', x: -3, size: [1.3, 1.6, 1], can: ['brew', 'steam', 'descale'] },
  { id: 'kettle', x: 0, size: [0.9, 1, 0.9], can: ['brew', 'descale'] },
  { id: 'toaster', x: 3, size: [1.5, 0.7, 0.9], can: ['toast'] },
];

const INTERFACE_Z = -3;
const SPLIT_X: Record<Job, number> = { brew: -3.6, steam: -1.2, toast: 1.2, descale: 3.6 };
const CLOSING: Vec3 = [0, 0.3, 2.6];

const SPLIT_STEPS = new Set(['small-interfaces', 'clients-ask-for-less', 'isp-and-lsp']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const split = stepId !== null && SPLIT_STEPS.has(stepId);
  const stubsSeeThrough = stepId === 'forced-stubs';
  const showClosing = stepId === 'forced-stubs' || stepId === 'clients-ask-for-less';

  return (
    <>
      <Lights />
      <Floor />

      {/* The interface: one fat slab, or four small slabs, one per job */}
      {split ? (
        JOBS.map((job) => (
          <Block
            key={`interface-${job}`}
            position={[SPLIT_X[job], 0.9, INTERFACE_Z]}
            size={[1.8, 0.5, 0.8]}
            color={JOB_COLOUR[job]}
            highlighted={highlight.has('interfaces') || (job === 'descale' && highlight.has('descalable'))}
            reducedMotion={reducedMotion}
          />
        ))
      ) : (
        <Block
          position={[0, 0.9, INTERFACE_Z]}
          size={[8.6, 0.5, 0.8]}
          color={palette.violet}
          highlighted={highlight.has('interface')}
          reducedMotion={reducedMotion}
        />
      )}

      {/* The devices, each with a cube for every job it takes on */}
      {DEVICES.map((device) => {
        const jobs = split ? device.can : JOBS;
        const top = device.size[1];
        return (
          <group key={device.id}>
            <Block
              position={[device.x, top / 2, 0]}
              size={device.size}
              color={palette.slate}
              highlighted={highlight.has(device.id)}
              reducedMotion={reducedMotion}
            />
            {jobs.map((job, i) => {
              const faked = !device.can.includes(job);
              const crashes = device.id === 'toaster' && job === 'descale';
              return (
                <Block
                  key={`${device.id}-${job}`}
                  position={[device.x + (i - (jobs.length - 1) / 2) * 0.45, top + 0.3, 0]}
                  size={[0.36, 0.36, 0.36]}
                  color={JOB_COLOUR[job]}
                  opacity={faked && stubsSeeThrough ? 0.3 : 1}
                  highlighted={
                    (faked && highlight.has('stubs') && crashes) ||
                    (device.id === 'toaster' && highlight.has('toaster'))
                  }
                  reducedMotion={reducedMotion}
                />
              );
            })}
          </group>
        );
      })}

      {/* Closing time: the code that descales the kitchen */}
      {showClosing ? (
        <Block
          position={CLOSING}
          size={[2.2, 0.6, 0.8]}
          color={palette.teal}
          highlighted={highlight.has('closing')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
