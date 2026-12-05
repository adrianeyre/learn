import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './what-is-ci-cd.meta';

/**
 * CI/CD with GitHub Actions · What Is CI/CD? — six stage pads in a row, like a conveyor: lint, test, build image,
 * staging, approve and production. A big orange crate with two pink faults stands for three weeks of changes; small
 * boxes replace it. CI lights lint and test teal, continuous delivery adds a violet image, a teal staging pad and a
 * yellow approval gate, and continuous deployment lowers the gate and lights production. Then a slate repository
 * slab with a violet .github block appears, and the Learner's copy of the café rises onto it.
 */

const ORDER = [
  'big-rare-changes-are-risky',
  'continuous-integration',
  'continuous-delivery',
  'continuous-deployment',
  'the-pipeline',
  'github-actions',
  'copy-the-sample-app',
  'put-it-on-github',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const PAD_Y = 0.1;

/** The six stage pads, left to right, and the Step from which each glows teal (the gate pad glows yellow). */
const PADS = [
  { id: 'lint', x: -5, from: 'continuous-integration' },
  { id: 'test', x: -3, from: 'continuous-integration' },
  { id: 'image', x: -1, from: 'continuous-delivery' },
  { id: 'staging', x: 1, from: 'continuous-delivery' },
  { id: 'gate', x: 3, from: 'continuous-delivery' },
  { id: 'production', x: 5, from: 'continuous-deployment' },
] as const;

/** Small changes waiting in the queue to the left of the first pad, from CI onwards. */
const QUEUE = [-7.4, -6.8, -6.2] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const integrated = reached(stepId, 'continuous-integration');
  const delivered = reached(stepId, 'continuous-delivery');
  const deployed = reached(stepId, 'continuous-deployment');
  const onGitHub = reached(stepId, 'github-actions');
  const copied = reached(stepId, 'copy-the-sample-app');
  const pushed = reached(stepId, 'put-it-on-github');
  const bigCrate = stepId === 'big-rare-changes-are-risky';

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The six stage pads */}
      {PADS.map((pad) => {
        const lit = reached(stepId, pad.from);
        const color = !lit ? palette.slate : pad.id === 'gate' ? palette.yellow : palette.teal;
        return (
          <Block
            key={pad.id}
            position={[pad.x, PAD_Y, 0]}
            size={[1.6, 0.2, 1.6]}
            color={color}
            highlighted={highlight.has(pad.id)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Three weeks of changes in one big crate, with two faults inside */}
      <Block
        position={[-5, bigCrate ? 1.1 : HIDDEN_Y - 2, 0]}
        size={[1.8, 1.8, 1.8]}
        color={palette.orange}
        opacity={0.55}
        highlighted={highlight.has('crate')}
        reducedMotion={reducedMotion}
      />
      {[-0.4, 0.35].map((dx, i) => (
        <Block
          key={`fault-${i}`}
          position={[-5 + dx, bigCrate ? 0.9 + i * 0.5 : HIDDEN_Y, 0.1]}
          size={[0.35, 0.35, 0.35]}
          color={palette.pink}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Small changes: a queue, plus one box being checked on the test pad */}
      {QUEUE.map((x, i) => (
        <Block
          key={`queued-${i}`}
          position={[x, integrated ? 0.45 : HIDDEN_Y, 0]}
          size={[0.45, 0.45, 0.45]}
          color={palette.orange}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[-3, integrated ? 0.5 : HIDDEN_Y, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />

      {/* The image built from a checked change, and the same image on staging (and production, once deployed) */}
      <Block
        position={[-1, delivered ? 0.55 : HIDDEN_Y, 0]}
        size={[0.7, 0.7, 0.7]}
        color={palette.violet}
        highlighted={highlight.has('image')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1, delivered ? 0.55 : HIDDEN_Y, 0]}
        size={[0.7, 0.7, 0.7]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[5, deployed ? 0.55 : HIDDEN_Y, 0]}
        size={[0.7, 0.7, 0.7]}
        color={palette.violet}
        highlighted={highlight.has('production')}
        reducedMotion={reducedMotion}
      />

      {/* The approval gate: two posts and a bar; continuous deployment lowers it into the floor */}
      {[-0.7, 0.7].map((dz) => (
        <Block
          key={`post-${dz}`}
          position={[3, delivered && !deployed ? 0.8 : HIDDEN_Y, dz]}
          size={[0.15, 1.4, 0.15]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[3, delivered && !deployed ? 1.4 : HIDDEN_Y, 0]}
        size={[0.2, 0.2, 1.6]}
        color={palette.yellow}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* The repository on GitHub, under the pipeline, with its .github/workflows folder */}
      <Block
        position={[0, onGitHub ? -0.25 : HIDDEN_Y - 3, 2.6]}
        size={[12.5, 0.3, 2]}
        color={palette.slate}
        highlighted={highlight.has('repository')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.5, onGitHub ? 0.15 : HIDDEN_Y, 2.6]}
        size={[1.4, 0.5, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('workflows')}
        reducedMotion={reducedMotion}
      />

      {/* The Learner's copy of the café: beside the slab on their computer, then pushed up onto it */}
      <Block
        position={pushed ? [-1.5, 0.35, 2.6] : [-4.5, copied ? 0.35 : HIDDEN_Y, 5]}
        size={[1.6, 0.9, 1.2]}
        color={palette.orange}
        highlighted={highlight.has('copy')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
