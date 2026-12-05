import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './dynamodb-permissions.meta';

/**
 * AWS CDK in TypeScript · DynamoDB & Permissions — the orders API on the left runs two functions in the middle; the
 * orders table rises on the right with the messaging stack's queue behind it. Environment-variable lines join the
 * functions to the table, role badges sit on the functions, pink policy cards sit on the lines (and lift up to be
 * read), and a wall between the functions shows each has its own role. Each shot keeps what the shots before it added.
 */

const ORDER = ['add-a-table', 'tell-the-functions', 'grant-access', 'read-the-policy', 'least-privilege'];
const HIDDEN = -2.5;
const CREAM = '#fff7ea';

const API: Vec3 = [-5, 0.9, 0.2];
const PLACE: Vec3 = [-1.2, 0.6, -1.4];
const LIST: Vec3 = [-1.2, 0.6, 1.8];
const TABLE: Vec3 = [3.4, 0, 0.2];
const QUEUE: Vec3 = [3.4, 0.35, -3.4];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const table = from('add-a-table');
  const second = from('tell-the-functions');
  const granted = from('grant-access');
  const reading = stepId === 'read-the-policy';
  const wall = from('least-privilege');

  // Where each policy card sits: on its line, or lifted up while the policy is being read.
  const card = (x: number, z: number): Vec3 => (granted ? [x, reading ? 2.4 : 0.35, z] : [x, HIDDEN, z]);

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The orders API (API Gateway), with its routes */}
      <Block position={API} size={[1.4, 1.8, 3.2]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The place-order function, there from the start, and list-orders, added with the table */}
      <Block
        position={PLACE}
        size={[1.3, 1.2, 1.3]}
        color={palette.orange}
        highlighted={highlight.has('place-order')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={second ? LIST : [LIST[0], HIDDEN, LIST[2]]}
        size={[1.3, 1.2, 1.3]}
        color={palette.orange}
        highlighted={highlight.has('list-orders')}
        reducedMotion={reducedMotion}
      />

      {/* The orders table: three flat slabs, rising from the floor */}
      {[0.25, 0.75, 1.25].map((y) => (
        <Block
          key={`slab-${y}`}
          position={[TABLE[0], table ? y : HIDDEN, TABLE[2]]}
          size={[2.2, 0.4, 2.2]}
          color={palette.teal}
          highlighted={highlight.has('table')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The messaging stack's queue, behind the table */}
      <Block
        position={table ? QUEUE : [QUEUE[0], HIDDEN, QUEUE[2]]}
        size={[2.6, 0.7, 0.8]}
        color={palette.yellow}
        highlighted={highlight.has('queue')}
        reducedMotion={reducedMotion}
      />

      {/* TABLE_NAME: a cream line from each function to the table */}
      {[PLACE, LIST].map((fn) => (
        <Block
          key={`env-${fn[2]}`}
          position={second ? [(fn[0] + TABLE[0]) / 2, 0.08, (fn[2] + TABLE[2]) / 2] : [0, HIDDEN, fn[2]]}
          size={[3.4, 0.08, 0.18]}
          color={CREAM}
          highlighted={highlight.has('env')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A role badge on each function */}
      {[PLACE, LIST].map((fn) => (
        <Block
          key={`role-${fn[2]}`}
          position={granted ? [fn[0], 1.45, fn[2]] : [fn[0], HIDDEN, fn[2]]}
          size={[0.6, 0.3, 0.6]}
          color={palette.violet}
          highlighted={highlight.has('roles')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Policy cards: grantWriteData (place-order), grantReadData (list-orders), grantSendMessages (queue) */}
      <Block
        position={card(1.1, -0.6)}
        size={[1, 0.6, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('policies')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={card(1.1, 1)}
        size={[1, 0.6, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('policies') || highlight.has('read-card')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={card(1.1, -2.4)}
        size={[1, 0.6, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('policies')}
        reducedMotion={reducedMotion}
      />

      {/* One role each: a see-through wall between the two functions */}
      <Block
        position={wall ? [-1.2, 0.8, 0.2] : [-1.2, HIDDEN - 1, 0.2]}
        size={[2.4, 1.6, 0.12]}
        color={palette.slate}
        opacity={0.3}
        highlighted={highlight.has('wall')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
