import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './users-roles-permissions.meta';

/**
 * SQL & PostgreSQL · Users, Roles & Permissions — roles are pillars on the left (gold postgres, teal reporting,
 * orange cafe_app, pink baristas with a small member beside it). The café's six tables are slate blocks in a row on
 * the right. A privilege is a small token in the role's colour sitting on a table: reporting's on every table (a
 * thin one on customers after REVOKE), cafe_app's on all but suppliers, baristas' on stock. pg_hba.conf is a gate
 * of two posts and a bar that rises between the roles and the tables.
 */

const HIDDEN = -2;

const STEPS = [
  'roles',
  'create-role',
  'grant',
  'read-privileges',
  'least-privilege',
  'revoke',
  'group-roles',
  'pg-hba-conf',
] as const;

const TABLES = ['menu_items', 'stock', 'customers', 'orders', 'order_lines', 'suppliers'] as const;

function tableX(i: number): number {
  return 0.6 + i * 1.05;
}

/** cafe_app's privileges: how tall its token is (3 privileges is taller than 1), or 0 for none. */
const APP_TOKENS: Record<(typeof TABLES)[number], number> = {
  menu_items: 1,
  stock: 1,
  customers: 1,
  orders: 3,
  order_lines: 3,
  suppliers: 0,
};

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId ? STEPS.indexOf(stepId as (typeof STEPS)[number]) : -1;
  const showReporting = at >= 1;
  const showReportingTokens = at >= 2;
  const showApp = at >= 4;
  const revoked = at >= 5;
  const showBaristas = at >= 6;
  const showGate = at >= 7;
  const TOKEN_Y = 0.85;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Roles: pillars on the left */}
      <Block
        position={[-4.4, 1.1, 0]}
        size={[0.6, 2.2, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('postgres')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.5, showReporting ? 0.8 : HIDDEN, 0]}
        size={[0.5, 1.6, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('reporting')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2.6, showApp ? 0.8 : HIDDEN, 0]}
        size={[0.5, 1.6, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('cafe-app')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.5, showBaristas ? 0.7 : HIDDEN, 1.4]}
        size={[0.5, 1.4, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('baristas')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2.8, showBaristas ? 0.4 : HIDDEN, 1.4]}
        size={[0.3, 0.8, 0.3]}
        color={palette.pink}
        opacity={0.7}
        reducedMotion={reducedMotion}
      />

      {/* pg_hba.conf: a gate between the roles and the tables */}
      <Block
        position={[-1.3, showGate ? 0.8 : HIDDEN, -1]}
        size={[0.2, 1.6, 0.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.3, showGate ? 0.8 : HIDDEN, 1.6]}
        size={[0.2, 1.6, 0.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.3, showGate ? 1.5 : HIDDEN, 0.3]}
        size={[0.15, 0.2, 2.8]}
        color={palette.violet}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* The café's six tables, and the privilege tokens on them */}
      {TABLES.map((table, i) => {
        const x = tableX(i);
        const isCustomers = table === 'customers';
        const appHeight = APP_TOKENS[table] * 0.12;
        return (
          <group key={table}>
            <Block
              position={[x, 0.35, 0]}
              size={[0.85, 0.7, 0.85]}
              color={palette.slate}
              reducedMotion={reducedMotion}
            />
            {/* reporting's token: SELECT (a thin one on customers once only four columns are left) */}
            <Block
              position={[x - 0.22, showReportingTokens ? TOKEN_Y : HIDDEN, -0.2]}
              size={isCustomers && revoked ? [0.25, 0.12, 0.1] : [0.25, 0.12, 0.25]}
              color={palette.teal}
              highlighted={highlight.has('reporting-tokens') || (isCustomers && highlight.has('customers-token'))}
              reducedMotion={reducedMotion}
            />
            {/* cafe_app's token: taller where it may read, add and change */}
            {appHeight > 0 && (
              <Block
                position={[x + 0.2, showApp ? 0.7 + appHeight / 2 + 0.02 : HIDDEN, 0.2]}
                size={[0.25, appHeight, 0.25]}
                color={palette.orange}
                highlighted={highlight.has('app-tokens')}
                reducedMotion={reducedMotion}
              />
            )}
            {/* baristas' token on stock: SELECT and UPDATE */}
            {table === 'stock' && (
              <Block
                position={[x + 0.2, showBaristas ? TOKEN_Y + 0.02 : HIDDEN, -0.25]}
                size={[0.2, 0.24, 0.2]}
                color={palette.pink}
                highlighted={highlight.has('baristas')}
                reducedMotion={reducedMotion}
              />
            )}
          </group>
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
