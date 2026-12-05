import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './dependencies-and-supply-chain.meta';

/**
 * Secure Coding · Dependencies & Supply Chain — the café's dependency tree. The café's code sits on the left and the
 * tree grows to the right, level by level. An audit bar sweeps across it and AnyIO, three levels down, glows pink; an
 * advisory card rises over it; the upgrade turns it green and a test robot checks the café. Pins drop on every
 * package, a hashed parcel is let in while a tampered one is refused, and a look-alike package waits outside.
 */

const ORDER = [
  'other-peoples-code',
  'find-the-vulnerable-package',
  'read-the-advisory',
  'upgrade-and-check',
  'pinning-and-lock-files',
  'hash-checking',
  'typosquatting',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const ROOT: Vec3 = [-4.5, 0.45, 0];

/** One package in the tree: its depth (column), its place across the floor, and its parent's id. */
interface Node {
  id: string;
  x: number;
  z: number;
  parent: string;
}

const NODES: readonly Node[] = [
  // Level 1: what the café asked for by name
  { id: 'fastapi', x: -2, z: -2.4, parent: 'root' },
  { id: 'uvicorn', x: -2, z: -0.6, parent: 'root' },
  { id: 'httpx2', x: -2, z: 1.0, parent: 'root' },
  { id: 'pytest', x: -2, z: 2.6, parent: 'root' },
  // Level 2: what those need
  { id: 'starlette', x: 0.5, z: -3.2, parent: 'fastapi' },
  { id: 'pydantic', x: 0.5, z: -1.8, parent: 'fastapi' },
  { id: 'click', x: 0.5, z: -0.9, parent: 'uvicorn' },
  { id: 'h11', x: 0.5, z: -0.1, parent: 'uvicorn' },
  { id: 'httpcore2', x: 0.5, z: 1.0, parent: 'httpx2' },
  { id: 'pluggy', x: 0.5, z: 2.2, parent: 'pytest' },
  { id: 'iniconfig', x: 0.5, z: 3.0, parent: 'pytest' },
  // Level 3: and what they need
  { id: 'anyio', x: 3, z: -3.2, parent: 'starlette' },
  { id: 'pydantic-core', x: 3, z: -1.8, parent: 'pydantic' },
  { id: 'idna', x: 3, z: 1.0, parent: 'httpcore2' },
];

function where(id: string): [number, number] {
  if (id === 'root') return [ROOT[0], ROOT[2]];
  const node = NODES.find((n) => n.id === id);
  return node ? [node.x, node.z] : [0, 0];
}

/** Org-chart connectors from a parent to its children: out from the parent, along, then in to each child. */
function connectors(): { key: string; position: Vec3; size: Vec3 }[] {
  const parents = [...new Set(NODES.map((n) => n.parent))];
  return parents.flatMap((parent) => {
    const children = NODES.filter((n) => n.parent === parent);
    const [px, pz] = where(parent);
    const cx = children[0]?.x ?? px;
    const mid = (px + cx) / 2;
    const zs = [pz, ...children.map((c) => c.z)];
    const zMin = Math.min(...zs);
    const zMax = Math.max(...zs);
    return [
      { key: `${parent}-out`, position: [(px + mid) / 2, 0.05, pz] as Vec3, size: [mid - px, 0.06, 0.08] as Vec3 },
      {
        key: `${parent}-along`,
        position: [mid, 0.05, (zMin + zMax) / 2] as Vec3,
        size: [0.08, 0.06, Math.max(0.08, zMax - zMin)] as Vec3,
      },
      ...children.map((c) => ({
        key: `${parent}-${c.id}`,
        position: [(mid + c.x) / 2, 0.05, c.z] as Vec3,
        size: [c.x - mid, 0.06, 0.08] as Vec3,
      })),
    ];
  });
}

const CONNECTORS = connectors();

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const grown = reached(stepId, 'other-peoples-code');
  const audited = reached(stepId, 'find-the-vulnerable-package');
  const advisory = stepId === 'read-the-advisory';
  const upgraded = reached(stepId, 'upgrade-and-check');
  const pinned = reached(stepId, 'pinning-and-lock-files');
  const hashed = reached(stepId, 'hash-checking');
  const squatted = reached(stepId, 'typosquatting');
  const vulnerable = audited && !upgraded;
  // The audit bar sweeps across while it searches, then waits at the far side.
  const auditX = stepId === 'find-the-vulnerable-package' ? 3 : stepId === 'upgrade-and-check' ? 4.5 : -6;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The café's own code */}
      <Block
        position={ROOT}
        size={[1.2, 0.9, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />

      {/* The connectors of the tree */}
      {CONNECTORS.map((c) => (
        <Block
          key={c.key}
          position={grown ? c.position : [c.position[0], HIDDEN_Y, c.position[2]]}
          size={c.size}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Every package: green, except AnyIO while it is vulnerable, when it's pink and taller */}
      {NODES.map((n) => {
        const isAnyio = n.id === 'anyio';
        const tall = isAnyio && vulnerable;
        const height = tall ? 1.1 : 0.5;
        const direct = n.parent === 'root';
        return (
          <Block
            key={n.id}
            position={grown ? [n.x, height / 2, n.z] : [n.x, HIDDEN_Y, n.z]}
            size={[0.8, height, 0.6]}
            color={tall ? palette.pink : palette.teal}
            highlighted={highlight.has(n.id) || (direct && highlight.has('direct'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A pin on top of every package */}
      {NODES.map((n) => (
        <Block
          key={`pin-${n.id}`}
          position={pinned ? [n.x, 0.65, n.z] : [n.x, HIDDEN_Y, n.z]}
          size={[0.12, 0.3, 0.12]}
          color={palette.slate}
          highlighted={highlight.has('pins')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The audit bar, sweeping across the tree */}
      <Block
        position={[auditX, 0.9, 0]}
        size={[0.12, 0.12, 7.4]}
        color={palette.yellow}
        highlighted={highlight.has('audit')}
        reducedMotion={reducedMotion}
      />

      {/* The advisory card above AnyIO */}
      <Block
        position={advisory ? [3, 1.9, -3.2] : [3, HIDDEN_Y, -3.2]}
        size={[1.1, 0.7, 0.08]}
        color={palette.orange}
        highlighted={highlight.has('advisory')}
        reducedMotion={reducedMotion}
      />

      {/* The test robot beside the tree */}
      <Block
        position={upgraded ? [4.4, 0.35, -1.8] : [4.4, HIDDEN_Y, -1.8]}
        size={[0.45, 0.7, 0.35]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={upgraded ? [4.4, 0.9, -1.8] : [4.4, HIDDEN_Y, -1.8]}
        size={[0.32, 0.32, 0.32]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />

      {/* Two parcels claiming to be AnyIO 4.16.0: the matching one rolls in, the tampered one is refused */}
      <Block
        position={hashed ? [-4.5, 0.25, 1.4] : [-4.5, HIDDEN_Y, 5]}
        size={[0.45, 0.45, 0.45]}
        color={palette.teal}
        highlighted={highlight.has('good-wheel')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={hashed ? [-4.5, 0.25, 3.6] : [-4.5, HIDDEN_Y, 5]}
        size={[0.45, 0.45, 0.45]}
        color={palette.pink}
        highlighted={highlight.has('bad-wheel')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={hashed ? [-4.5, 0.03, 2.8] : [-4.5, HIDDEN_Y, 2.8]}
        size={[1.4, 0.06, 0.12]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />

      {/* The look-alike package, waiting outside the tree */}
      <Block
        position={squatted ? [-2, 0.25, -4.4] : [-2, HIDDEN_Y, -4.4]}
        size={[0.8, 0.5, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('lookalike')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
