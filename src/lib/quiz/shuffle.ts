/**
 * Quiz randomisation (PRD §6.1, ADR 0007). Pure functions with an injectable
 * random source, so tests can be deterministic.
 */

/** Returns a float in [0, 1), like `Math.random`. */
export type Random = () => number;

/** A random integer in [0, max). */
function randomIndex(max: number, random: Random): number {
  // Guard against a source that returns exactly 1.
  return Math.min(max - 1, Math.floor(random() * max));
}

/** Unbiased Fisher–Yates shuffle. Returns a new array; the input is not changed. */
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, random);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Draws `count` different items at random, in random order (all of them if the pool is smaller). */
export function draw<T>(pool: readonly T[], count: number, random: Random = Math.random): T[] {
  return shuffle(pool, random).slice(0, Math.max(0, count));
}

/**
 * Draws `count` items spread as evenly as possible across several pools: each
 * pool gives ⌊count / pools⌋, and the remainder goes to randomly chosen pools
 * that still have items left. So every pool gives at least one where
 * `count ≥ pools`. Pools that run out are topped up from the others. The
 * result is shuffled, so items from one pool are not grouped together.
 */
export function drawEvenly<T>(pools: readonly (readonly T[])[], count: number, random: Random = Math.random): T[] {
  const shuffled = pools.map((pool) => shuffle(pool, random));
  const taken = shuffled.map(() => 0);
  let remaining = Math.min(
    Math.max(0, count),
    shuffled.reduce((sum, pool) => sum + pool.length, 0),
  );

  while (remaining > 0) {
    const open = shuffled.map((_, i) => i).filter((i) => taken[i]! < shuffled[i]!.length);
    // Give one to each open pool while there are enough to go round…
    if (remaining >= open.length) {
      for (const i of open) taken[i]! += 1;
      remaining -= open.length;
    } else {
      // …then share out the remainder at random.
      for (const i of shuffle(open, random).slice(0, remaining)) taken[i]! += 1;
      remaining = 0;
    }
  }

  return shuffle(
    shuffled.flatMap((pool, i) => pool.slice(0, taken[i])),
    random,
  );
}

/**
 * Shuffles Options, keeping any pinned-last Options ("All of the above") at
 * the end in their written order.
 */
export function shuffleOptions<T extends { pinnedLast?: boolean | undefined }>(
  options: readonly T[],
  random: Random = Math.random,
): T[] {
  const free = options.filter((o) => !o.pinnedLast);
  const pinned = options.filter((o) => o.pinnedLast);
  return [...shuffle(free, random), ...pinned];
}

/** A small seeded random source (mulberry32), for tests and reproducible draws. */
export function seededRandom(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
