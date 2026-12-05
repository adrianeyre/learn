import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './environments-configuration.meta';

/**
 * AWS CDK in TypeScript · Environments & Configuration — the App on the left, with its two stacks next to it. An
 * account tile appears on the right, then the cdk.json card and its -c override beside the App. The stacks move onto
 * two Stage platforms, Dev and Prod, on the account tile, and prod gets its kept tables. A pink frame shows what '**'
 * selects, an empty square shows what --all looks at, and a teal fence around each Stage shows its own checks. Each
 * shot keeps what the shots before it added.
 */

const ORDER = ['agnostic-or-specific', 'settings-in-context', 'stages', 'selecting-stacks', 'checks-at-the-stage-edge'];
const HIDDEN = -2.5;
const CREAM = '#fff7ea';

const APP: Vec3 = [-5, 0.6, 0];
const TOP: Vec3 = [-2.4, 0.05, 0];
const ACCOUNT: Vec3 = [3.5, 0.03, 0];
const DEV: Vec3 = [3.5, 0.25, 2];
const PROD: Vec3 = [3.5, 0.25, -2];

/** Hide a block below the floor, keeping its x and z. */
const hidden = (p: Vec3, depth = HIDDEN): Vec3 => [p[0], depth, p[2]];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const account = from('agnostic-or-specific');
  const settings = from('settings-in-context');
  const staged = from('stages');
  const selecting = stepId === 'selecting-stacks';
  const fenced = from('checks-at-the-stage-edge');

  // Before the Stages, the two stacks sit at the top of the app, hovering when the account is shown; after, one copy
  // of each stands on each Stage platform.
  const topLevelY = account ? 1.2 : 0.4;
  const stacks: { id: string; color: string; top: Vec3; dev: Vec3; prod: Vec3 }[] = [
    { id: 'messaging', color: palette.yellow, top: [-2.4, topLevelY, -0.9], dev: [2.3, 0.7, 2], prod: [2.3, 0.7, -2] },
    { id: 'cafe', color: palette.orange, top: [-2.4, topLevelY, 0.9], dev: [3.9, 0.75, 2], prod: [3.9, 0.75, -2] },
  ];

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The App */}
      <Block position={APP} size={[1.6, 1.2, 1.6]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The top of the app: where stacks made straight on the App sit. Empty once the Stages arrive. */}
      <Block
        position={TOP}
        size={[2, 0.1, 3.4]}
        color={palette.slate}
        opacity={0.35}
        highlighted={highlight.has('empty-top')}
        reducedMotion={reducedMotion}
      />

      {/* The account in eu-west-2: a big grey floor tile */}
      <Block
        position={account ? ACCOUNT : hidden(ACCOUNT)}
        size={[6.4, 0.06, 7.6]}
        color={palette.slate}
        opacity={0.45}
        highlighted={highlight.has('account')}
        reducedMotion={reducedMotion}
      />

      {/* cdk.json's context, and the -c card that overrides one setting for one command */}
      <Block
        position={settings ? [-5, 0.9, 2.4] : [-5, HIDDEN, 2.4]}
        size={[1.6, 1.8, 0.12]}
        color={CREAM}
        highlighted={highlight.has('cdk-json')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={settings ? [-4.4, 2.3, 2.4] : [-4.4, HIDDEN, 2.4]}
        size={[0.6, 0.4, 0.1]}
        color={palette.pink}
        highlighted={highlight.has('c-flag')}
        reducedMotion={reducedMotion}
      />

      {/* The Dev (front) and Prod (back) Stage platforms */}
      <Block
        position={staged ? DEV : hidden(DEV)}
        size={[4.2, 0.3, 2.6]}
        color={palette.violet}
        opacity={0.4}
        highlighted={highlight.has('dev')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={staged ? PROD : hidden(PROD)}
        size={[4.2, 0.3, 2.6]}
        color={palette.violet}
        opacity={0.4}
        highlighted={highlight.has('prod')}
        reducedMotion={reducedMotion}
      />

      {/* The two stacks: at the top of the app at first, then one copy on each Stage */}
      {stacks.map((stack) => (
        <Block
          key={`dev-${stack.id}`}
          position={staged ? stack.dev : stack.top}
          size={[1.2, 0.8, 1.2]}
          color={stack.color}
          highlighted={highlight.has('stacks')}
          reducedMotion={reducedMotion}
        />
      ))}
      {stacks.map((stack) => (
        <Block
          key={`prod-${stack.id}`}
          position={staged ? stack.prod : hidden(stack.prod)}
          size={[1.2, 0.8, 1.2]}
          color={stack.color}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Prod's kept tables: three teal slabs, only in the Prod Stage */}
      {[0.5, 0.8, 1.1].map((y) => (
        <Block
          key={`kept-${y}`}
          position={staged ? [5.1, y, -2] : [5.1, HIDDEN, -2]}
          size={[0.9, 0.24, 0.9]}
          color={palette.teal}
          highlighted={highlight.has('kept-tables')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* What '**' selects: a pink frame around both Stages */}
      <Block
        position={selecting ? [3.5, 1.6, 0] : [3.5, HIDDEN - 1, 0]}
        size={[4.8, 0.06, 7]}
        color={palette.pink}
        opacity={0.3}
        highlighted={highlight.has('selector')}
        reducedMotion={reducedMotion}
      />

      {/* Each Stage's own checks: a see-through teal fence around each platform */}
      {[DEV, PROD].map((stage) => (
        <Block
          key={`fence-${stage[2]}`}
          position={fenced ? [stage[0], 0.9, stage[2]] : hidden(stage, HIDDEN - 1)}
          size={[4.6, 1.6, 3]}
          color={palette.teal}
          opacity={0.18}
          highlighted={highlight.has('fences')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
