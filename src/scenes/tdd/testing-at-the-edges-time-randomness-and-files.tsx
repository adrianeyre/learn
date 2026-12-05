import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './testing-at-the-edges-time-randomness-and-files.meta';

/**
 * Test-Driven Development · Testing at the Edges: Time, Randomness & Files — the loyalty card as a box
 * of rules. First a clock, a dice and a filing cabinet are stuck straight onto it and its test light
 * flickers red. Then they move out to the edges and plug in through sockets, and one by one the tests
 * swap in a fake clock, a dice that always rolls the same and a throwaway folder.
 */

type Edge = 'clock' | 'dice' | 'cabinet';

const LANE_X: Record<Edge, number> = { clock: -2.2, dice: 0, cabinet: 2.2 };
const SOCKET_X: Record<Edge, number> = { clock: -0.8, dice: 0, cabinet: 0.8 };
const STUCK_X: Record<Edge, number> = { clock: -0.85, dice: 0, cabinet: 0.85 };
const PLUG_Z = 3;
const BACK_Z = -2.6;
const STUCK_Z = 1.15;
const CABLE_TURN_Z = 2;

const STEP_ORDER = [
  'hardwired-edges',
  'push-to-the-edges',
  'a-fake-clock',
  'choose-the-luck',
  'files-in-a-temporary-folder',
] as const;

/** How far through the clip a Step is: 0 before any Step, 1 for the first, and so on. */
function stage(stepId: string | null): number {
  return stepId === null ? 0 : STEP_ORDER.indexOf(stepId as (typeof STEP_ORDER)[number]) + 1;
}

/** Where an edge's real or fake object stands: stuck on the box, plugged in at the front, or parked at the back. */
function spot(edge: Edge, where: 'stuck' | 'plugged' | 'back', y: number): Vec3 {
  if (where === 'stuck') return [STUCK_X[edge], y, STUCK_Z];
  if (where === 'plugged') return [LANE_X[edge], y, PLUG_Z];
  return [LANE_X[edge] * 1.3, y, BACK_Z];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const n = stage(stepId);
  const hardwired = n <= 1;
  const fakeClock = n >= 3;
  const fakeDice = n >= 4;
  const tmpFolder = n >= 5;
  const green = fakeDice;

  const realWhere = (faked: boolean) => (hardwired ? 'stuck' : faked ? 'back' : 'plugged');
  const fakeWhere = (faked: boolean) => (faked ? 'plugged' : 'back');

  const clockAt = spot('clock', realWhere(fakeClock), 0.6);
  const diceAt = spot('dice', realWhere(fakeDice), 0.35);
  const cabinetAt = spot('cabinet', realWhere(tmpFolder), 0.7);
  const fakeClockAt = spot('clock', fakeWhere(fakeClock), 0.6);
  const fixedDiceAt = spot('dice', fakeWhere(fakeDice), 0.35);
  const folderAt = spot('cabinet', fakeWhere(tmpFolder), 0.3);

  const add = (p: Vec3, dx: number, dy: number, dz: number): Vec3 => [p[0] + dx, p[1] + dy, p[2] + dz];

  return (
    <>
      <Lights />
      <Floor />

      {/* The loyalty card: a box of plain rules in the middle */}
      <Block
        position={[0, 0.8, 0]}
        size={[2.6, 1.6, 1.8]}
        color={palette.violet}
        highlighted={highlight.has('card')}
        reducedMotion={reducedMotion}
      />

      {/* The test light on top: red while the tests are flaky, green once every edge they rely on is controlled */}
      <Block
        position={[0, 1.8, 0]}
        size={[0.5, 0.4, 0.5]}
        color={green ? palette.teal : palette.pink}
        highlighted={highlight.has('light')}
        reducedMotion={reducedMotion}
      />

      {/* Sockets on the front, and a cable from each to whatever is plugged into it */}
      {!hardwired
        ? (Object.keys(SOCKET_X) as Edge[]).map((edge) => (
            <Block
              key={`socket-${edge}`}
              position={[SOCKET_X[edge], 0.5, 0.94]}
              size={[0.5, 0.5, 0.1]}
              color={palette.slate}
              highlighted={highlight.has('sockets')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {!hardwired
        ? (Object.keys(SOCKET_X) as Edge[]).flatMap((edge) => {
            // Each cable runs forward from its socket, across to its lane, then forward to the plug.
            const fromX = SOCKET_X[edge];
            const toX = LANE_X[edge];
            const segments: { position: Vec3; size: Vec3 }[] = [
              { position: [fromX, 0.06, 1.5], size: [0.1, 0.08, 1] },
              {
                position: [toX, 0.06, (CABLE_TURN_Z + PLUG_Z - 0.4) / 2],
                size: [0.1, 0.08, PLUG_Z - 0.4 - CABLE_TURN_Z],
              },
            ];
            if (fromX !== toX) {
              segments.push({
                position: [(fromX + toX) / 2, 0.06, CABLE_TURN_Z],
                size: [Math.abs(toX - fromX) + 0.1, 0.08, 0.1],
              });
            }
            return segments.map((segment, i) => (
              <Block
                key={`cable-${edge}-${i}`}
                position={segment.position}
                size={segment.size}
                color={palette.slate}
                highlighted={highlight.has('cables')}
                reducedMotion={reducedMotion}
              />
            ));
          })
        : null}

      {/* The real clock: an orange face with two hands */}
      <Block
        position={clockAt}
        size={[0.9, 0.9, 0.2]}
        color={palette.orange}
        highlighted={highlight.has('clock')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={add(clockAt, 0, 0.12, 0.12)}
        size={[0.06, 0.32, 0.04]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={add(clockAt, 0.1, 0, 0.12)}
        size={[0.24, 0.06, 0.04]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The real dice: a teal cube with three pips */}
      <Block
        position={diceAt}
        size={[0.7, 0.7, 0.7]}
        color={palette.teal}
        highlighted={highlight.has('dice')}
        reducedMotion={reducedMotion}
      />
      {[-0.18, 0, 0.18].map((d) => (
        <Block
          key={`pip-${d}`}
          position={add(diceAt, d, -d, 0.36)}
          size={[0.1, 0.1, 0.04]}
          color="#ffffff"
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The real filing cabinet: the café's cards.json, with three drawers */}
      <Block
        position={cabinetAt}
        size={[0.8, 1.4, 0.7]}
        color={palette.slate}
        highlighted={highlight.has('cabinet')}
        reducedMotion={reducedMotion}
      />
      {[0.42, 0, -0.42].map((dy) => (
        <Block
          key={`drawer-${dy}`}
          position={add(cabinetAt, 0, dy, 0.37)}
          size={[0.6, 0.3, 0.04]}
          color="#ffffff"
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The test doubles, all yellow, waiting at the back until the tests plug them in */}
      {!hardwired ? (
        <>
          <Block
            position={fakeClockAt}
            size={[0.9, 0.9, 0.2]}
            color={palette.yellow}
            highlighted={highlight.has('fake-clock')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={add(fakeClockAt, 0, 0.12, 0.12)}
            size={[0.06, 0.32, 0.04]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <Block
            position={fixedDiceAt}
            size={[0.7, 0.7, 0.7]}
            color={palette.yellow}
            highlighted={highlight.has('fixed-dice')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={add(fixedDiceAt, 0, 0, 0.36)}
            size={[0.12, 0.12, 0.04]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <Block
            position={folderAt}
            size={[0.8, 0.6, 0.6]}
            color={palette.yellow}
            highlighted={highlight.has('tmp-folder')}
            opacity={0.55}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
