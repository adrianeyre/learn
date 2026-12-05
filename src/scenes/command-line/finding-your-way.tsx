import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './finding-your-way.meta';

/**
 * The Command Line · Finding Your Way — the folder tree standing upright, from the root down to the café's menus,
 * logs and orders. Paths light up, a "you are here" marker moves with cd, ls -l slides out a row of file sizes,
 * a ghost name waits for Tab and the history stacks up like a receipt roll.
 */

const FOLDER: Vec3 = [0.8, 0.5, 0.5];

const ROOT: Vec3 = [0, 5.3, 0];
const HOME: Vec3 = [0, 4.4, 0];
const SAM: Vec3 = [0, 3.5, 0];
const PRACTICE: Vec3 = [0, 2.6, 0];
const MENUS: Vec3 = [-2.2, 1.6, 0];
const LOGS: Vec3 = [0, 1.6, 0];
const ORDERS: Vec3 = [2.2, 1.6, 0];
const ARCHIVE: Vec3 = [2.2, 0.6, 0];

/** Grey branches joining each folder to its parent. */
const BRANCHES: readonly { position: Vec3; size: Vec3 }[] = [
  { position: [0, 4.85, 0], size: [0.06, 0.4, 0.06] },
  { position: [0, 3.95, 0], size: [0.06, 0.4, 0.06] },
  { position: [0, 3.05, 0], size: [0.06, 0.4, 0.06] },
  { position: [0, 2.15, 0], size: [4.46, 0.06, 0.06] },
  { position: [-2.2, 1.98, 0], size: [0.06, 0.3, 0.06] },
  { position: [2.2, 1.98, 0], size: [0.06, 0.3, 0.06] },
  { position: [2.2, 1.1, 0], size: [0.06, 0.5, 0.06] },
];

/** ls -l logs: one bar per file, its length showing the size. The debug log is far bigger than the rest. */
const SIZES = [2.6, 0.36, 0.34, 0.36, 0.33, 0.33, 0.32, 0.35];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const absolute = stepId === 'absolute-and-relative';
  const listing = stepId === 'pwd-and-ls';
  const details = stepId === 'long-listings';
  const moved = stepId === 'moving-with-cd';
  const ghost = stepId === 'tab-completion';
  const history = stepId === 'history';
  const showMarker = listing || moved;
  const onPath = (glow: boolean) => absolute && glow && highlight.has('absolute');

  const folder = (key: string, position: Vec3, color: string, glow: boolean) => (
    <Block key={key} position={position} size={FOLDER} color={color} highlighted={glow} reducedMotion={reducedMotion} />
  );

  return (
    <>
      <Lights />
      <Floor />
      {BRANCHES.map((b, i) => (
        <Block
          key={`branch-${i}`}
          position={b.position}
          size={b.size}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
      {folder('root', ROOT, palette.slate, highlight.has('root') || onPath(true))}
      {folder('home', HOME, palette.violet, onPath(true))}
      {folder('sam', SAM, palette.yellow, highlight.has('home') || onPath(true))}
      {folder('practice', PRACTICE, palette.violet, onPath(true))}
      {folder('menus', MENUS, palette.orange, onPath(true) || (listing && highlight.has('marker')))}
      {folder('logs', LOGS, palette.orange, listing && highlight.has('marker'))}
      {folder('orders', ORDERS, palette.orange, listing && highlight.has('marker'))}
      {folder('archive', ARCHIVE, palette.orange, moved && highlight.has('marker'))}
      {/* The relative path: a short teal arrow from the practice folder down to menus */}
      {absolute ? (
        <Block
          position={[-1.1, 2.1, 0.5]}
          size={[1.6, 0.12, 0.12]}
          color={palette.teal}
          highlighted={highlight.has('relative')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* You are here */}
      <Block
        position={showMarker ? (moved ? [3, 0.6, 0.3] : [0.85, 2.6, 0.3]) : [0.85, -0.5, 0.3]}
        size={[0.3, 0.3, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('marker')}
        reducedMotion={reducedMotion}
      />
      {/* ls -l logs: a row of bars sliding out on the floor in front of logs */}
      {SIZES.map((length, i) => (
        <Block
          key={`size-${i}`}
          position={[-0.4 + length / 2, details ? 0.06 : -0.3, 1 + i * 0.28]}
          size={[length, 0.1, 0.18]}
          color={palette.teal}
          highlighted={details && highlight.has('details')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Tab completion: the rest of a name, waiting to be filled in */}
      {ghost ? (
        <Block
          position={[-3.2, 1.6, 0]}
          size={[1, 0.5, 0.5]}
          color={palette.orange}
          opacity={0.35}
          highlighted={highlight.has('ghost')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* History: a stack of commands, like a receipt roll */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Block
          key={`history-${i}`}
          position={[4.2, history ? 0.1 + i * 0.22 : -0.4, 0]}
          size={[1.2, 0.14, 0.6]}
          color={palette.pink}
          highlighted={history && highlight.has('history')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
