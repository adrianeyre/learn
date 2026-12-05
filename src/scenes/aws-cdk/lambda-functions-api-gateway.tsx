import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './lambda-functions-api-gateway.meta';

/**
 * AWS CDK in TypeScript · Lambda Functions & API Gateway — the menu bucket waits at the back. The handler's cream
 * sheet appears at the front, with a yellow pretend event beside it; the orange function rises in the middle with
 * its role badge and log group; esbuild's violet bundle drops onto a cdk.out tray in front of the function, joined to
 * it by the S3Key line; and the orders API rises on the left, its route line carrying the pink Lambda permission.
 * Each shot keeps what the shots before it added.
 */

const ORDER = ['write-a-handler', 'try-it-locally', 'nodejs-function', 'bundling', 'rest-api'];
const HIDDEN = -2.5;
const CREAM = '#fff7ea';

const BUCKET: Vec3 = [0, 0.6, -4];
const FUNCTION: Vec3 = [0, 0.6, 0];
const SHEET: Vec3 = [2.6, 0.8, 2.6];
const EVENT: Vec3 = [4, 0.4, 2.6];
const TRAY: Vec3 = [0, 0.05, 2.6];
const API: Vec3 = [-4.5, 0.9, 0];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const source = from('write-a-handler');
  const local = from('try-it-locally');
  const fn = from('nodejs-function');
  const bundled = from('bundling');
  const api = from('rest-api');

  const at = (shown: boolean, position: Vec3): Vec3 => (shown ? position : [position[0], HIDDEN, position[2]]);

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The menu bucket from earlier Lessons, at the back */}
      <Block position={BUCKET} size={[2, 1.2, 1.4]} color={palette.teal} reducedMotion={reducedMotion} />

      {/* lambda/place-order.ts: a cream sheet standing at the front */}
      <Block
        position={at(source, SHEET)}
        size={[1.2, 1.4, 0.1]}
        color={CREAM}
        highlighted={highlight.has('source')}
        reducedMotion={reducedMotion}
      />

      {/* A pretend API Gateway event from scripts/invoke.ts, beside the sheet */}
      <Block
        position={at(local, EVENT)}
        size={[0.9, 0.6, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('event')}
        reducedMotion={reducedMotion}
      />

      {/* The place-order function, its IAM role badge and its log group */}
      <Block
        position={at(fn, FUNCTION)}
        size={[1.3, 1.2, 1.3]}
        color={palette.orange}
        highlighted={highlight.has('function')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at(fn, [FUNCTION[0], 1.45, FUNCTION[2]])}
        size={[0.6, 0.3, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('role')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at(fn, [1.3, 0.15, FUNCTION[2]])}
        size={[0.8, 0.3, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('log-group')}
        reducedMotion={reducedMotion}
      />

      {/* cdk.out: a flat tray, the asset folder, and esbuild's bundle, index.js, on it */}
      <Block
        position={at(bundled, TRAY)}
        size={[1.6, 0.1, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('tray')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at(bundled, [TRAY[0], 0.4, TRAY[2]])}
        size={[0.6, 0.6, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('bundle')}
        reducedMotion={reducedMotion}
      />

      {/* S3Key: a cream line from the bundle to the function, using the same hash */}
      <Block
        position={at(bundled, [0, 0.08, 1.3])}
        size={[0.18, 0.08, 1.3]}
        color={CREAM}
        highlighted={highlight.has('bundle')}
        reducedMotion={reducedMotion}
      />

      {/* The orders API (RestApi) with its prod stage tag */}
      <Block
        position={at(api, API)}
        size={[1.4, 1.8, 3.2]}
        color={palette.slate}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at(api, [API[0], 2, API[2]])}
        size={[0.8, 0.25, 0.5]}
        color={palette.slate}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {/* POST /orders: a cream route line from the API to the function, carrying the pink Lambda permission */}
      <Block
        position={at(api, [-2.2, 0.08, 0])}
        size={[3.1, 0.08, 0.18]}
        color={CREAM}
        highlighted={highlight.has('route')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at(api, [-2.2, 0.45, 0])}
        size={[1, 0.6, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('permission')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
