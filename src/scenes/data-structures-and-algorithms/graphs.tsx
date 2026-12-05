import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './graphs.meta';

/**
 * Data Structures & Algorithms · Graphs — the café's delivery map laid out on the floor: ten stops joined by thin
 * streets, with a river cutting off the Lighthouse and the Old Mill. The Café's three streets light up (its entry in
 * the adjacency list); breadth-first search colours the stops ring by ring; the route with the fewest stops glows;
 * depth-first search dives through the Station, Hospital and Riverside to the Market; and Dijkstra's algorithm raises a
 * column on each stop as tall as its quickest time, lighting the 11-minute route.
 */

type Stop =
  'Café' | 'Park' | 'Library' | 'Station' | 'Market' | 'School' | 'Hospital' | 'Riverside' | 'Lighthouse' | 'Old Mill';

/** Where each stop stands on the floor, as (x, z). */
const STOPS: Record<Stop, readonly [number, number]> = {
  Park: [-4, -3],
  Market: [0, -3],
  Riverside: [4, -3],
  Café: [-4, -1],
  Library: [0, -1],
  School: [0, 1],
  Hospital: [4, 1],
  Station: [-4, 3],
  Lighthouse: [7, -2],
  'Old Mill': [7, 2],
};
const NAMES = Object.keys(STOPS) as Stop[];

/** Each street, as the stops it joins and the corners it passes (all the streets run straight or turn once). */
const STREETS: readonly { a: Stop; b: Stop; via?: readonly [number, number] }[] = [
  { a: 'Café', b: 'Park' },
  { a: 'Café', b: 'Library' },
  { a: 'Café', b: 'Station' },
  { a: 'Park', b: 'Market' },
  { a: 'Library', b: 'School' },
  { a: 'Library', b: 'Market' },
  { a: 'School', b: 'Hospital' },
  { a: 'Station', b: 'Hospital', via: [4, 3] },
  { a: 'Market', b: 'Riverside' },
  { a: 'Hospital', b: 'Riverside' },
  { a: 'Lighthouse', b: 'Old Mill' },
];

/** Breadth-first rings from the Café; the two stops across the river are never reached. */
const RING: Partial<Record<Stop, number>> = {
  Café: 0,
  Park: 1,
  Library: 1,
  Station: 1,
  Market: 2,
  School: 2,
  Hospital: 2,
  Riverside: 3,
};
const RING_COLOURS = [palette.yellow, palette.orange, palette.pink, palette.violet] as const;

/** Dijkstra's quickest time from the Café to each stop, in minutes. */
const MINUTES: Partial<Record<Stop, number>> = {
  Café: 0,
  Park: 3,
  Library: 4,
  School: 6,
  Market: 8,
  Station: 9,
  Hospital: 9,
  Riverside: 11,
};

const FEWEST: readonly Stop[] = ['Café', 'Park', 'Market', 'Riverside'];
const DIVE: readonly Stop[] = ['Café', 'Station', 'Hospital', 'Riverside', 'Market'];
const FASTEST: readonly Stop[] = ['Café', 'Library', 'School', 'Hospital', 'Riverside'];
const NEXT_TO_CAFE: readonly Stop[] = ['Café', 'Park', 'Library', 'Station'];

const HIDDEN_Y = -2;
const STREET = 0.14;

/** Whether the street from a to b is one step along the route. */
function onRoute(route: readonly Stop[], a: Stop, b: Stop): boolean {
  return route.some((stop, i) => i > 0 && ((route[i - 1] === a && stop === b) || (route[i - 1] === b && stop === a)));
}

/** A flat bar along the floor from p to q (they share an x or a z). */
function segment(p: readonly [number, number], q: readonly [number, number]): { position: Vec3; size: Vec3 } {
  return {
    position: [(p[0] + q[0]) / 2, 0.04, (p[1] + q[1]) / 2],
    size: [Math.max(STREET, Math.abs(p[0] - q[0])), 0.08, Math.max(STREET, Math.abs(p[1] - q[1]))],
  };
}

function routeFor(stepId: string | null): readonly Stop[] {
  switch (stepId) {
    case 'adjacency-list':
      return NEXT_TO_CAFE;
    case 'find-a-route-and-test-it':
      return FEWEST;
    case 'depth-first-search':
      return DIVE;
    case 'fastest-route':
      return FASTEST;
    default:
      return [];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const open = stepId !== null;
  const route = routeFor(stepId);
  const rings = stepId === 'breadth-first-search';
  const columns = stepId === 'fastest-route';
  const cutOff = stepId === 'depth-first-search';

  const stopColour = (stop: Stop): string => {
    if (rings) {
      const ring = RING[stop];
      return ring === undefined ? palette.slate : RING_COLOURS[ring]!;
    }
    if (cutOff && RING[stop] === undefined) return palette.pink;
    return stop === 'Café' ? palette.orange : palette.violet;
  };
  const streetLit = (a: Stop, b: Stop): boolean => {
    if (stepId === 'adjacency-list') return a === 'Café' || b === 'Café';
    return onRoute(route, a, b);
  };

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The river, cutting the Lighthouse and the Old Mill off from the rest */}
      <Block
        position={[5.6, 0.03, -0.5]}
        size={[0.9, 0.06, 9]}
        color={palette.teal}
        opacity={0.45}
        highlighted={highlight.has('river')}
        reducedMotion={reducedMotion}
      />

      {/* The streets */}
      {STREETS.flatMap(({ a, b, via }, s) => {
        const points = via ? [STOPS[a], via, STOPS[b]] : [STOPS[a], STOPS[b]];
        return points.slice(1).map((q, i) => {
          const { position, size } = segment(points[i]!, q);
          return (
            <Block
              key={`street-${s}-${i}`}
              position={open ? position : [position[0], HIDDEN_Y, position[2]]}
              size={size}
              color={palette.slate}
              highlighted={highlight.has('streets') && streetLit(a, b)}
              reducedMotion={reducedMotion}
            />
          );
        });
      })}

      {/* The stops */}
      {NAMES.map((stop) => {
        const [x, z] = STOPS[stop];
        const shown = open || stop === 'Café';
        const lit = highlight.has('stops') && (route.length === 0 ? !rings : route.includes(stop));
        return (
          <Block
            key={`stop-${stop}`}
            position={[x, shown ? 0.35 : HIDDEN_Y, z]}
            size={[0.8, 0.7, 0.8]}
            color={stopColour(stop)}
            highlighted={lit || (highlight.has('rings') && rings && RING[stop] !== undefined)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Dijkstra: a column on each stop, as tall as the quickest time to it */}
      {NAMES.map((stop) => {
        const [x, z] = STOPS[stop];
        const minutes = MINUTES[stop] ?? 0;
        const height = Math.max(0.05, minutes * 0.22);
        return (
          <Block
            key={`time-${stop}`}
            position={[x, columns && minutes > 0 ? 0.7 + height / 2 : HIDDEN_Y, z]}
            size={[0.32, height, 0.32]}
            color={palette.yellow}
            highlighted={highlight.has('times') && FASTEST.includes(stop)}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
