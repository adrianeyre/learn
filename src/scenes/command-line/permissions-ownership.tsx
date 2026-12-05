import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './permissions-ownership.meta';

/**
 * The Command Line · Permissions & Ownership — a file stands behind a row of
 * nine permission switches (read, write, execute for the user, the group and
 * others). Each Step sets the switches to one of the café's files, a folder
 * appears for x on folders, chmod's digits stack up as 4 + 2 + 1, the file
 * moves from Sam to Priya with chown, and root hovers over everything for sudo.
 */

/** Permission strings shown by each Step (nine characters, no type). */
const MODES: Record<string, string> = {
  'read-ls-l': 'rw-r--r--',
  'user-group-others': 'rw-rw-rw-',
  'x-on-folders': 'rwxr-xr-x',
  'chmod-symbolic': 'rwxr--r--',
  'chmod-octal': 'rw-------',
  'owners-and-chown': 'rw-r--r--',
  'when-to-sudo': 'rw-r--r--',
};
const GROUP_COLOURS = [palette.violet, palette.teal, palette.orange] as const;

const slotX = (i: number) => -2.7 + i * 0.6 + Math.floor(i / 3) * 0.3;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? 'read-ls-l';
  const mode = MODES[step] ?? 'rw-r--r--';
  const folder = step === 'x-on-folders';
  const chowned = step === 'owners-and-chown' || step === 'when-to-sudo';
  const filePos: Vec3 = chowned ? [2.2, 0.6, -1.2] : [0, 0.6, -1.4];

  return (
    <>
      <Lights />
      <Floor />
      {/* The file (or, for x on folders, a see-through folder holding files) */}
      {folder ? (
        <>
          <Block
            position={[0, 0.7, -1.4]}
            size={[2.2, 1.4, 1.2]}
            color={palette.teal}
            opacity={0.3}
            highlighted={highlight.has('folder')}
            reducedMotion={reducedMotion}
          />
          {[-0.6, 0, 0.6].map((x) => (
            <Block
              key={`inner-${x}`}
              position={[x, 0.4, -1.4]}
              size={[0.4, 0.6, 0.1]}
              color={palette.violet}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : (
        <Block
          position={filePos}
          size={[0.9, 1.2, 0.15]}
          color={palette.violet}
          highlighted={highlight.has('file')}
          reducedMotion={reducedMotion}
        />
      )}
      {/* The type character, in front of the nine switches */}
      <Block
        position={[-3.5, 0.15, 1]}
        size={[0.45, 0.3, 0.45]}
        color={folder ? palette.teal : palette.slate}
        highlighted={highlight.has('string')}
        reducedMotion={reducedMotion}
      />
      {/* Nine permission switches: tall and coloured when set, flat and grey when not */}
      {Array.from(mode).map((ch, i) => {
        const on = ch !== '-';
        const h = on ? 0.55 : 0.12;
        const group = Math.floor(i / 3);
        const lit =
          highlight.has('string') ||
          highlight.has('groups') ||
          (highlight.has('user-x') && i === 2) ||
          (highlight.has('folder') && i % 3 === 2 && on);
        return (
          <Block
            key={`slot-${i}`}
            position={[slotX(i), h / 2, 1]}
            size={[0.45, h, 0.45]}
            color={on ? GROUP_COLOURS[group]! : palette.slate}
            highlighted={lit}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {/* chmod with numbers: each group's digit as a tower of 4 + 2 + 1 */}
      {step === 'chmod-octal'
        ? [0, 1, 2].map((g) => {
            const digit = Array.from(mode.slice(g * 3, g * 3 + 3)).reduce(
              (sum, ch, k) => sum + (ch === '-' ? 0 : [4, 2, 1][k]!),
              0,
            );
            const h = Math.max(0.05, digit * 0.2);
            return (
              <Block
                key={`digit-${g}`}
                position={[slotX(g * 3 + 1), h / 2, 2.2]}
                size={[1.4, h, 0.5]}
                color={palette.yellow}
                highlighted={highlight.has('digits')}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}
      {/* Sam and Priya: the file moves to Priya with chown */}
      <Block
        position={[-2.2, 0.6, -1.2]}
        size={[0.6, 1.2, 0.6]}
        color={palette.violet}
        highlighted={false}
        reducedMotion={reducedMotion}
      />
      {chowned ? (
        <Block
          position={[3.2, 0.55, -1.2]}
          size={[0.6, 1.1, 0.6]}
          color={palette.pink}
          highlighted={highlight.has('owner')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* root, above everything, for sudo */}
      {step === 'when-to-sudo' ? (
        <Block
          position={[0, 3, -1.4]}
          size={[6, 0.4, 2]}
          color={palette.yellow}
          opacity={0.5}
          highlighted={highlight.has('root')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
