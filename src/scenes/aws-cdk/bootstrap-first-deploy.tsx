import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './bootstrap-first-deploy.meta';

/**
 * AWS CDK in TypeScript · Bootstrap & First Deploy — a laptop with the café's app, a key for signing in, and an AWS
 * Region. Bootstrapping raises the CDKToolkit stack at the back; deploying sends the template into its staging bucket
 * and raises the Cafe stack at the front; RETAIN leaves an orphaned bucket after destroy; DESTROY lets it all go.
 */

const BELOW = -1.5;

const LAPTOP: Vec3 = [-4, 0.3, 0];
const KEY: Vec3 = [-2.3, 0.4, 0];
const REGION: Vec3 = [2, 0.05, 0];

// CDKToolkit, at the back of the Region.
const STAGING: Vec3 = [0.2, 0.55, -1.6];
const ECR: Vec3 = [1.6, 0.45, -1.6];
const ROLES: { x: number }[] = [{ x: 2.8 }, { x: 3.3 }, { x: 3.8 }];
const VERSION: Vec3 = [4.6, 0.25, -1.6];

// The Cafe stack, at the front of the Region.
const CAFE_SLAB: Vec3 = [2, 0.15, 1.3];
const BUCKET: Vec3 = [2, 0.75, 1.3];
const MENU: Vec3 = [3.3, 0.35, 1.3];

const STEPS = [
  'sign-in',
  'bootstrap',
  'first-deploy',
  'removal-policy',
  'delete-with-the-stack',
  'read-the-diff',
  'clean-up',
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : STEPS.indexOf(stepId);
  const signedIn = at >= 0;
  const toolkit = at >= 1;
  const cafeStack = at === 2 || at === 4 || at === 5;
  const bucket = cafeStack || at === 3;
  const orphan = at === 3;
  const menuWaiting = at === 4;
  const menuInside = at === 5;
  const template = at === 2;
  const diff = at === 5;
  const lifted = (p: Vec3, shown: boolean): Vec3 => (shown ? p : [p[0], BELOW, p[2]]);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The laptop with the café's CDK app */}
      <Block
        position={LAPTOP}
        size={[1.8, 0.4, 1.3]}
        color={palette.violet}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      {/* The key: signed in with the AWS CLI */}
      <Block
        position={lifted(KEY, signedIn)}
        size={[0.8, 0.25, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />
      {/* cdk diff: three marks above the laptop */}
      {(
        [
          [-0.5, palette.teal],
          [0, palette.yellow],
          [0.5, palette.pink],
        ] as const
      ).map(([dx, color]) => (
        <Block
          key={`diff-${dx}`}
          position={diff ? [LAPTOP[0] + dx, 1.4, 0] : [LAPTOP[0] + dx, BELOW, 0]}
          size={[0.35, 0.35, 0.1]}
          color={color}
          highlighted={highlight.has('diff')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The AWS Region */}
      <Block position={REGION} size={[6.4, 0.1, 5]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* CDKToolkit: staging bucket, ECR repository, IAM roles and the version parameter */}
      <Block
        position={lifted(STAGING, toolkit)}
        size={[1, 0.9, 1]}
        color={palette.teal}
        opacity={0.8}
        highlighted={highlight.has('toolkit')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={lifted(ECR, toolkit)}
        size={[1, 0.7, 1]}
        color={palette.orange}
        highlighted={highlight.has('toolkit')}
        reducedMotion={reducedMotion}
      />
      {ROLES.map((role) => (
        <Block
          key={`role-${role.x}`}
          position={lifted([role.x, 0.5, -1.6], toolkit)}
          size={[0.35, 0.8, 0.35]}
          color={palette.violet}
          highlighted={highlight.has('toolkit')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={lifted(VERSION, toolkit)}
        size={[0.5, 0.3, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('toolkit')}
        reducedMotion={reducedMotion}
      />

      {/* The template, flying from the laptop into the staging bucket */}
      <Block
        position={template ? [STAGING[0], 1.4, STAGING[2]] : [LAPTOP[0], BELOW, 0]}
        size={[0.6, 0.05, 0.8]}
        color={palette.floor}
        highlighted={highlight.has('template')}
        reducedMotion={reducedMotion}
      />

      {/* The Cafe stack: its platform, the menu bucket and the menu page */}
      <Block
        position={lifted(CAFE_SLAB, cafeStack)}
        size={[3.6, 0.1, 1.8]}
        color={palette.pink}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={lifted(BUCKET, bucket)}
        size={[1.2, 1.1, 1.2]}
        color={palette.teal}
        opacity={orphan ? 0.4 : 1}
        highlighted={highlight.has('cafe') || highlight.has('orphan')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={menuInside ? [BUCKET[0], 1.45, BUCKET[2]] : lifted(MENU, menuWaiting)}
        size={[0.5, 0.6, 0.08]}
        color={palette.floor}
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
