import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './processes-jobs.meta';

/**
 * The Command Line · Processes & Jobs — the till's script (a flat file) comes
 * to life as an orange process with a PID tag. It hides among other processes
 * (ps aux), the busiest stand tallest (top), a polite yellow signal reaches it
 * (SIGTERM), a pink one removes it outright (SIGKILL), it's paused grey on the
 * foreground pad (Ctrl+Z), and finally runs on the background shelf (bg).
 */

/** Other processes on the computer, as [x, z, height]. */
const OTHERS: readonly [number, number, number][] = [
  [-2.4, -0.6, 0.6],
  [-1.2, -0.6, 0.9],
  [1.2, -0.6, 0.5],
  [2.4, -0.6, 0.8],
  [-2.4, 0.8, 0.7],
  [-1.2, 0.8, 0.4],
  [1.2, 0.8, 1],
  [2.4, 0.8, 0.6],
];
/** top: the processes sorted by how busy they are, busiest on the left. */
const TOP_HEIGHTS = [1.8, 1.3, 1, 0.8, 0.6, 0.45, 0.35, 0.25];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? 'what-is-a-process';
  const crowd = step === 'ps-aux-and-pgrep';
  const top = step === 'watch-with-top';
  const killed = step === 'sigkill';
  const paused = step === 'ctrl-c-and-ctrl-z';
  const background = step === 'jobs-fg-bg';
  const pads = paused || background;

  let tillPos: Vec3 = [0, 0.5, 0.1];
  if (top) tillPos = [-3.15, 0.9, 0.4];
  if (paused) tillPos = [0, 0.6, 1.6];
  if (background) tillPos = [0, 0.75, -1.8];
  const tillHeight = top ? 1.8 : 1;

  return (
    <>
      <Lights />
      <Floor />
      {/* The program: the till's script, a flat file on the floor */}
      {step === 'what-is-a-process' ? (
        <Block
          position={[-2.2, 0.05, 0.1]}
          size={[1, 0.1, 1.3]}
          color={palette.violet}
          highlighted={highlight.has('program')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* Other processes, for ps aux */}
      {crowd
        ? OTHERS.map(([x, z, h], i) => (
            <Block
              key={`other-${i}`}
              position={[x, h / 2, z]}
              size={[0.6, h, 0.6]}
              color={palette.violet}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {/* top: everything sorted by how busy it is */}
      {top
        ? TOP_HEIGHTS.slice(1).map((h, i) => (
            <Block
              key={`busy-${i}`}
              position={[-2.25 + i * 0.9, h / 2, 0.4]}
              size={[0.6, h, 0.6]}
              color={palette.violet}
              highlighted={highlight.has('busiest')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {/* Foreground pad (front) and background shelf (back), for job control */}
      {pads ? (
        <>
          <Block
            position={[0, 0.05, 1.6]}
            size={[2.4, 0.1, 1.4]}
            color={palette.teal}
            highlighted={highlight.has('foreground')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 0.12, -1.8]}
            size={[4, 0.24, 1.4]}
            color={palette.slate}
            opacity={0.6}
            highlighted={highlight.has('background')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* The till's process, with its PID tag on top (gone once SIGKILL removes it) */}
      {killed ? null : (
        <>
          <Block
            position={tillPos}
            size={[0.7, tillHeight, 0.7]}
            color={paused ? palette.slate : palette.orange}
            highlighted={highlight.has('till')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[tillPos[0], tillPos[1] + tillHeight / 2 + 0.12, tillPos[2]]}
            size={[0.5, 0.2, 0.3]}
            color={palette.yellow}
            highlighted={highlight.has('pid')}
            reducedMotion={reducedMotion}
          />
        </>
      )}
      {/* Signals on their way: polite SIGTERM (yellow) or SIGKILL (pink) */}
      {step === 'signals-and-kill' ? (
        <Block
          position={[1.6, 0.5, 0.1]}
          size={[0.6, 0.4, 0.1]}
          color={palette.yellow}
          highlighted={highlight.has('signal')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {killed ? (
        <Block
          position={[0, 0.3, 0.1]}
          size={[0.9, 0.6, 0.9]}
          color={palette.pink}
          highlighted={highlight.has('signal')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
