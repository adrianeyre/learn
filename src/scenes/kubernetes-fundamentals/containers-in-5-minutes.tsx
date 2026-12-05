import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './containers-in-5-minutes.meta';

/**
 * Kubernetes Fundamentals · Containers in 5 Minutes — your computer as a
 * platform with three stations in a row: a Dockerfile (a flat sheet), the
 * image it builds (a stack of layers) and a running container (a see-through
 * box holding a copy of the layers) with a published port. Then more
 * computers appear behind, and the two tools for Kubernetes, kind and kubectl.
 */

const STEPS = [
  'why-containers',
  'build-the-image',
  'run-a-container',
  'remove-the-container',
  'one-computer',
  'get-ready',
] as const;

const DOCKERFILE_X = -3.8;
const IMAGE_X = 0;
const CONTAINER_X = 3.8;
const LAYER_COLOURS = [palette.teal, palette.violet, palette.orange] as const;

/** A thin bar standing for an arrow between two stations. */
function Arrow({
  from,
  to,
  highlighted,
  reducedMotion,
}: {
  from: number;
  to: number;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Block
      position={[(from + to) / 2, 0.6, 0]}
      size={[to - from, 0.12, 0.12]}
      color={palette.slate}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

/** Another computer behind yours, with two containers on it. */
function Machine({ x, highlighted, reducedMotion }: { x: number; highlighted: boolean; reducedMotion: boolean }) {
  return (
    <>
      <Block
        position={[x, 0.15, -5]}
        size={[3, 0.3, 2.4]}
        color={palette.slate}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block position={[x - 0.6, 0.65, -5]} size={[0.7, 0.7, 0.7]} color={palette.pink} reducedMotion={reducedMotion} />
      <Block position={[x + 0.6, 0.65, -5]} size={[0.7, 0.7, 0.7]} color={palette.pink} reducedMotion={reducedMotion} />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const showBuild = index >= 1;
  const showContainer = index === 0 || index === 2;
  const showRun = index === 2;
  const showMachines = index === 4;
  const showTools = index === 5;

  return (
    <>
      <Lights />
      <Floor size={20} />
      {/* Your computer */}
      <Block
        position={[0, 0.15, 0]}
        size={[10, 0.3, 5]}
        color={palette.slate}
        highlighted={highlight.has('host')}
        reducedMotion={reducedMotion}
      />
      {showBuild ? (
        <>
          {/* The Dockerfile: a flat sheet of instructions */}
          <Block
            position={[DOCKERFILE_X, 0.34, 0]}
            size={[1.4, 0.08, 1.8]}
            color={palette.yellow}
            highlighted={highlight.has('dockerfile')}
            reducedMotion={reducedMotion}
          />
          <Arrow
            from={DOCKERFILE_X + 0.9}
            to={IMAGE_X - 0.9}
            highlighted={highlight.has('build-arrow')}
            reducedMotion={reducedMotion}
          />
          {/* The image: a stack of read-only layers */}
          {LAYER_COLOURS.map((color, i) => (
            <Block
              key={color}
              position={[IMAGE_X, 0.48 + i * 0.38, 0]}
              size={[1.4, 0.34, 1.4]}
              color={color}
              highlighted={highlight.has('image')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
      {showRun ? (
        <>
          <Arrow
            from={IMAGE_X + 0.9}
            to={CONTAINER_X - 1}
            highlighted={highlight.has('run-arrow')}
            reducedMotion={reducedMotion}
          />
          {/* Published port: a plug on the front edge, linked to the container */}
          <Block
            position={[CONTAINER_X, 0.45, 2.3]}
            size={[0.6, 0.3, 0.4]}
            color={palette.yellow}
            highlighted={highlight.has('port')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CONTAINER_X, 0.55, 1.5]}
            size={[0.12, 0.12, 1.2]}
            color={palette.yellow}
            highlighted={highlight.has('port')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {showContainer ? (
        <>
          {/* A copy of the layers inside the container */}
          {LAYER_COLOURS.map((color, i) => (
            <Block
              key={color}
              position={[CONTAINER_X, 0.5 + i * 0.3, 0]}
              size={[1, 0.26, 1]}
              color={color}
              reducedMotion={reducedMotion}
            />
          ))}
          {/* The container: a see-through box */}
          <Block
            position={[CONTAINER_X, 1.2, 0]}
            size={[1.8, 1.8, 1.8]}
            color={palette.pink}
            opacity={0.35}
            highlighted={highlight.has('container')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* More computers: the job Kubernetes does */}
      {showMachines
        ? [-4, 0, 4].map((x) => (
            <Machine key={x} x={x} highlighted={highlight.has('machines')} reducedMotion={reducedMotion} />
          ))
        : null}
      {/* The tools for the next Lesson */}
      {showTools ? (
        <>
          <Block
            position={[-1.2, 0.6, 1.8]}
            size={[1.2, 0.6, 0.8]}
            color={palette.teal}
            highlighted={highlight.has('kind')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1.2, 0.6, 1.8]}
            size={[1.2, 0.6, 0.8]}
            color={palette.violet}
            highlighted={highlight.has('kubectl')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
