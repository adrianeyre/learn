import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-databases.meta';

/**
 * Databases & Data Modelling · Why Databases? — the orders file is a white sheet of row strips on the left, with two
 * orange tills in front of it and the manager's teal laptop behind. The tills lift copies and one new order is lost;
 * a pointer walks every row to answer a question; a pink row shows bad data. Then the rows move into a purple
 * database on the right, four feature blocks circle it, and white links join the tills and laptop to it.
 */

const ORDER = [
  'orders-in-a-file',
  'set-up-the-practice-repository',
  'two-tills-one-file',
  'asking-questions',
  'keeping-the-data-right',
  'what-a-database-adds',
  'meet-sqlite',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SHEET_X = -3;
const DB_X = 3.2;
const ROWS = 8;
const BAD_ROW = 5;
const TILL_1: Vec3 = [-4.6, 0.4, 2.2];
const TILL_2: Vec3 = [-1.4, 0.4, 2.2];
const TILLS: Vec3[] = [TILL_1, TILL_2];
const LAPTOP: Vec3 = [-3, 0.25, -2.6];
const FEATURES = [palette.teal, palette.pink, palette.yellow, palette.orange];

function sheetRow(row: number): Vec3 {
  return [SHEET_X, 0.1, -1.4 + row * 0.38];
}

function databaseRow(row: number): Vec3 {
  return [DB_X, 0.35 + row * 0.2, 0];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const hasDatabase = reached(stepId, 'set-up-the-practice-repository');
  const tillsBusy = stepId === 'two-tills-one-file';
  const asking = stepId === 'asking-questions';
  const badShown = stepId === 'keeping-the-data-right' || stepId === 'what-a-database-adds';
  const moved = reached(stepId, 'what-a-database-adds');
  const linked = stepId === 'meet-sqlite';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The orders file: a white sheet, and its rows (they move into the database later) */}
      <Block
        position={[SHEET_X, moved ? HIDDEN_Y : 0.04, 0]}
        size={[2.6, 0.08, 3.4]}
        color="#ffffff"
        highlighted={highlight.has('sheet')}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: ROWS }, (_, row) => {
        const bad = row === BAD_ROW;
        const inDatabase = moved && !bad;
        const position: Vec3 = inDatabase ? databaseRow(row) : moved && bad ? [0.6, 0.1, 0] : sheetRow(row);
        return (
          <Block
            key={`row-${row}`}
            position={position}
            size={inDatabase ? [1.5, 0.12, 1.5] : [2.2, 0.06, 0.24]}
            color={bad && badShown ? palette.pink : palette.slate}
            opacity={inDatabase ? 0.9 : 1}
            highlighted={(bad && highlight.has('bad-row')) || (!bad && highlight.has('sheet'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The two tills, each lifting its own copy of the sheet while the rush is on */}
      {TILLS.map((till, i) => (
        <group key={`till-${i}`}>
          <Block
            position={till}
            size={[0.9, 0.8, 0.7]}
            color={palette.orange}
            highlighted={highlight.has('tills')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={tillsBusy ? [till[0], 1.2, till[2]] : [till[0], HIDDEN_Y, till[2]]}
            size={[0.9, 0.05, 1.1]}
            color="#ffffff"
            reducedMotion={reducedMotion}
          />
        </group>
      ))}
      {/* Till 1's new order falls away (lost); in the database both new orders are kept */}
      <Block
        position={tillsBusy ? [TILL_1[0] + 0.9, 0.1, TILL_1[2] + 0.6] : [TILL_1[0], HIDDEN_Y, TILL_1[2]]}
        size={[0.35, 0.35, 0.35]}
        color={palette.yellow}
        opacity={0.6}
        highlighted={highlight.has('lost-order')}
        reducedMotion={reducedMotion}
      />
      {[0, 1].map((i) => (
        <Block
          key={`kept-${i}`}
          position={linked ? [DB_X - 0.4 + i * 0.8, 2.2, 0] : [DB_X, HIDDEN_Y, 0]}
          size={[0.35, 0.35, 0.35]}
          color={palette.yellow}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The manager's laptop, and the pointer that walks every row to count Lattes */}
      <Block
        position={LAPTOP}
        size={[1.2, 0.15, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={asking ? [SHEET_X + 1.4, 0.4, sheetRow(ROWS - 1)[2]] : [SHEET_X + 1.4, HIDDEN_Y, -1.4]}
        size={[0.25, 0.25, 0.25]}
        color={palette.yellow}
        highlighted={highlight.has('pointer')}
        reducedMotion={reducedMotion}
      />

      {/* The database: a purple base and lid around the rows */}
      <Block
        position={[DB_X, hasDatabase ? 0.15 : HIDDEN_Y, 0]}
        size={[1.9, 0.3, 1.9]}
        color={palette.violet}
        highlighted={highlight.has('database')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[DB_X, hasDatabase ? 1.95 : HIDDEN_Y, 0]}
        size={[1.9, 0.2, 1.9]}
        color={palette.violet}
        highlighted={highlight.has('database')}
        reducedMotion={reducedMotion}
      />
      {!moved &&
        Array.from({ length: 4 }, (_, i) => (
          <Block
            key={`db-row-${i}`}
            position={hasDatabase ? databaseRow(i * 2) : [DB_X, HIDDEN_Y, 0]}
            size={[1.5, 0.12, 1.5]}
            color={palette.slate}
            opacity={0.9}
            reducedMotion={reducedMotion}
          />
        ))}

      {/* What a DBMS adds: queries, constraints, transactions and sharing */}
      {FEATURES.map((color, i) => {
        const angle = (i / FEATURES.length) * Math.PI * 2;
        return (
          <Block
            key={`feature-${i}`}
            position={
              moved
                ? [DB_X + Math.cos(angle) * 1.7, 0.4, Math.sin(angle) * 1.7]
                : [DB_X + Math.cos(angle) * 1.7, HIDDEN_Y, Math.sin(angle) * 1.7]
            }
            size={[0.4, 0.4, 0.4]}
            color={color}
            highlighted={highlight.has('features')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Links from each till and the laptop to the one database: along to the database's side, then across to it */}
      {[TILL_1, TILL_2, LAPTOP].map((from, i) => {
        const end = DB_X - 0.95;
        const along = end - from[0];
        return (
          <group key={`link-${i}`}>
            <Block
              position={linked ? [from[0] + along / 2, 0.03, from[2]] : [from[0], HIDDEN_Y, from[2]]}
              size={[Math.abs(along), 0.04, 0.12]}
              color="#ffffff"
              highlighted={highlight.has('links')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={linked ? [end, 0.03, from[2] / 2] : [end, HIDDEN_Y, from[2] / 2]}
              size={[0.12, 0.04, Math.abs(from[2])]}
              color="#ffffff"
              highlighted={highlight.has('links')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
