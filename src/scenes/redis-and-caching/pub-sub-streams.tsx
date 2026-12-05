import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './pub-sub-streams.meta';

/**
 * Redis & Caching · Pub/Sub & Streams — a violet menu service and a pink Redis on a slate Docker platform, with three
 * teal listeners (screen, app, till) joined to Redis by a channel bar. Yellow messages reach the listeners, then are
 * lost when they switch off; a row of yellow stream entries builds up in front of Redis, two orange baristas share
 * them out, and a long slate Kafka log appears behind for comparison.
 */

const ORDER = [
  'telling-everyone',
  'publish-subscribe',
  'fire-and-forget',
  'streams',
  'consumer-groups',
  'pubsub-or-streams',
  'streams-and-kafka',
] as const;

type StepId = (typeof ORDER)[number];

function reached(stepId: string | null, step: StepId): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as StepId) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const LISTENERS = [-1.2, 0, 1.2];
const ENTRIES = [0, 1, 2];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const started = reached(stepId, 'telling-everyone');
  const listening = started && stepId !== 'fire-and-forget' && stepId !== 'streams' && stepId !== 'consumer-groups';
  const messages = stepId === 'publish-subscribe' || stepId === 'pubsub-or-streams';
  const stream = reached(stepId, 'streams');
  const group = stepId === 'consumer-groups';
  const kafka = stepId === 'streams-and-kafka';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Docker: the platform the café runs on */}
      <Block position={[0, 0.05, 0]} size={[10, 0.1, 5]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The menu service, which publishes and adds to the stream */}
      <Block
        position={[-3.5, started ? 0.6 : HIDDEN_Y, 0]}
        size={[1.6, 1, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('service')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2.05, started ? 0.3 : HIDDEN_Y, 0]}
        size={[1.3, 0.08, 0.08]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* Redis */}
      <Block
        position={[0, started ? 0.8 : HIDDEN_Y, 0]}
        size={[2.2, 1.4, 1.6]}
        color={palette.pink}
        highlighted={highlight.has('redis')}
        reducedMotion={reducedMotion}
      />

      {/* The orders:ready channel, out to the listeners */}
      <Block
        position={[2.1, started ? 0.3 : HIDDEN_Y, 0]}
        size={[2, 0.08, 0.08]}
        color={palette.teal}
        highlighted={highlight.has('channel')}
        reducedMotion={reducedMotion}
      />
      {LISTENERS.map((z, n) => (
        <Block
          key={`listener-${n}`}
          position={[3.6, listening ? 0.5 : HIDDEN_Y, z]}
          size={[0.9, 0.8, 0.9]}
          color={palette.teal}
          highlighted={highlight.has('listeners')}
          reducedMotion={reducedMotion}
        />
      ))}
      {LISTENERS.map((z, n) => (
        <Block
          key={`message-${n}`}
          position={[3.6, messages ? 1.15 : HIDDEN_Y, z]}
          size={[0.35, 0.35, 0.35]}
          color={palette.yellow}
          highlighted={highlight.has('messages')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The orders:events stream: entries kept in a row in front of Redis */}
      {ENTRIES.map((n) => (
        <Block
          key={`entry-${n}`}
          position={[-0.7 + n * 0.7, stream ? 0.35 : HIDDEN_Y, 1.5]}
          size={[0.55, 0.5, 0.55]}
          color={group && n === 0 ? palette.teal : palette.yellow}
          highlighted={highlight.has('entries')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Two baristas in the consumer group */}
      <Block
        position={[-0.7, group ? 0.45 : HIDDEN_Y, 2.4]}
        size={[0.6, 0.7, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('consumers')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, group ? 0.45 : HIDDEN_Y, 2.4]}
        size={[0.6, 0.7, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('consumers')}
        reducedMotion={reducedMotion}
      />

      {/* Kafka, for comparison: a much longer log across several brokers */}
      {[0, 1, 2].map((n) => (
        <Block
          key={`broker-${n}`}
          position={[-2.5 + n * 2.5, kafka ? 0.5 : HIDDEN_Y, -2]}
          size={[2.2, 0.8, 0.7]}
          color={palette.slate}
          highlighted={highlight.has('kafka')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
