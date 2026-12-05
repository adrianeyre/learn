import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './single-responsibility.meta';

/**
 * SOLID Principles · Single Responsibility — one OrderSystem block that three
 * people all ask to change. It shows its four jobs as slices, then the slices
 * slide apart into Menu, PriceCalculator, OrderService and Receipts, each
 * person facing only their part, and a receipt change fails only the receipt test.
 */

const Y = 0.6;
const SLICE: Vec3 = [0.6, 1.2, 1.2];
const PART: Vec3 = [1.2, 1.2, 1.2];

interface Job {
  id: string;
  color: string;
  together: Vec3;
  apart: Vec3;
}

const JOBS: readonly Job[] = [
  { id: 'menu', color: palette.teal, together: [-0.9, Y, 0], apart: [-3, Y, 0] },
  { id: 'pricing', color: palette.orange, together: [-0.3, Y, 0], apart: [-1, Y, 0] },
  { id: 'orders', color: palette.violet, together: [0.3, Y, 0], apart: [1, Y, 0] },
  { id: 'receipts', color: palette.yellow, together: [0.9, Y, 0], apart: [3, Y, 0] },
];

interface Person {
  id: string;
  color: string;
  together: Vec3;
  /** The one job this person asks to change. */
  job: string;
}

const PEOPLE: readonly Person[] = [
  { id: 'menu-manager', color: palette.teal, together: [-1.4, 0.6, 2.6], job: 'menu' },
  { id: 'owner', color: palette.orange, together: [0, 0.6, 2.6], job: 'pricing' },
  { id: 'marketing', color: palette.yellow, together: [1.4, 0.6, 2.6], job: 'receipts' },
];

const SPLIT_STEPS = new Set(['split-the-class', 'test-each-part', 'how-big-is-one-job']);

interface LinkProps {
  from: Vec3;
  to: Vec3;
  highlighted?: boolean;
  reducedMotion: boolean;
}

/** A thin bar along the floor joining two blocks. */
function Link({ from, to, highlighted = false, reducedMotion }: LinkProps) {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const mid: Vec3 = [(from[0] + to[0]) / 2, 0.1, (from[2] + to[2]) / 2];
  return (
    <group position={[...mid]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <Block
        position={[0, 0, 0]}
        size={[Math.hypot(dx, dz), 0.08, 0.08]}
        color={palette.slate}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const split = stepId !== null && SPLIT_STEPS.has(stepId);
  const showJobs = split || stepId === 'find-the-jobs';
  const testing = stepId === 'test-each-part';
  const jobAt = new Map(JOBS.map((job) => [job.id, split ? job.apart : job.together]));

  return (
    <>
      <Lights />
      <Floor />

      {/* OrderSystem's four jobs: one purple block, then coloured slices, then separate parts */}
      {JOBS.map((job) => (
        <Block
          key={job.id}
          position={split ? job.apart : job.together}
          size={split ? PART : SLICE}
          color={showJobs ? job.color : palette.violet}
          highlighted={highlight.has('jobs') || highlight.has('parts')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The people who ask for changes, each joined to what they would change */}
      {PEOPLE.map((person) => {
        const target = jobAt.get(person.job)!;
        const at: Vec3 = split ? [target[0], 0.6, 2.6] : person.together;
        return (
          <group key={person.id}>
            <Block
              position={at}
              size={[0.35, 1.2, 0.35]}
              color={person.color}
              highlighted={highlight.has('people')}
              reducedMotion={reducedMotion}
            />
            <Link
              from={at}
              to={split ? target : [0, Y, 0]}
              highlighted={highlight.has('people')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* One test per part; only the receipt test fails when the receipt changes */}
      {split
        ? JOBS.map((job) => {
            const failed = testing && job.id === 'receipts';
            return (
              <Block
                key={`test-${job.id}`}
                position={[job.apart[0] + 0.55, failed ? 0.05 : 0.2, 1.3]}
                size={[0.45, 0.4, 0.45]}
                color={palette.slate}
                highlighted={failed && highlight.has('receipt-test')}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
