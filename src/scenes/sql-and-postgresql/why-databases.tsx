import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './why-databases.meta';

/**
 * SQL & PostgreSQL · Why Databases? — a pile of daily CSV files on the left (orange sheets, with pink marks for the
 * copied email and two "hands" reaching for one sheet), and on the right the café's PostgreSQL server (violet),
 * six tables in front of it, a line from an order to its customer, a yellow query, three clients (till, app and a
 * laptop running psql), and the Docker container (see-through teal) with its volume.
 */

const HIDDEN = -1.5;
const FILES_X = -3.5;
const SERVER_X = 3;

const STEPS = [
  'orders-in-files',
  'where-files-hurt',
  'what-a-database-is',
  'relational-databases',
  'sql',
  'postgresql-and-psql',
  'start-and-connect',
  'first-questions',
] as const;

/** The six tables, laid out in two rows of three in front of the server. */
const TABLES: { id: string; x: number; z: number }[] = [
  { id: 'customers', x: SERVER_X - 1.2, z: 1.4 },
  { id: 'menu_items', x: SERVER_X, z: 1.4 },
  { id: 'orders', x: SERVER_X + 1.2, z: 1.4 },
  { id: 'order_lines', x: SERVER_X - 1.2, z: 2.5 },
  { id: 'stock', x: SERVER_X, z: 2.5 },
  { id: 'suppliers', x: SERVER_X + 1.2, z: 2.5 },
];

/** The clients that connect to the server: the till, the café app and a laptop running psql. */
const CLIENTS: { id: string; position: [number, number, number]; size: [number, number, number]; color: string }[] = [
  { id: 'till', position: [SERVER_X - 2.6, 0.35, -1.2], size: [0.7, 0.7, 0.6], color: palette.slate },
  { id: 'app', position: [SERVER_X + 2.6, 0.45, -1.2], size: [0.35, 0.9, 0.12], color: palette.slate },
  { id: 'psql', position: [SERVER_X + 2.4, 0.4, 1.2], size: [0.9, 0.6, 0.12], color: '#2a2140' },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId ? STEPS.indexOf(stepId as (typeof STEPS)[number]) : -1;
  const showCopies = at === 1;
  const showServer = at >= 2;
  const showTables = at >= 3;
  const showQuery = at === 4 || at === 7;
  const showClients = at >= 5;
  const showContainer = at >= 6;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The pile of daily files, one sheet a day */}
      {Array.from({ length: 8 }, (_, i) => (
        <Block
          key={`file-${i}`}
          position={[FILES_X + (i % 2) * 0.15, 0.05 + i * 0.09, (i % 3) * 0.1]}
          size={[1.6, 0.06, 1.1]}
          color={i % 2 === 0 ? palette.orange : '#ffb27a'}
          highlighted={highlight.has('files')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The same email, copied onto many sheets */}
      {Array.from({ length: 4 }, (_, i) => (
        <Block
          key={`copy-${i}`}
          position={[FILES_X + 0.6, showCopies ? 0.1 + i * 0.18 : HIDDEN, 0.62]}
          size={[0.3, 0.06, 0.06]}
          color={palette.pink}
          highlighted={highlight.has('copies')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Two hands reaching for the same sheet */}
      <Block
        position={[FILES_X - 1.3, showCopies ? 0.8 : HIDDEN, 0]}
        size={[0.5, 0.2, 0.3]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FILES_X + 1.3, showCopies ? 0.8 : HIDDEN, 0]}
        size={[0.5, 0.2, 0.3]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />

      {/* The PostgreSQL server: three stacked discs, like the usual database drawing */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`server-${i}`}
          position={[SERVER_X, showServer ? 0.35 + i * 0.6 : HIDDEN, 0]}
          size={[1.4, 0.5, 1.4]}
          color={palette.violet}
          highlighted={highlight.has('server')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Six tables in front of the server */}
      {TABLES.map((table) => (
        <Block
          key={table.id}
          position={[table.x, showTables ? 0.08 : HIDDEN, table.z]}
          size={[1, 0.12, 0.8]}
          color="#ffffff"
          highlighted={highlight.has('tables')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* An order points to its customer by customer_id */}
      <Block
        position={[SERVER_X, showTables ? 0.2 : HIDDEN, 1.4]}
        size={[2.4, 0.05, 0.08]}
        color={palette.pink}
        highlighted={highlight.has('link')}
        reducedMotion={reducedMotion}
      />

      {/* A query on its way to the server */}
      <Block
        position={at === 7 ? [SERVER_X + 1.5, 0.9, 0.8] : [SERVER_X - 1.8, showQuery ? 0.9 : HIDDEN, 0]}
        size={[0.6, 0.3, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('query')}
        reducedMotion={reducedMotion}
      />

      {/* The clients */}
      {CLIENTS.map((client) => (
        <Block
          key={client.id}
          position={showClients ? client.position : [client.position[0], HIDDEN, client.position[2]]}
          size={client.size}
          color={client.color}
          highlighted={highlight.has('clients') || (client.id === 'psql' && highlight.has('psql'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The Docker container around the server and its tables, and the volume beside it */}
      <Block
        position={[SERVER_X, showContainer ? 1 : HIDDEN - 2, 1]}
        size={[3.8, 2.1, 3.4]}
        color={palette.teal}
        opacity={0.18}
        highlighted={highlight.has('container')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SERVER_X - 2.4, showContainer ? 0.25 : HIDDEN, 2.2]}
        size={[0.6, 0.5, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('container')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
