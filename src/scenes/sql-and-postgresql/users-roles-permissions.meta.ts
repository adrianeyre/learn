import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · Users, Roles & Permissions — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. Roles are pillars on the left; the café's six tables are blocks on the right; each
 * privilege is a small token in the role's colour sitting on a table; pg_hba.conf is a gate between them.
 */
export default defineSceneMeta({
  title:
    "Roles as coloured pillars, the café's six tables as blocks carrying privilege tokens in each role's colour, and pg_hba.conf as a gate between them",
  fallback: {
    image: '/scenes/sql-and-postgresql-users-roles-permissions.svg',
    alt: "On the left stand four roles as pillars: postgres in gold, labelled Superuser; reporting in teal; cafe_app in orange, labelled with a password; and baristas in pink, a group that cannot log in, with Mei as a member. In the middle is a gate labelled pg_hba.conf: local and 127.0.0.1 trust, any other address scram-sha-256. On the right are the café's six tables: menu_items, stock, customers, orders, order_lines and suppliers. Small tokens on each table show who may use it: teal r (SELECT) for reporting on every table except customers, where reporting has only four columns; orange r on menu_items, stock and customers, and orange arw (SELECT, INSERT, UPDATE) on orders and order_lines for cafe_app, with nothing on suppliers; and pink rw on stock for baristas. No role but postgres has d, DELETE.",
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description:
      "The café's database stands on the right with its six tables in a row. On the left, one gold pillar: postgres, the superuser.",
  },
  steps: {
    roles: {
      camera: { position: [-2, 5, 9], target: [-2.5, 1, 0] },
      highlight: ['postgres'],
      keyTerm: 'Role',
      description:
        'Every connection is a role. The gold pillar is postgres, the superuser: it skips every permission check, so it can do anything to any table.',
    },
    'create-role': {
      camera: { position: [-2, 5, 9], target: [-2.5, 1, 0] },
      highlight: ['reporting'],
      keyTerm: 'CREATE ROLE … LOGIN',
      description:
        'CREATE ROLE reporting LOGIN raises a new teal pillar beside postgres. It can connect, but it has no tokens on any table yet: permission denied.',
    },
    grant: {
      camera: { position: [1.5, 5, 9], target: [1.5, 0.6, 0] },
      highlight: ['reporting-tokens'],
      keyTerm: 'GRANT',
      description:
        'GRANT SELECT ON ALL TABLES puts a small teal token on each of the six tables: reporting may now read every one of them, and nothing more.',
    },
    'read-privileges': {
      camera: { position: [2.5, 4, 6.5], target: [2.5, 0.6, 0] },
      highlight: ['reporting-tokens'],
      keyTerm: '\\dp',
      description:
        "Closer up, each table's tokens are its access privileges, the list \\dp prints: reporting=r/postgres means reporting may read, granted by postgres.",
    },
    'least-privilege': {
      camera: { position: [1, 6, 10], target: [1, 0.6, 0] },
      highlight: ['cafe-app', 'app-tokens'],
      keyTerm: 'Least privilege',
      description:
        "An orange pillar, cafe_app, joins the roles. Its tokens land only where the app's job needs them: read on the menu, stock and customers, read, add and change on orders and order lines, and nothing on suppliers.",
    },
    revoke: {
      camera: { position: [2, 4.5, 7.5], target: [2, 0.6, 0] },
      highlight: ['customers-token'],
      keyTerm: 'REVOKE',
      description:
        "REVOKE takes reporting's teal token off the customers table. A thinner token goes back in its place: SELECT on just four columns, with no names or emails.",
    },
    'group-roles': {
      camera: { position: [-1, 5.5, 9.5], target: [-1, 0.8, 0] },
      highlight: ['baristas'],
      keyTerm: 'Group role',
      description:
        'A pink pillar, baristas, cannot log in, but holds a pink token on stock. A small pillar for a barista stands beside it as a member and shares its privileges.',
    },
    'pg-hba-conf': {
      camera: { position: [-0.5, 5, 10], target: [-0.5, 0.8, 0] },
      highlight: ['gate'],
      keyTerm: 'pg_hba.conf',
      description:
        'A gate rises between the roles and the tables: pg_hba.conf. It checks every connection before any token matters, trusting the container itself and asking everyone else for a password.',
    },
  },
  hotspots: [],
});
