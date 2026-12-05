import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './aspects-cdk-nag.meta';

/**
 * AWS CDK in TypeScript · Aspects & cdk-nag — the café's construct tree runs from the App on the left, through its two
 * stacks, to the constructs on the right. A pink sheet (an Aspect) lies over the Cafe stack and tag badges appear;
 * error flags rise over the tables, then cdk-nag's wall rises on the right and flags the queue and the API. The queue
 * gets its dead-letter queue, and the API's flag becomes an acknowledgement note. Each shot keeps what the shots before
 * it added.
 */

const ORDER = [
  'what-is-an-aspect',
  'write-an-aspect',
  'meet-cdk-nag',
  'read-a-finding',
  'fix-a-finding',
  'acknowledge-with-a-reason',
];
const HIDDEN = -2.5;
const CREAM = '#fff7ea';

const APP: Vec3 = [-5, 0.6, 0];
const MESSAGING: Vec3 = [-2, 0.4, -2.6];
const CAFE: Vec3 = [-2, 0.4, 1.4];
const QUEUE: Vec3 = [1.2, 0.35, -2.6];
const DLQ: Vec3 = [1.2, 0.35, -4];
const BUCKET: Vec3 = [1.2, 0.4, 0.2];
const API: Vec3 = [1.2, 0.6, 1.8];
const FUNCTIONS: Vec3[] = [
  [3, 0.5, 1],
  [3, 0.5, 2.4],
];
const TABLES: Vec3[] = [
  [5, 0.3, 0.2],
  [5, 0.3, 1.6],
  [5, 0.3, 3],
];

/** Hide a block below the floor, keeping its x and z. */
const hidden = (p: Vec3, depth = HIDDEN): Vec3 => [p[0], depth, p[2]];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);
  const before = (id: string) => index < ORDER.indexOf(id);

  const tagged = from('what-is-an-aspect');
  const aspectSheet = stepId === 'what-is-an-aspect';
  const tableFlags = from('write-an-aspect') && before('fix-a-finding');
  const nag = from('meet-cdk-nag');
  const queueFlag = nag && before('fix-a-finding');
  const reading = stepId === 'read-a-finding';
  const fixed = from('fix-a-finding');
  const apiFlag = nag && before('acknowledge-with-a-reason');
  const acknowledged = from('acknowledge-with-a-reason');

  // Every taggable construct in the Cafe stack gets a badge on top.
  const taggable: { at: Vec3; height: number }[] = [
    { at: BUCKET, height: 0.8 },
    { at: API, height: 1.2 },
    ...FUNCTIONS.map((at) => ({ at, height: 1 })),
    ...TABLES.map((at) => ({ at, height: 0.6 })),
  ];

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The App, the root of the tree */}
      <Block position={APP} size={[1.6, 1.2, 1.6]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* Its two stacks: CafeMessaging (back) and Cafe (front) */}
      <Block position={MESSAGING} size={[1.4, 0.8, 1.4]} color={palette.violet} reducedMotion={reducedMotion} />
      <Block position={CAFE} size={[1.4, 0.8, 1.4]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* Branches of the tree: thin cream lines from the App to the stacks */}
      {[MESSAGING, CAFE].map((stack) => (
        <Block
          key={`branch-${stack[2]}`}
          position={[(APP[0] + stack[0]) / 2, 0.06, (APP[2] + stack[2]) / 2]}
          size={[3.2, 0.06, 0.14]}
          color={CREAM}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* CafeMessaging's queue, and the dead-letter queue the fix adds behind it */}
      <Block
        position={QUEUE}
        size={[1.8, 0.7, 0.8]}
        color={palette.yellow}
        highlighted={highlight.has('queue')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={fixed ? DLQ : hidden(DLQ)}
        size={[1.8, 0.7, 0.8]}
        color={palette.yellow}
        highlighted={highlight.has('dlq')}
        reducedMotion={reducedMotion}
      />

      {/* Cafe's constructs: the menu bucket, the API, two functions and three tables */}
      <Block position={BUCKET} size={[1, 0.8, 1]} color={CREAM} reducedMotion={reducedMotion} />
      <Block position={API} size={[1.2, 1.2, 1]} color={palette.slate} reducedMotion={reducedMotion} />
      {FUNCTIONS.map((at) => (
        <Block
          key={`fn-${at[2]}`}
          position={at}
          size={[1, 1, 1]}
          color={palette.orange}
          reducedMotion={reducedMotion}
        />
      ))}
      {TABLES.map((at) => (
        <Block
          key={`table-${at[2]}`}
          position={at}
          size={[1.6, 0.6, 1.1]}
          color={palette.teal}
          highlighted={highlight.has('tables')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The Tags Aspect: a see-through pink sheet over the whole Cafe stack, while it visits */}
      <Block
        position={aspectSheet ? [2.2, 1.9, 1.4] : [2.2, HIDDEN - 1, 1.4]}
        size={[9, 0.08, 4.2]}
        color={palette.pink}
        opacity={0.3}
        highlighted={highlight.has('aspect')}
        reducedMotion={reducedMotion}
      />

      {/* Tag badges: one on each construct that can be tagged */}
      {taggable.map(({ at, height }) => (
        <Block
          key={`tag-${at[0]}-${at[2]}`}
          position={tagged ? [at[0] + 0.3, at[1] + height / 2 + 0.12, at[2]] : hidden(at)}
          size={[0.3, 0.18, 0.3]}
          color={palette.yellow}
          highlighted={highlight.has('tags')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The PITR Aspect's error flags, one over each table */}
      {TABLES.map((at) => (
        <Block
          key={`flag-${at[2]}`}
          position={tableFlags ? [at[0], 1.3, at[2]] : hidden(at)}
          size={[0.7, 0.5, 0.1]}
          color={palette.pink}
          highlighted={highlight.has('table-flags')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* cdk-nag: a see-through wall on the right, checking the finished templates */}
      <Block
        position={nag ? [7.4, 1, 0.6] : [7.4, HIDDEN - 1, 0.6]}
        size={[0.14, 2, 8]}
        color={palette.violet}
        opacity={0.3}
        highlighted={highlight.has('nag')}
        reducedMotion={reducedMotion}
      />

      {/* cdk-nag's flag on the queue (SQS3), lifted up while it's being read */}
      <Block
        position={queueFlag ? [QUEUE[0], reading ? 2.4 : 1.2, QUEUE[2]] : hidden(QUEUE)}
        size={reading ? [1.8, 1, 0.1] : [0.7, 0.5, 0.1]}
        color={palette.pink}
        highlighted={highlight.has('queue-flag')}
        reducedMotion={reducedMotion}
      />

      {/* cdk-nag's flag on the API (APIG4), which becomes a cream acknowledgement note */}
      <Block
        position={apiFlag ? [API[0], 1.75, API[2]] : hidden(API)}
        size={[0.7, 0.5, 0.1]}
        color={palette.pink}
        reducedMotion={reducedMotion}
      />
      <Block
        position={acknowledged ? [API[0], 0.8, API[2] + 0.56] : hidden(API, HIDDEN - 1)}
        size={[0.9, 0.7, 0.08]}
        color={CREAM}
        highlighted={highlight.has('note')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
