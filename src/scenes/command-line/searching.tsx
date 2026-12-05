import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './searching.meta';

/**
 * The Command Line · Searching — the café's folders are teal platforms holding file slabs. grep opens a file
 * into a column of lines and picks out the matching ones; find lifts whole files by name, size, age, and, with
 * grep, the one orders file that holds order 1300.
 */

const MENUS_X = -4.5;
const LOGS_X = -1.5;
const ORDERS_X = 1.5;
const ARCHIVE_X = 2.7;
const SCRIPTS_X = 5.2;
const HIDDEN = -1.5;

/** z position of file `i` on a platform, front to back. */
function fileZ(i: number): number {
  return 1.3 - i * 0.45;
}

/** Logs: 0 is the big card reader log; 1–7 are the till logs. These four have ERROR lines. */
const LOG_COUNT = 8;
const LOGS_WITH_ERRORS = new Set([1, 3, 5, 7]);
const TODAYS_LOG = 7;
const ORDER_DAYS = 7;
const ORDER_1300 = 2;
const SPECIALS = 3;

/** The lines of an opened file, top to bottom. */
const LOG_LINES = ['info', 'info', 'error', 'info', 'warn', 'info', 'info', 'info'] as const;
const ORDER_LINES = [false, false, false, false, true, true, false, true] as const;

const GREP_ON_LOG = new Set(['grep-basics', 'grep-options', 'either-or']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const logOpen = GREP_ON_LOG.has(step);
  const orderOpen = step === 'patterns';
  const invert = step === 'grep-options';
  const showWarn = step === 'grep-options' || step === 'either-or';
  const folderSearch = step === 'grep-folders';
  const namesFound = step === 'find-name-type';
  const sizeAge = step === 'find-size-age';
  const orderHunt = step === 'find-and-grep';

  const platform = (key: string, x: number, depth: number) => (
    <Block
      key={key}
      position={[x, 0.1, fileZ(0) - depth / 2 + 0.3]}
      size={[1.1, 0.2, depth]}
      color={palette.teal}
      opacity={0.55}
      reducedMotion={reducedMotion}
    />
  );

  const file = (key: string, at: Vec3, color: string, lit: boolean, size: Vec3 = [0.7, 0.24, 0.32]) => (
    <Block key={key} position={at} size={size} color={color} highlighted={lit} reducedMotion={reducedMotion} />
  );

  /** A column of line slabs floating above a file, for grep. */
  const lines = (x: number, open: boolean, kinds: readonly ('info' | 'warn' | 'error' | 'match' | 'no')[]) =>
    kinds.map((kind, i) => {
      const shown = open && !(invert && kind === 'info');
      const color =
        kind === 'error' || kind === 'match'
          ? palette.pink
          : kind === 'warn' && showWarn
            ? palette.yellow
            : palette.slate;
      const lit =
        (kind === 'error' && highlight.has('error-line')) ||
        (kind === 'warn' && showWarn && highlight.has('warn-line')) ||
        (kind === 'match' && highlight.has('pattern-lines'));
      return (
        <Block
          key={`line-${x}-${i}`}
          position={[x, shown ? 2.9 - i * 0.24 : HIDDEN, 0.4]}
          size={[1.6, 0.14, 0.3]}
          color={color}
          highlighted={lit}
          reducedMotion={reducedMotion}
        />
      );
    });

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Folders */}
      {platform('menus', MENUS_X, 2.6)}
      {platform('logs', LOGS_X, 3.8)}
      {platform('orders', ORDERS_X, 3.4)}
      {platform('archive', ARCHIVE_X, 3.4)}
      {platform('scripts', SCRIPTS_X, 1.8)}

      {/* menus: five small files; the specials menu is the one touched in the Lab */}
      {Array.from({ length: 5 }, (_, i) =>
        file(
          `menu-${i}`,
          [MENUS_X, sizeAge && i === SPECIALS ? 0.7 : 0.32, fileZ(i)],
          sizeAge && i === SPECIALS ? palette.yellow : palette.violet,
          sizeAge && i === SPECIALS && highlight.has('touched-file'),
        ),
      )}

      {/* logs: the big card reader log, then the seven till logs */}
      {Array.from({ length: LOG_COUNT }, (_, i) => {
        const big = i === 0;
        const opened = logOpen && i === TODAYS_LOG;
        const matching = folderSearch && LOGS_WITH_ERRORS.has(i);
        const lifted = namesFound || (sizeAge && big) || opened;
        const color = matching ? palette.pink : sizeAge && big ? palette.orange : palette.violet;
        const height = big ? 0.9 : 0.24;
        return file(
          `log-${i}`,
          [LOGS_X, (lifted ? 0.7 : 0.2) + height / 2, fileZ(i)],
          color,
          (matching && highlight.has('matching-files')) ||
            (namesFound && highlight.has('log-files')) ||
            (sizeAge && big && highlight.has('big-file')),
          big ? [0.8, height, 0.4] : undefined,
        );
      })}

      {/* orders: this week, and last week in the archive */}
      {Array.from({ length: ORDER_DAYS }, (_, i) => {
        const is1300 = orderHunt && i === ORDER_1300;
        return file(
          `order-${i}`,
          [ORDERS_X, is1300 ? 1.1 : orderHunt || (orderOpen && i === 0) ? 0.6 : 0.32, fileZ(i)],
          palette.orange,
          (orderHunt && highlight.has('order-files')) || (is1300 && highlight.has('order-1300')),
        );
      })}
      {Array.from({ length: ORDER_DAYS }, (_, i) =>
        file(
          `archive-${i}`,
          [ARCHIVE_X, orderHunt ? 0.6 : 0.32, fileZ(i)],
          palette.orange,
          orderHunt && highlight.has('order-files'),
        ),
      )}
      {/* The pink mark: grep found order 1300 in this file */}
      <Block
        position={[ORDERS_X, orderHunt ? 1.45 : HIDDEN, fileZ(ORDER_1300)]}
        size={[0.3, 0.3, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('order-1300')}
        reducedMotion={reducedMotion}
      />

      {/* scripts: three small files */}
      {Array.from({ length: 3 }, (_, i) => file(`script-${i}`, [SCRIPTS_X, 0.32, fileZ(i)], palette.violet, false))}

      {/* grep: an opened till log, and an opened orders file */}
      {lines(LOGS_X, logOpen, LOG_LINES)}
      {lines(
        ORDERS_X,
        orderOpen,
        ORDER_LINES.map((m) => (m ? 'match' : 'no')),
      )}
    </>
  );
}

export default defineScene({ ...meta, Model });
