import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './files-folders.meta';

/**
 * The Command Line · Files & Folders — the menus folder and the order archive as see-through boxes of file blocks.
 * New folders and an empty file appear, the menus are copied to a backup, the specials move into "old", a name
 * with spaces splits into three words, and three 2025 order files are matched by a wildcard and deleted for good.
 */

const ORDER = [
  'make-folders-and-files',
  'copy-with-cp',
  'move-and-rename',
  'names-with-spaces',
  'delete-with-rm',
  'wildcards',
  'no-undo',
] as const;

const FILE: Vec3 = [0.34, 0.5, 0.34];
const MENUS_X = -2.6;
const OLD_X = -0.2;
const ARCHIVE_X = 2.9;
const BACKUP_Z = -1.9;

/** The ordinary menus (drinks, breakfast, lunch), left to right inside the menus box. */
const MENU_XS = [-3.6, -3.1, -2.6];
const SPECIALS_X = -2.1;
const NOTES_X = -1.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId ? ORDER.indexOf(stepId as (typeof ORDER)[number]) : -1;
  const made = at >= 0;
  const backedUp = at >= 1;
  const moved = at >= 2;
  const split = stepId === 'names-with-spaces';
  const matched = stepId === 'wildcards';
  const gone = at >= 6;

  return (
    <>
      <Lights />
      <Floor />
      {/* menus: a see-through box of files */}
      <Block
        position={[MENUS_X, 0.6, 0]}
        size={[2.8, 1.2, 1.2]}
        color={palette.orange}
        opacity={0.25}
        reducedMotion={reducedMotion}
      />
      {MENU_XS.map((x, i) => (
        <Block
          key={`menu-${i}`}
          position={[x, 0.35, 0]}
          size={FILE}
          color={palette.violet}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* specials: moves into old */}
      <Block
        position={moved ? [OLD_X, 0.35, 0] : [SPECIALS_X, 0.35, 0]}
        size={FILE}
        color={palette.pink}
        highlighted={highlight.has('specials')}
        reducedMotion={reducedMotion}
      />
      {/* notes from priya.txt: three words that split apart without quotes */}
      {[-1, 0, 1].map((n) => (
        <Block
          key={`notes-${n}`}
          position={[NOTES_X + n * (split ? 0.36 : 0.115), split ? 0.6 : 0.35, split ? 0.5 : 0]}
          size={[0.11, 0.5, 0.34]}
          color={palette.yellow}
          highlighted={highlight.has('notes')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* old: a new, empty folder (mkdir), and a spring folder holding an empty cakes.txt (mkdir -p, touch) */}
      {made ? (
        <>
          <Block
            position={[OLD_X, 0.6, 0]}
            size={[1.2, 1.2, 1.2]}
            color={palette.slate}
            opacity={0.25}
            highlighted={highlight.has('new')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[OLD_X, 0.45, -1.7]}
            size={[0.9, 0.9, 0.9]}
            color={palette.teal}
            opacity={0.25}
            highlighted={highlight.has('new')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[OLD_X, 0.1, -1.7]}
            size={[0.34, 0.08, 0.34]}
            color={palette.teal}
            highlighted={highlight.has('new')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* menus-backup: a full copy of menus (cp -r) */}
      {backedUp ? (
        <>
          <Block
            position={[MENUS_X, 0.6, BACKUP_Z]}
            size={[2.8, 1.2, 1.2]}
            color={palette.orange}
            opacity={0.25}
            highlighted={highlight.has('backup')}
            reducedMotion={reducedMotion}
          />
          {[...MENU_XS, SPECIALS_X, NOTES_X].map((x, i) => (
            <Block
              key={`backup-${i}`}
              position={[x, 0.35, BACKUP_Z]}
              size={FILE}
              color={palette.violet}
              highlighted={highlight.has('backup')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
      {/* orders/archive: seven order files; the first three are from 2025 */}
      <Block
        position={[ARCHIVE_X, 0.6, 0]}
        size={[3.6, 1.2, 1.2]}
        color={palette.slate}
        opacity={0.25}
        highlighted={highlight.has('archive')}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: 7 }, (_, i) => {
        const from2025 = i < 3;
        const y = from2025 && gone ? -0.6 : from2025 && matched ? 1.6 : 0.35;
        return (
          <Block
            key={`order-${i}`}
            position={[ARCHIVE_X - 1.35 + i * 0.45, y, 0]}
            size={FILE}
            color={from2025 ? palette.yellow : palette.teal}
            highlighted={from2025 && highlight.has('matched')}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
