import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './modules.meta';

/**
 * Terraform · Modules — the cafe-site module is a see-through blueprint at the back, with inputs on its left and
 * outputs on its right. Two calls of it rise in front as module.menu and module.specials, either side of the
 * orders store; a registry shelf hands over module.pages, whose pages go into each call; and each call's url
 * output moves to the front as the root module's outputs. Each shot keeps what the shots before it added.
 */

const ORDER = ['why-modules', 'write-a-module', 'call-a-module', 'registry-modules', 'module-outputs'];
const HIDDEN = -2.5;
const CREAM = '#fff7ea';

const BLUEPRINT: Vec3 = [0, 0, -3.4];
const ORDERS: Vec3 = [0, 0.6, 0.8];
const MENU_CALL: Vec3 = [-2.8, 0, 0.8];
const SPECIALS_CALL: Vec3 = [2.8, 0, 0.8];
const CALLS: Vec3[] = [MENU_CALL, SPECIALS_CALL];
const REGISTRY: Vec3 = [-6.6, 0, -1];
const PAGES: Vec3 = [-4.8, 0.4, -1.4];

/** One copy of the cafe-site module: a see-through box holding an image and a container. */
function Site({
  at,
  shown,
  highlighted,
  reducedMotion,
}: {
  at: Vec3;
  shown: boolean;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  const y = shown ? 0 : HIDDEN - 1;
  return (
    <>
      <Block
        position={[at[0], y + 0.85, at[2]]}
        size={[2.4, 1.7, 1.8]}
        color={palette.violet}
        opacity={0.3}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[at[0] - 0.55, y + 0.35, at[2]]}
        size={[0.7, 0.6, 0.7]}
        color={palette.yellow}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[at[0] + 0.45, y + 0.55, at[2]]}
        size={[0.9, 1, 0.9]}
        color={palette.orange}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const blueprint = from('why-modules');
  const surface = from('write-a-module');
  const calls = from('call-a-module');
  const registry = from('registry-modules');
  const outputsOut = from('module-outputs');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The orders store, in the root module */}
      <Block
        position={ORDERS}
        size={[1.2, 1.2, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('orders')}
        reducedMotion={reducedMotion}
      />

      {/* The module itself, modules/cafe-site: the blueprint at the back */}
      <Site at={BLUEPRINT} shown={blueprint} highlighted={highlight.has('blueprint')} reducedMotion={reducedMotion} />

      {/* Its four inputs (name, port, page, network) on the left, and two outputs (url, container_name) on the right */}
      {[-0.6, -0.2, 0.2, 0.6].map((dz) => (
        <Block
          key={`input-${dz}`}
          position={[BLUEPRINT[0] - 1.6, surface ? 0.6 : HIDDEN, BLUEPRINT[2] + dz]}
          size={[0.3, 0.3, 0.3]}
          color={palette.violet}
          highlighted={highlight.has('inputs')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[-0.35, 0.35].map((dz) => (
        <Block
          key={`output-${dz}`}
          position={[BLUEPRINT[0] + 1.6, surface ? 0.6 : HIDDEN, BLUEPRINT[2] + dz]}
          size={[0.3, 0.3, 0.45]}
          color={palette.pink}
          highlighted={highlight.has('outputs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Two calls of the module: module.menu and module.specials */}
      <Site at={MENU_CALL} shown={calls} highlighted={highlight.has('menu-call')} reducedMotion={reducedMotion} />
      <Site
        at={SPECIALS_CALL}
        shown={calls}
        highlighted={highlight.has('specials-call')}
        reducedMotion={reducedMotion}
      />

      {/* The Terraform Registry shelf, and module.pages taken from it */}
      <Block
        position={[REGISTRY[0], registry ? 1 : HIDDEN, REGISTRY[2]]}
        size={[0.8, 2, 2.6]}
        color={palette.slate}
        highlighted={highlight.has('registry')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={registry ? PAGES : [REGISTRY[0], HIDDEN, REGISTRY[2]]}
        size={[1, 0.8, 1]}
        color={palette.teal}
        highlighted={highlight.has('pages')}
        reducedMotion={reducedMotion}
      />
      {/* The filled-in pages, one into each call */}
      {CALLS.map((call) => (
        <Block
          key={`page-${call[0]}`}
          position={registry ? [call[0] + 0.45, 1.25, call[2]] : [PAGES[0], HIDDEN, PAGES[2]]}
          size={[0.7, 0.25, 0.6]}
          color={CREAM}
          highlighted={highlight.has('pages')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Each call's url output: in front of its call, then out at the front as the root module's output */}
      {CALLS.map((call) => (
        <Block
          key={`url-${call[0]}`}
          position={
            outputsOut ? [call[0], 0.25, 3.6] : calls ? [call[0], 0.25, call[2] + 1.3] : [call[0], HIDDEN, call[2]]
          }
          size={[1.2, 0.5, 0.4]}
          color={palette.pink}
          highlighted={highlight.has('root-outputs')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
