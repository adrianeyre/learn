import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './multi-stage-builds-and-image-size.meta';

/**
 * Docker · Multi-stage Builds & Image Size — image stacks whose heights show
 * their size. Three base images are compared, a big single-stage image is
 * built on the full Python image, then it becomes the build stage of a
 * multi-stage build whose libraries are copied into a small final image. Size
 * bars in front compare the two, and at the end only the small image is kept.
 */

const STEPS = [
  'measure-images',
  'compare-base-images',
  'a-big-image',
  'two-stages',
  'build-and-compare',
  'what-the-sample-app-does',
] as const;

const LEFT_X = -2.2;
const RIGHT_X = 2.2;
const BAR_Z = 1.6;
const WIDTH = 2;
const DEPTH = 1.6;

/** Layer heights at 2 units per GB (1.65 GB, 210 MB, 85 MB), except the thin libraries and code layers. */
const OS = 0.9;
const TOOLS = 2.4;
const SLIM = 0.42;
const ALPINE = 0.17;
const LIBS = 0.25;
const CODE = 0.15;

/** Size bars: 2 units per GB, so 1.66 GB and 237 MB are drawn to scale. */
const BIG_BAR = 3.32;
const SMALL_BAR = 0.47;

type Layer = readonly [id: string, height: number, color: string];

const FULL: readonly Layer[] = [
  ['os', OS, palette.slate],
  ['tools', TOOLS, palette.pink],
];
const SLIM_BASE: readonly Layer[] = [['slim', SLIM, palette.teal]];
const ALPINE_BASE: readonly Layer[] = [['alpine', ALPINE, palette.yellow]];

interface StackProps {
  /** Highlighting this name lights up the whole stack. */
  name: string;
  x: number;
  base: readonly Layer[];
  libs?: boolean;
  code?: boolean;
  highlight: ReadonlySet<string>;
  reducedMotion: boolean;
  opacity?: number;
}

/** One image: its base layers, then the libraries and the app code on top. */
function Stack({ name, x, base, libs = false, code = false, highlight, reducedMotion, opacity = 1 }: StackProps) {
  const layers: Layer[] = [...base];
  if (libs) layers.push(['libs', LIBS, palette.orange]);
  if (code) layers.push(['code', CODE, palette.violet]);
  let top = 0;
  return (
    <>
      {layers.map(([id, height, color]) => {
        const centre = top + height / 2;
        top += height;
        return (
          <Block
            key={id}
            position={[x, centre, 0]}
            size={[WIDTH, height, DEPTH]}
            color={color}
            opacity={opacity}
            highlighted={highlight.has(name) || highlight.has(id)}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

/** A bar in front of an image, as tall as the image is big. */
function SizeBar({
  id,
  x,
  height,
  highlight,
  reducedMotion,
}: {
  id: string;
  x: number;
  height: number;
  highlight: ReadonlySet<string>;
  reducedMotion: boolean;
}) {
  return (
    <Block
      position={[x, height / 2, BAR_Z]}
      size={[0.5, height, 0.5]}
      color={palette.yellow}
      highlighted={highlight.has(id)}
      reducedMotion={reducedMotion}
    />
  );
}

/** COPY --from: an L-shaped line carrying the libraries from the build stage down into the final stage. */
function CopyFrom({ highlighted, reducedMotion }: { highlighted: boolean; reducedMotion: boolean }) {
  const fromY = OS + TOOLS + LIBS / 2;
  const toY = SLIM + LIBS / 2;
  const leftEdge = LEFT_X + WIDTH / 2;
  const rightEdge = RIGHT_X - WIDTH / 2;
  const turnX = rightEdge - 0.3;
  const thick = 0.14;
  return (
    <>
      <Block
        position={[(leftEdge + turnX) / 2, fromY, 0]}
        size={[turnX - leftEdge, thick, thick]}
        color={palette.orange}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[turnX, (fromY + toY) / 2, 0]}
        size={[thick, fromY - toY + thick, thick]}
        color={palette.orange}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[(turnX + rightEdge) / 2, toY, 0]}
        size={[rightEdge - turnX, thick, thick]}
        color={palette.orange}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const props = { highlight, reducedMotion };

  if (index <= 0) {
    // The café image you built before: a slim base, the libraries and the code.
    return (
      <>
        <Lights />
        <Floor />
        <Stack name="final" x={RIGHT_X} base={SLIM_BASE} libs code {...props} />
        {index === 0 ? <SizeBar id="small-bar" x={RIGHT_X} height={SMALL_BAR} {...props} /> : null}
      </>
    );
  }

  if (index === 1) {
    // Three base images side by side: full, slim and alpine.
    return (
      <>
        <Lights />
        <Floor />
        <Stack name="full-base" x={-3} base={FULL} {...props} />
        <Stack name="slim-base" x={0} base={SLIM_BASE} {...props} />
        <Stack name="alpine-base" x={3} base={ALPINE_BASE} {...props} />
      </>
    );
  }

  const multiStage = index >= 3;
  const bars = index >= 4;
  const tidy = stepId === 'what-the-sample-app-does';

  return (
    <>
      <Lights />
      <Floor />
      {/* Left: the big image, which then becomes the build stage */}
      {tidy ? null : <Stack name="big" x={LEFT_X} base={FULL} libs code={!multiStage} {...props} />}
      {!multiStage || (bars && !tidy) ? <SizeBar id="big-bar" x={LEFT_X} height={BIG_BAR} {...props} /> : null}
      {/* Right: the small final stage, filled by COPY --from */}
      {multiStage ? <Stack name="final" x={RIGHT_X} base={SLIM_BASE} libs code {...props} /> : null}
      {multiStage && !tidy ? <CopyFrom highlighted={highlight.has('copy-from')} reducedMotion={reducedMotion} /> : null}
      {bars ? <SizeBar id="small-bar" x={RIGHT_X} height={SMALL_BAR} {...props} /> : null}
      {/* At the end, the build stage is only a faded outline: it was never part of the final image */}
      {tidy ? <Stack name="ghost" x={LEFT_X} base={FULL} libs {...props} opacity={0.2} /> : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
