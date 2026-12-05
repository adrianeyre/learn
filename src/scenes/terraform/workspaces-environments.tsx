import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './workspaces-environments.meta';

/**
 * Terraform · Workspaces & Environments — the café's code on the left makes a café per workspace (default and dev),
 * each with its own row in one state database at the back. On the right, a prod folder with its own code, state and
 * padlock calls a shared module and makes its own café. Tidying up sinks each café and the dev row.
 */

const CODE: Vec3 = [-4.6, 0, 0.6];
const CAFE_DEFAULT: Vec3 = [-2.6, 0, 1.6];
const CAFE_DEV: Vec3 = [-0.8, 0, 1.6];
const DATABASE: Vec3 = [-1.7, 0, -2];
const PROD: Vec3 = [3.6, 0, 0];
const MODULE: Vec3 = [1.4, 0, -1.6];

const DEFAULT_RUNNING = new Set(['why-environments', 'workspace-aware-code', 'a-dev-workspace', 'separate-folders']);
const DEV_RUNNING = new Set(['why-environments', 'a-dev-workspace', 'separate-folders']);
const DEV_ROW = new Set(['a-dev-workspace', 'separate-folders', 'which-to-choose']);
const PROD_SHOWN = new Set(['separate-folders', 'which-to-choose', 'tidy-up']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const defaultUp = stepId === null || DEFAULT_RUNNING.has(stepId);
  const devUp = stepId !== null && DEV_RUNNING.has(stepId);
  const devRow = stepId !== null && DEV_ROW.has(stepId);
  const prodFolder = stepId !== null && PROD_SHOWN.has(stepId);
  const prodCafe = stepId === 'separate-folders';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The café's code, shared by every workspace */}
      <Block
        position={[CODE[0], 0.7, CODE[2]]}
        size={[1, 1.4, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('code')}
        reducedMotion={reducedMotion}
      />

      {/* One café per workspace: default (cafe-menu on 8080) and dev (cafe-dev-menu on 8180) */}
      <Block
        position={[CAFE_DEFAULT[0], defaultUp ? 0.55 : -2, CAFE_DEFAULT[2]]}
        size={[1.4, 1.1, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('cafe-default')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CAFE_DEV[0], devUp ? 0.55 : -2, CAFE_DEV[2]]}
        size={[1.4, 1.1, 1.2]}
        color={palette.pink}
        highlighted={highlight.has('cafe-dev')}
        reducedMotion={reducedMotion}
      />

      {/* The state database, with a row for each workspace */}
      <Block
        position={[DATABASE[0], 0.6, DATABASE[2]]}
        size={[2.6, 1.2, 1.4]}
        color={palette.slate}
        highlighted={highlight.has('database')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[DATABASE[0], 1.3, DATABASE[2] + 0.35]}
        size={[2.2, 0.16, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('state-default')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[DATABASE[0], devRow ? 1.3 : -1, DATABASE[2] - 0.35]}
        size={[2.2, 0.16, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('state-dev')}
        reducedMotion={reducedMotion}
      />

      {/* The shared module, called by the prod folder */}
      <Block
        position={[MODULE[0], prodFolder ? 0.45 : -2, MODULE[2]]}
        size={[1.2, 0.9, 1]}
        color={palette.violet}
        highlighted={highlight.has('module')}
        reducedMotion={reducedMotion}
      />

      {/* The prod folder: its own code, its own state and its own padlock */}
      <Block
        position={[PROD[0], prodFolder ? 0.15 : -2, PROD[2]]}
        size={[2.6, 0.3, 2.4]}
        color="#fff7ea"
        highlighted={highlight.has('prod-folder')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROD[0] - 0.7, prodFolder ? 0.85 : -2, PROD[2] - 0.6]}
        size={[0.8, 1.1, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('prod-folder')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROD[0] + 0.7, prodFolder ? 0.45 : -2, PROD[2] - 0.6]}
        size={[0.8, 0.3, 0.6]}
        color={palette.slate}
        highlighted={highlight.has('state-prod')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROD[0] + 1.1, prodFolder ? 0.6 : -2, PROD[2] + 1.0]}
        size={[0.45, 0.5, 0.3]}
        color={palette.orange}
        highlighted={highlight.has('padlock')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROD[0] - 0.3, prodCafe ? 0.85 : -2, PROD[2] + 0.5]}
        size={[1.2, 1, 1]}
        color={palette.teal}
        highlighted={highlight.has('cafe-prod')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
