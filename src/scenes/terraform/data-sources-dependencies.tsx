import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './data-sources-dependencies.meta';

/**
 * Terraform · Data Sources & Dependencies — the café's resources laid out left to right in the order Terraform
 * makes them, joined by dotted paths (dependencies). The menu first sits beside the orders store; a data source
 * appears and feeds the nginx image; depends_on moves the menu after the orders store; and the shortcut from the
 * network to the menu drops out of the final graph. Each shot keeps what the shots before it added.
 */

const ORDER = [
  'terraform-chooses-the-order',
  'implicit-dependencies',
  'data-sources',
  'explicit-dependencies',
  'dependency-graph',
];
const HIDDEN = -2;

const DATA: Vec3 = [-6.2, 1.2, -3];
const NGINX: Vec3 = [-3.4, 0.4, -3];
const REDIS: Vec3 = [-3.4, 0.4, -1];
const NETWORK: Vec3 = [-3.4, 0.25, 1];
const VOLUME: Vec3 = [-3.4, 0.4, 3];
const ORDERS: Vec3 = [0.4, 0.6, 1];
const MENU_BESIDE: Vec3 = [0.4, 0.6, -3];
const MENU_AFTER: Vec3 = [3.8, 0.6, -1];

/** A dotted path of small stones from one object to another, sunk below the floor when hidden. */
function Path({
  from,
  to,
  shown,
  color,
  size = 0.16,
  highlighted,
  reducedMotion,
}: {
  from: Vec3;
  to: Vec3;
  shown: boolean;
  color: string;
  size?: number;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  const stones = [0.25, 0.375, 0.5, 0.625, 0.75];
  return (
    <>
      {stones.map((t) => (
        <Block
          key={t}
          position={[from[0] + (to[0] - from[0]) * t, shown ? 0.1 + size / 2 : HIDDEN, from[2] + (to[2] - from[2]) * t]}
          size={[size, size, size]}
          color={color}
          highlighted={highlighted}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const started = index >= 0;
  const menuJoinsNetwork = from('implicit-dependencies');
  const dataSource = from('data-sources');
  const dependsOn = from('explicit-dependencies');
  const tidyGraph = from('dependency-graph');
  const menu = dependsOn ? MENU_AFTER : MENU_BESIDE;
  const implicit = highlight.has('implicit-links');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The data source: a see-through cloud, because Terraform only reads it */}
      <Block
        position={[DATA[0], dataSource ? DATA[1] : HIDDEN, DATA[2]]}
        size={[1.6, 0.9, 1.2]}
        color={palette.pink}
        opacity={0.55}
        highlighted={highlight.has('data-source')}
        reducedMotion={reducedMotion}
      />

      {/* Things that need nothing: made first, all at once */}
      <Block
        position={NGINX}
        size={[0.9, 0.8, 0.9]}
        color={palette.yellow}
        highlighted={highlight.has('first-wave')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={REDIS}
        size={[0.9, 0.8, 0.9]}
        color={palette.yellow}
        highlighted={highlight.has('first-wave')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={NETWORK}
        size={[1.4, 0.3, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('first-wave')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={VOLUME}
        size={[0.9, 0.8, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('first-wave')}
        reducedMotion={reducedMotion}
      />

      {/* The containers */}
      <Block
        position={ORDERS}
        size={[1.3, 1.2, 1.3]}
        color={palette.violet}
        highlighted={highlight.has('orders')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={menu}
        size={[1.3, 1.2, 1.3]}
        color={palette.orange}
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />

      {/* Implicit dependencies: dotted paths from each container to what it uses */}
      <Path
        from={REDIS}
        to={ORDERS}
        shown={started}
        color={palette.slate}
        highlighted={implicit}
        reducedMotion={reducedMotion}
      />
      <Path
        from={NETWORK}
        to={ORDERS}
        shown={started}
        color={palette.slate}
        highlighted={implicit}
        reducedMotion={reducedMotion}
      />
      <Path
        from={VOLUME}
        to={ORDERS}
        shown={started}
        color={palette.slate}
        highlighted={implicit}
        reducedMotion={reducedMotion}
      />
      <Path
        from={NGINX}
        to={menu}
        shown={started}
        color={palette.slate}
        highlighted={implicit}
        reducedMotion={reducedMotion}
      />
      <Path
        from={NETWORK}
        to={menu}
        shown={menuJoinsNetwork && !tidyGraph}
        color={palette.slate}
        highlighted={implicit}
        reducedMotion={reducedMotion}
      />
      <Path
        from={DATA}
        to={NGINX}
        shown={dataSource}
        color={palette.pink}
        highlighted={implicit || highlight.has('data-source')}
        reducedMotion={reducedMotion}
      />

      {/* The explicit dependency, depends_on: a bolder orange path */}
      <Path
        from={ORDERS}
        to={MENU_AFTER}
        shown={dependsOn}
        color={palette.orange}
        size={0.26}
        highlighted={highlight.has('depends-on')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
