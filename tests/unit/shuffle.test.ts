import { describe, expect, it } from 'vitest';
import { draw, drawEvenly, seededRandom, shuffle, shuffleOptions } from '../../src/lib/quiz/shuffle';

describe('shuffle (Fisher–Yates)', () => {
  it('is deterministic with an injected random source', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(shuffle(items, seededRandom(42))).toEqual(shuffle(items, seededRandom(42)));
    expect(shuffle(items, seededRandom(42))).not.toEqual(shuffle(items, seededRandom(7)));
  });

  it('keeps every item exactly once and does not change the input', () => {
    const items = ['a', 'b', 'c', 'd'];
    const result = shuffle(items, seededRandom(1));
    expect([...result].sort()).toEqual(items);
    expect(items).toEqual(['a', 'b', 'c', 'd']);
  });

  it('copes with a random source that returns exactly 1', () => {
    expect([...shuffle([1, 2, 3], () => 1)].sort()).toEqual([1, 2, 3]);
  });

  it('shows no positional bias (chi-squared over 60,000 shuffles)', () => {
    const n = 4;
    const runs = 60_000;
    const random = seededRandom(2026);
    // counts[item][position]
    const counts = Array.from({ length: n }, () => Array<number>(n).fill(0));
    for (let r = 0; r < runs; r++) {
      shuffle([0, 1, 2, 3], random).forEach((item, position) => counts[item]![position]!++);
    }
    const expected = runs / n;
    const chi = counts.flat().reduce((sum, observed) => sum + (observed - expected) ** 2 / expected, 0);
    // 9 degrees of freedom: p = 0.001 critical value is 27.88.
    expect(chi).toBeLessThan(27.88);
  });
});

describe('draw', () => {
  it('draws N different items', () => {
    const pool = Array.from({ length: 10 }, (_, i) => i);
    const drawn = draw(pool, 5, seededRandom(3));
    expect(drawn).toHaveLength(5);
    expect(new Set(drawn).size).toBe(5);
  });

  it('draws everything when the pool is small', () => {
    expect(draw([1, 2], 5, seededRandom(3))).toHaveLength(2);
  });

  it('gives different selections on different Attempts', () => {
    const pool = Array.from({ length: 10 }, (_, i) => i);
    const random = seededRandom(9);
    const attempts = new Set(Array.from({ length: 10 }, () => draw(pool, 5, random).join(',')));
    expect(attempts.size).toBeGreaterThan(1);
  });
});

describe('drawEvenly', () => {
  const pools = (sizes: number[]) => sizes.map((size, p) => Array.from({ length: size }, (_, i) => `${p}-${i}`));
  const perPool = (drawn: string[], count: number) =>
    Array.from({ length: count }, (_, p) => drawn.filter((d) => d.startsWith(`${p}-`)).length);

  it('takes at least one from every pool when N ≥ pool count', () => {
    for (let seed = 0; seed < 50; seed++) {
      const drawn = drawEvenly(pools([8, 8, 8, 8, 8, 8, 8, 8, 8, 8]), 15, seededRandom(seed));
      expect(drawn).toHaveLength(15);
      const counts = perPool(drawn, 10);
      expect(Math.min(...counts)).toBeGreaterThanOrEqual(1);
      expect(Math.max(...counts)).toBeLessThanOrEqual(2);
    }
  });

  it('spreads evenly with fewer pools than Questions', () => {
    const counts = perPool(drawEvenly(pools([8, 8, 8]), 15, seededRandom(1)), 3);
    expect(counts).toEqual([5, 5, 5]);
  });

  it('tops up from other pools when one runs out', () => {
    const drawn = drawEvenly(pools([8, 2]), 10, seededRandom(1));
    expect(drawn).toHaveLength(10);
    expect(perPool(drawn, 2)).toEqual([8, 2]);
  });

  it('never repeats an item and stops when every pool is empty', () => {
    const drawn = drawEvenly(pools([3, 3]), 15, seededRandom(4));
    expect(drawn).toHaveLength(6);
    expect(new Set(drawn).size).toBe(6);
  });

  it('works with a single pool (a one-Lesson Course)', () => {
    expect(drawEvenly(pools([8]), 15, seededRandom(4))).toHaveLength(8);
  });
});

describe('shuffleOptions', () => {
  const options = [{ text: 'A' }, { text: 'B' }, { text: 'C' }, { text: 'All of the above', pinnedLast: true }];

  it('always keeps pinned-last Options last', () => {
    const random = seededRandom(11);
    for (let i = 0; i < 200; i++) {
      expect(shuffleOptions(options, random).at(-1)?.text).toBe('All of the above');
    }
  });

  it('moves the other Options around', () => {
    const random = seededRandom(12);
    const firsts = new Set(Array.from({ length: 50 }, () => shuffleOptions(options, random)[0]?.text));
    expect(firsts).toEqual(new Set(['A', 'B', 'C']));
  });
});
