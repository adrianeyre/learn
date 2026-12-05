import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './delivery-guarantees.meta';

/**
 * Kafka · Delivery Guarantees — three rows of till → Kafka log → kitchen show
 * an order lost (at most once), duplicated (at least once) and delivered once
 * (exactly once). The middle Steps zoom into one row for acks and retries,
 * sequence numbers, the committed offset and transaction markers.
 */

const TILL_X = -4;
const KITCHEN_X = 4;
const SLOT_XS = [-2, -1.2, -0.4, 0.4, 1.2, 2] as const;
const slotX = (slot: number) => SLOT_XS[slot] ?? 0;
const ROW_ZS = { atMostOnce: -2.6, atLeastOnce: 0, exactlyOnce: 2.6 } as const;
const CUBE = 0.5;
const CUBE_Y = 0.55;
const WHITE = '#ffffff';

type Lit = (id: string) => boolean;
type R = { reducedMotion: boolean };

/** One till → log → kitchen row. `orders` lists the slots holding an order. */
function Row({ z, orders, lit, rowId, r }: { z: number; orders: number[]; lit: Lit; rowId?: string; r: R }) {
  const rowLit = rowId !== undefined && lit(rowId);
  return (
    <>
      <Block position={[TILL_X, 0.5, z]} size={[1.2, 1, 1.2]} color={palette.orange} highlighted={rowLit} {...r} />
      <Block position={[0, 0.15, z]} size={[5.2, 0.3, 1]} color={palette.slate} highlighted={rowLit} {...r} />
      <Block position={[KITCHEN_X, 0.5, z]} size={[1.2, 1, 1.2]} color={palette.teal} highlighted={rowLit} {...r} />
      {orders.map((slot) => (
        <Block
          key={slot}
          position={[slotX(slot), CUBE_Y, z]}
          size={[CUBE, CUBE, CUBE]}
          color={palette.yellow}
          highlighted={rowLit}
          {...r}
        />
      ))}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const lit: Lit = (id) => highlight.has(id);
  const r = { reducedMotion };
  const z = ROW_ZS.atLeastOnce;
  const threeRows = stepId === 'what-can-go-wrong' || stepId === 'exactly-once';

  if (stepId === null || stepId === 'tidy-up') {
    return (
      <>
        <Lights />
        <Floor />
      </>
    );
  }

  return (
    <>
      <Lights />
      <Floor />
      {threeRows ? (
        <>
          {/* At most once: order 2 lost, only a faint outline left */}
          <Row z={ROW_ZS.atMostOnce} orders={[0, 2]} lit={lit} r={r} />
          <Block
            position={[slotX(1), CUBE_Y, ROW_ZS.atMostOnce]}
            size={[CUBE, CUBE, CUBE]}
            color={WHITE}
            opacity={0.25}
            highlighted={lit('lost-gap')}
            {...r}
          />
          {/* At least once: order 2 delivered twice, the copy stacked on top */}
          <Row z={ROW_ZS.atLeastOnce} orders={[0, 1, 2]} lit={lit} r={r} />
          <Block
            position={[slotX(1), CUBE_Y + CUBE + 0.05, ROW_ZS.atLeastOnce]}
            size={[CUBE, CUBE, CUBE]}
            color={palette.yellow}
            highlighted={lit('duplicate')}
            {...r}
          />
          {/* Exactly once: three orders, once each */}
          <Row z={ROW_ZS.exactlyOnce} orders={[0, 1, 2]} lit={lit} rowId="exactly-once-row" r={r} />
          {stepId === 'exactly-once' ? (
            <Block
              position={[KITCHEN_X + 1.3, 0.05, ROW_ZS.exactlyOnce]}
              size={[0.8, 0.08, 0.55]}
              color={WHITE}
              highlighted={lit('outside-kafka')}
              {...r}
            />
          ) : null}
        </>
      ) : null}

      {stepId === 'acks-and-retries' ? (
        <>
          <Row z={z} orders={[0, 1, 2]} lit={lit} r={r} />
          {/* Orders waiting in the till's memory while Kafka was away */}
          {[-4.4, -3.8, -3.2].map((x) => (
            <Block
              key={x}
              position={[x, 0.25, 1.05]}
              size={[CUBE, CUBE, CUBE]}
              color={palette.yellow}
              highlighted={lit('buffer')}
              {...r}
            />
          ))}
          {/* The ack, running back from the log to the till */}
          <Block
            position={[-2.2, 1.2, 0]}
            size={[3.6, 0.1, 0.1]}
            color={palette.pink}
            highlighted={lit('ack')}
            {...r}
          />
        </>
      ) : null}

      {stepId === 'idempotence' ? (
        <>
          <Row z={z} orders={[0, 1, 2, 3]} lit={lit} r={r} />
          {/* Sequence-number tags on each order */}
          {[0, 1, 2, 3].map((slot) => (
            <Block
              key={slot}
              position={[slotX(slot), CUBE_Y + CUBE / 2 + 0.03, z]}
              size={[0.35, 0.05, 0.35]}
              color={WHITE}
              highlighted={lit('sequence-tags')}
              {...r}
            />
          ))}
          {/* A retried copy, thrown away */}
          <Block
            position={[slotX(3), 1.6, z]}
            size={[CUBE, CUBE, CUBE]}
            color={palette.yellow}
            opacity={0.35}
            highlighted={lit('duplicate-copy')}
            {...r}
          />
        </>
      ) : null}

      {stepId === 'consumer-commits' ? (
        <>
          <Row z={z} orders={[0, 1, 2]} lit={lit} r={r} />
          {[3, 4, 5].map((slot) => (
            <Block
              key={slot}
              position={[slotX(slot), CUBE_Y, z]}
              size={[CUBE, CUBE, CUBE]}
              color={palette.yellow}
              highlighted={lit('re-read')}
              {...r}
            />
          ))}
          {/* The committed offset: a post between the third and fourth orders */}
          <Block
            position={[0, 0.8, z]}
            size={[0.08, 1.3, 1.1]}
            color={palette.violet}
            highlighted={lit('committed-offset')}
            {...r}
          />
        </>
      ) : null}

      {stepId === 'transactions' ? (
        <>
          <Row z={z} orders={[2]} lit={lit} r={r} />
          {/* Offset 0: the aborted order, see-through */}
          <Block
            position={[slotX(0), CUBE_Y, z]}
            size={[CUBE, CUBE, CUBE]}
            color={palette.yellow}
            opacity={0.3}
            highlighted={lit('aborted-order')}
            {...r}
          />
          {/* Offsets 1 and 3: the abort and commit markers */}
          {[1, 3].map((slot) => (
            <Block
              key={slot}
              position={[slotX(slot), 0.6, z]}
              size={[0.12, 0.6, 0.8]}
              color={WHITE}
              highlighted={lit('markers')}
              {...r}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
