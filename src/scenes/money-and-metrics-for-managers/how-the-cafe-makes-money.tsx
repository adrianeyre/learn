import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './how-the-cafe-makes-money.meta';

/**
 * Money & Metrics for Managers · How the Café Makes Money — the Business Model Canvas as a wall of nine panels:
 * customers on the right (teal), the value proposition in the middle (pink), what it takes to deliver on the left
 * (violet), and the money along the bottom (cost structure orange, revenue streams yellow). Beside it, revenue and
 * cost bars with a thin profit slice; then small markers show where the team's work shows up on the canvas.
 */

type Group = 'deliver' | 'value' | 'customers' | 'costs' | 'revenue';

interface Panel {
  id: string;
  group: Group;
  position: Vec3;
  size: Vec3;
}

const DEPTH = 0.2;
const COL = 1.9;
const FULL = 2.4;
const HALF = 1.15;

/** The nine boxes, laid out as Osterwalder and Pigneur draw the canvas. */
const PANELS: Panel[] = [
  { id: 'key-partners', group: 'deliver', position: [-4, 2.8, 0], size: [COL, FULL, DEPTH] },
  { id: 'key-activities', group: 'deliver', position: [-2, 3.42, 0], size: [COL, HALF, DEPTH] },
  { id: 'key-resources', group: 'deliver', position: [-2, 2.18, 0], size: [COL, HALF, DEPTH] },
  { id: 'value-propositions', group: 'value', position: [0, 2.8, 0], size: [COL, FULL, DEPTH] },
  { id: 'customer-relationships', group: 'customers', position: [2, 3.42, 0], size: [COL, HALF, DEPTH] },
  { id: 'channels', group: 'customers', position: [2, 2.18, 0], size: [COL, HALF, DEPTH] },
  { id: 'customer-segments', group: 'customers', position: [4, 2.8, 0], size: [COL, FULL, DEPTH] },
  { id: 'cost-structure', group: 'costs', position: [-2.5, 0.95, 0], size: [4.9, 1.1, DEPTH] },
  { id: 'revenue-streams', group: 'revenue', position: [2.5, 0.95, 0], size: [4.9, 1.1, DEPTH] },
];

const COLOUR: Record<Group, string> = {
  deliver: palette.violet,
  value: palette.pink,
  customers: palette.teal,
  costs: palette.orange,
  revenue: palette.yellow,
};

/** Revenue £120,000 and costs £114,000, at 0.025 units per £1,000. */
const SCALE = 0.025;
const REVENUE_H = 120 * SCALE;
const COSTS_H = 114 * SCALE;
const PROFIT_H = REVENUE_H - COSTS_H;
const BAR_W = 0.6;
const REVENUE_X = 6.2;
const COSTS_X = 7;

/** Where the team's work shows up: a small marker in front of each panel. */
const TEAM: Vec3[] = [
  [-2, 3.42, 0.3], // Tomasz's opening routine: Key Activities
  [2, 3.42, 0.3], // Rosa's regulars: Customer Relationships
  [1.6, 2.18, 0.3], // Kwame's app: Channels
  [2.4, 2.18, 0.3], // Alex's posts: Channels
  [-2.5, 0.95, 0.3], // Milk waste: Cost Structure
];

/** Steps, in order, so later Steps keep what earlier ones added. */
const ORDER = [
  'the-whole-business-on-one-page',
  'customers-and-what-they-value',
  'what-it-takes-to-deliver',
  'revenue-costs-and-profit',
  'where-your-teams-work-shows-up',
];
const reached = (stepId: string | null, step: string) =>
  stepId !== null && ORDER.indexOf(stepId) >= ORDER.indexOf(step);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const canvas = reached(stepId, 'the-whole-business-on-one-page');
  const money = reached(stepId, 'revenue-costs-and-profit');
  const team = reached(stepId, 'where-your-teams-work-shows-up');

  const panelLit = (group: Group) =>
    highlight.has('canvas') ||
    (highlight.has('customers') && group === 'customers') ||
    (highlight.has('value') && group === 'value') ||
    (highlight.has('deliver') && group === 'deliver') ||
    (highlight.has('costs') && group === 'costs') ||
    (highlight.has('money') && (group === 'costs' || group === 'revenue'));

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The wall the canvas is drawn on */}
      <Block position={[0, 2.2, -0.2]} size={[10.4, 4.2, 0.1]} color={palette.floor} reducedMotion={reducedMotion} />

      {/* The nine boxes of the canvas */}
      {PANELS.map((panel) => (
        <Block
          key={panel.id}
          position={canvas ? panel.position : [panel.position[0], -panel.size[1], 0]}
          size={panel.size}
          color={COLOUR[panel.group]}
          highlighted={canvas && panelLit(panel.group)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Revenue, and costs with the thin slice of profit on top */}
      <Block
        position={[REVENUE_X, money ? REVENUE_H / 2 : -REVENUE_H, 0]}
        size={[BAR_W, REVENUE_H, BAR_W]}
        color={palette.yellow}
        highlighted={money && highlight.has('money')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[COSTS_X, money ? COSTS_H / 2 : -COSTS_H, 0]}
        size={[BAR_W, COSTS_H, BAR_W]}
        color={palette.orange}
        highlighted={money && highlight.has('money')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[COSTS_X, money ? COSTS_H + PROFIT_H / 2 : -1, 0]}
        size={[BAR_W, PROFIT_H, BAR_W]}
        color={palette.pink}
        highlighted={money && highlight.has('profit')}
        reducedMotion={reducedMotion}
      />

      {/* Where the team's work shows up */}
      {TEAM.map((position, i) => (
        <Block
          key={`team-${i}`}
          position={team ? position : [position[0], -0.5, position[2]]}
          size={[0.3, 0.3, 0.3]}
          color={palette.slate}
          highlighted={team && highlight.has('team')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
