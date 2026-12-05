import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './expiry-eviction.meta';

/**
 * Redis & Caching · Expiry & Eviction — a pink Redis server on a slate Docker platform, with a memory tray in front of
 * it and a glass wall at the back of the tray marking maxmemory. Yellow key blocks sit in the tray; teal timer blocks
 * on top of some keys shrink as their TTL counts down, one key vanishes when its timer runs out, and one loses its
 * timer (PERSIST). When the tray is full an orange write is held outside (noeviction); then the least used key is
 * lifted out so the write fits (LRU and LFU), while the violet menu key, read all the time, stays.
 */

const ORDER = [
  'why-expire',
  'expire-and-ttl',
  'changing-expiry',
  'how-expiry-works',
  'maxmemory',
  'eviction-policies',
  'lru-and-lfu',
  'choosing-ttl-and-policy',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const TRAY_Z = 1.3;
const SLOT_X = (slot: number): number => -3 + slot * 1.2;
const KEY_Y = 0.55;

/**
 * The tray's six slots: 0 the menu (always read), 1 the daily special, 2 the soup of the day (expires), 3–5 other
 * keys that fill the tray from the maxmemory Step on.
 */
function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const started = reached(stepId, 'why-expire');
  const ttlShown = reached(stepId, 'expire-and-ttl');
  const persisted = reached(stepId, 'changing-expiry');
  const soupGone = reached(stepId, 'how-expiry-works');
  const full = reached(stepId, 'maxmemory');
  const refused = stepId === 'maxmemory';
  const evicted = reached(stepId, 'lru-and-lfu');

  const keyShown = (slot: number): boolean => {
    if (!started) return false;
    if (slot === 0) return true;
    if (slot === 1) return ttlShown && !evicted;
    if (slot === 2) return ttlShown && (!soupGone || full); // the soup expires; another key takes its place later
    return full;
  };
  // The timer on top of each key, as a height: the menu's 60 s TTL, the special's 30 s (until PERSIST removes it).
  const timer = (slot: number): number => {
    if (slot === 0) return started ? (ttlShown ? 0.5 : 0.7) : 0;
    if (slot === 1) return ttlShown && !persisted ? 0.4 : 0;
    if (slot === 2) return ttlShown && !soupGone ? 0.15 : 0;
    return 0;
  };

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Docker: the platform the café runs on */}
      <Block position={[0, 0.05, 0]} size={[9, 0.1, 4.4]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The Redis server */}
      <Block
        position={[0, 0.8, -1.1]}
        size={[8, 1.4, 1.2]}
        color={palette.pink}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />

      {/* The memory tray, and the glass wall that marks maxmemory */}
      <Block
        position={[0, started ? 0.2 : HIDDEN_Y, TRAY_Z]}
        size={[7.4, 0.1, 1.6]}
        color={palette.floor}
        highlighted={highlight.has('tray')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, full ? 0.75 : HIDDEN_Y, TRAY_Z - 0.85]}
        size={[7.4, 1.1, 0.08]}
        color={palette.violet}
        opacity={0.35}
        highlighted={highlight.has('limit')}
        reducedMotion={reducedMotion}
      />

      {/* The keys */}
      {[0, 1, 2, 3, 4, 5].map((slot) => (
        <Block
          key={`key-${slot}`}
          position={[SLOT_X(slot), keyShown(slot) ? KEY_Y : HIDDEN_Y, TRAY_Z]}
          size={[0.8, 0.6, 0.8]}
          color={slot === 0 ? palette.violet : palette.yellow}
          highlighted={
            (slot === 0 && highlight.has('menu')) ||
            (slot === 1 && highlight.has('special')) ||
            (slot === 2 && highlight.has('soup')) ||
            (slot >= 3 && highlight.has('others'))
          }
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The timers: a teal block on a key that has an expiry, shorter as its TTL runs down */}
      {[0, 1, 2].map((slot) => {
        const height = timer(slot);
        return (
          <Block
            key={`timer-${slot}`}
            position={[SLOT_X(slot), height > 0 && keyShown(slot) ? 0.85 + height / 2 + 0.02 : HIDDEN_Y, TRAY_Z]}
            size={[0.4, Math.max(height, 0.1), 0.4]}
            color={palette.teal}
            highlighted={highlight.has('timers')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A new write: held outside while the tray is full (noeviction), then in the special's old slot */}
      <Block
        position={evicted ? [SLOT_X(1), KEY_Y, TRAY_Z] : [SLOT_X(1), refused ? 2.2 : HIDDEN_Y, TRAY_Z + 1.4]}
        size={[0.8, 0.6, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('write')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
