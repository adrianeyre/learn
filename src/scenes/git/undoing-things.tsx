import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './undoing-things.meta';

/**
 * Git · Undoing Things — the repository's row of commits at the back, with
 * the staging area and working tree as two trays in front. Restore clears a
 * tray, reset moves the main marker back and drops the undone change onto a
 * tray (or nowhere), and revert adds a new commit at the end of the row.
 */

const PLATFORM = '#efeaf9';
const ROW_Z = -1.2;
const CUBE = 0.6;
const COMMIT_X = [-2.8, -1.7, -0.6, 0.5] as const;
const STAGING: Vec3 = [-1.8, 0, 2];
const WORKING_TREE: Vec3 = [1.8, 0, 2];

type Tray = 'staging' | 'working-tree' | null;

interface UndoState {
  /** The fourth commit at the end of the row, if any. */
  extra: 'iced' | 'revert' | null;
  /** Column of the main marker. */
  main: number;
  /** Which tray the iced coffee change sits on. */
  change: Tray;
  /** Show the unwanted change fading from the working tree. */
  mistake: boolean;
}

function stateFor(stepId: string | null): UndoState {
  switch (stepId) {
    case 'restore-a-file':
      return { extra: null, main: 2, change: null, mistake: true };
    case 'unstage':
      return { extra: null, main: 2, change: 'working-tree', mistake: false };
    case 'reset-soft':
      return { extra: 'iced', main: 2, change: 'staging', mistake: false };
    case 'reset-mixed':
      return { extra: 'iced', main: 2, change: 'working-tree', mistake: false };
    case 'reset-hard':
      return { extra: 'iced', main: 2, change: null, mistake: false };
    case 'revert':
      return { extra: 'revert', main: 3, change: null, mistake: false };
    default:
      return { extra: null, main: 2, change: null, mistake: false };
  }
}

const onTray = (tray: Vec3, dx = 0): Vec3 => [tray[0] + dx, 0.2 + 0.25, tray[2]];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const state = stateFor(stepId);
  const reverting = stepId === 'revert';
  const columns = [0, 1, 2] as const;

  return (
    <>
      <Lights />
      <Floor />
      {/* The repository: a platform holding the row of commits */}
      <Block
        position={[-1.15, 0.1, ROW_Z]}
        size={[5.4, 0.2, 1.4]}
        color={PLATFORM}
        highlighted={highlight.has('repository')}
        reducedMotion={reducedMotion}
      />
      {columns.map((i) => (
        <Block
          key={`commit-${i}`}
          position={[COMMIT_X[i], 0.2 + CUBE / 2, ROW_Z]}
          size={[CUBE, CUBE, CUBE]}
          color={reverting && i === 1 ? palette.teal : palette.slate}
          highlighted={reverting && i === 1 && highlight.has('reverted')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The commit at the end: an undone iced coffee commit (see-through) or a new revert commit */}
      {state.extra ? (
        <Block
          key={state.extra}
          position={[COMMIT_X[3], 0.2 + CUBE / 2, ROW_Z]}
          size={[CUBE, CUBE, CUBE]}
          color={state.extra === 'iced' ? palette.orange : palette.violet}
          opacity={state.extra === 'iced' ? 0.3 : 1}
          highlighted={state.extra === 'revert' && highlight.has('revert-commit')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The main marker above the commit main points at */}
      <Block
        position={[COMMIT_X[state.main] ?? COMMIT_X[2], 1.15, ROW_Z]}
        size={[0.35, 0.5, 0.35]}
        color={palette.slate}
        highlighted={highlight.has('main-pointer')}
        reducedMotion={reducedMotion}
      />
      {/* The staging area and working tree trays */}
      <Block
        position={[STAGING[0], 0.1, STAGING[2]]}
        size={[2.6, 0.2, 1.4]}
        color={PLATFORM}
        highlighted={highlight.has('staging')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[WORKING_TREE[0], 0.1, WORKING_TREE[2]]}
        size={[2.6, 0.2, 1.4]}
        color={PLATFORM}
        highlighted={highlight.has('working-tree')}
        reducedMotion={reducedMotion}
      />
      {/* The iced coffee change, moving between trays */}
      {state.change ? (
        <Block
          position={onTray(state.change === 'staging' ? STAGING : WORKING_TREE)}
          size={[0.5, 0.5, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('change')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The unwanted change to the menu, fading as restore throws it away */}
      {state.mistake ? (
        <Block
          position={onTray(WORKING_TREE, 0.6)}
          size={[0.5, 0.5, 0.5]}
          color={palette.pink}
          opacity={0.35}
          highlighted={highlight.has('mistake')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
