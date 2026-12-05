import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './recording-decisions-adrs-and-c4-diagrams.meta';

/**
 * Software Architecture Styles · Recording Decisions: ADRs & C4 Diagrams — the café at C4's zoom levels. A big
 * violet box is the whole system, with people on one side and SupplyCo on the other (system context). When the box
 * turns see-through, the containers show inside: four services in a row and a database behind each of three of them.
 * A yellow note, ADR 0002, is pinned to Loyalty. Last, the cafe service turns see-through too, showing its components.
 */

const GREY = '#8a8fa0';
const HIDDEN_Y = -3;
const SERVICE_Z = 0.6;
const DB_Z = -1;

interface Thing {
  id: string;
  position: Vec3;
  size: Vec3;
  color: string;
  /** Highlight ids that light this thing. */
  lights: string[];
}

const PEOPLE: Thing[] = [
  { id: 'barista', position: [-4.8, 0.6, 1.2], size: [0.6, 1.2, 0.6], color: palette.pink, lights: ['people'] },
  { id: 'customer', position: [-4.8, 0.6, -0.2], size: [0.6, 1.2, 0.6], color: palette.pink, lights: ['people'] },
  { id: 'manager', position: [-4.8, 0.6, -1.6], size: [0.6, 1.2, 0.6], color: palette.pink, lights: ['people'] },
  { id: 'supplyco', position: [5.3, 0.7, 0], size: [1.1, 1.4, 1.1], color: GREY, lights: ['external'] },
];

const LOYALTY_AT: Vec3 = [1.4, 0.55, SERVICE_Z];
const CAFE_AT: Vec3 = [-0.6, 0.8, SERVICE_Z];
const SERVICES: Thing[] = [
  {
    id: 'router',
    position: [-2.6, 0.45, SERVICE_Z],
    size: [1.1, 0.8, 0.8],
    color: palette.slate,
    lights: ['containers'],
  },
  {
    id: 'loyalty',
    position: LOYALTY_AT,
    size: [1.1, 0.9, 0.9],
    color: palette.teal,
    lights: ['containers', 'loyalty'],
  },
  {
    id: 'stock',
    position: [2.9, 0.55, SERVICE_Z],
    size: [1.1, 0.9, 0.9],
    color: palette.yellow,
    lights: ['containers'],
  },
];
const DATABASES: Thing[] = [-0.6, 1.4, 2.9].map((x) => ({
  id: `db-${x}`,
  position: [x, 0.2, DB_Z] as Vec3,
  size: [1, 0.3, 0.7] as Vec3,
  color: palette.slate,
  lights: ['databases'],
}));
const COMPONENTS: Thing[] = [
  {
    id: 'ordering',
    position: [-1, 0.95, SERVICE_Z],
    size: [0.6, 0.8, 0.7],
    color: palette.pink,
    lights: ['components'],
  },
  {
    id: 'supplies',
    position: [-0.2, 0.95, SERVICE_Z],
    size: [0.6, 0.8, 0.7],
    color: palette.yellow,
    lights: ['components'],
  },
  { id: 'shared', position: [-0.6, 0.3, SERVICE_Z], size: [1.4, 0.3, 0.7], color: GREY, lights: ['components'] },
];

function lit(highlight: ReadonlySet<string>, lights: string[]): boolean {
  return lights.some((id) => highlight.has(id));
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const boxSolid = stepId === null || stepId === 'why-record-decisions' || stepId === 'c4-zoom-levels';
  const adrPinned = stepId === 'write-an-adr' || stepId === 'compare-and-supersede' || stepId === 'draw-the-cafe';
  const componentsShown = stepId === 'draw-the-cafe';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The whole system: solid at the context level, see-through when zoomed in */}
      <Block
        position={[0.15, 1.1, -0.1]}
        size={[7.2, 2.2, 3.2]}
        color={palette.violet}
        opacity={boxSolid ? 1 : 0.12}
        highlighted={highlight.has('system')}
        reducedMotion={reducedMotion}
      />

      {/* The people who use it, and the external system it depends on */}
      {PEOPLE.map((thing) => (
        <Block
          key={thing.id}
          position={thing.position}
          size={thing.size}
          color={thing.color}
          highlighted={lit(highlight, thing.lights)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The containers: services and their databases */}
      {[...SERVICES, ...DATABASES].map((thing) => (
        <Block
          key={thing.id}
          position={thing.position}
          size={thing.size}
          color={thing.color}
          highlighted={lit(highlight, thing.lights)}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={CAFE_AT}
        size={[1.7, 1.4, 1.2]}
        color={palette.orange}
        opacity={componentsShown ? 0.25 : 1}
        highlighted={highlight.has('containers') || highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />

      {/* The components inside the cafe service: Ordering, Supplies, and the shared web and database code */}
      {COMPONENTS.map((thing) => (
        <Block
          key={thing.id}
          position={componentsShown ? thing.position : [thing.position[0], HIDDEN_Y, thing.position[2]]}
          size={thing.size}
          color={thing.color}
          highlighted={lit(highlight, thing.lights)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* ADR 0002, pinned to the Loyalty service */}
      <Block
        position={adrPinned ? [LOYALTY_AT[0], 0.65, 1.1] : [LOYALTY_AT[0], HIDDEN_Y, 1.1]}
        size={[0.6, 0.6, 0.05]}
        color={palette.yellow}
        highlighted={highlight.has('adr')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
