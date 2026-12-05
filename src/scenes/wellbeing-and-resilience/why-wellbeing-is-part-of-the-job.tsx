import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-wellbeing-is-part-of-the-job.meta';

/**
 * Wellbeing & Resilience · Why Wellbeing Is Part of the Job — the job demands-resources model. A barista stands
 * between a pink stack of job demands (left) and a teal stack of job resources (right). Two paths lead forward:
 * orange towards strain and yellow towards energy. Finally you step in, one demand sinks away and a new resource
 * arrives.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const CUBE: Vec3 = [0.7, 0.7, 0.7];
const GAP = 0.74;
const HIDDEN_Y = -0.8;

const BARISTA: Vec3 = [0, PERSON[1] / 2, 0];
const YOU_SHOWN: Vec3 = [0.75, PERSON[1] / 2, 0.6];
const YOU_HIDDEN: Vec3 = [0.75, -1, 0.6];

const DEMAND_X = -2.3;
const RESOURCE_X = 2.3;

/** Height of the nth block in a stack, from the floor up. */
function stackY(n: number): number {
  return CUBE[1] / 2 + n * GAP;
}

const ORDER = ['wellbeing-at-work', 'job-demands', 'job-resources', 'two-paths', 'what-you-shape'];

/** True once the Lesson has reached (or passed) the given Step. */
function reached(stepId: string | null, step: string): boolean {
  return stepId !== null && ORDER.indexOf(stepId) >= ORDER.indexOf(step);
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const demands = reached(stepId, 'job-demands');
  const resources = reached(stepId, 'job-resources');
  const paths = reached(stepId, 'two-paths');
  const shaping = stepId === 'what-you-shape';

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The barista */}
      <Block
        position={BARISTA}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('barista')}
        reducedMotion={reducedMotion}
      />

      {/* Job demands: four pink blocks on the left. When you shape the work, the top one sinks away. */}
      {[0, 1, 2, 3].map((n) => {
        const removed = shaping && n === 3;
        return (
          <Block
            key={`demand-${n}`}
            position={[DEMAND_X, demands && !removed ? stackY(n) : HIDDEN_Y, 0]}
            size={CUBE}
            color={palette.pink}
            highlighted={demands && highlight.has('demands')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Job resources: three teal blocks on the right, and a fourth that you add */}
      {[0, 1, 2, 3].map((n) => {
        const shown = n < 3 ? resources : shaping;
        return (
          <Block
            key={`resource-${n}`}
            position={[RESOURCE_X, shown ? stackY(n) : HIDDEN_Y, 0]}
            size={CUBE}
            color={palette.teal}
            highlighted={shown && highlight.has('resources')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Two paths forward: towards strain (orange, left) and towards energy (yellow, right) */}
      {[1.3, 2.3, 3.3].map((z, i) => (
        <Block
          key={`strain-${z}`}
          position={[-0.6 - i * 0.55, paths ? 0.06 : HIDDEN_Y, z]}
          size={[0.8, 0.12, 0.8]}
          color={palette.orange}
          highlighted={paths && highlight.has('strain-path')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[1.3, 2.3, 3.3].map((z, i) => (
        <Block
          key={`energy-${z}`}
          position={[0.6 + i * 0.55, paths ? 0.06 : HIDDEN_Y, z]}
          size={[0.8, 0.12, 0.8]}
          color={palette.yellow}
          highlighted={paths && highlight.has('energy-path')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You, the team lead */}
      <Block
        position={shaping ? YOU_SHOWN : YOU_HIDDEN}
        size={PERSON}
        color={palette.violet}
        highlighted={shaping && highlight.has('you')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
