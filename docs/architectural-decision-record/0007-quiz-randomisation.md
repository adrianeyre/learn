---
status: accepted
date: 2026-12-02
---

# Quiz randomisation rules

On every Attempt a Quiz draws a random subset of Questions from the Question Pool(s), shuffles the Question order, and shuffles the Options within each Question using an unbiased Fisher–Yates shuffle, so the correct Option never sits in a predictable screen position. Options flagged as pinned-last ("All of the above", "None of the above") are excluded from the shuffle and always appear last, because shuffling them makes the Question read incorrectly.

## Consequences

- Lesson Quiz: 5 Questions from a pool of at least 8. Course Quiz: 15 Questions spread evenly across all Lessons, at least one per Lesson where possible.
- Randomisation happens client-side at the start of an Attempt; the shuffle takes an injectable random source so it can be tested deterministically.
- Because Questions and Option positions vary, Progress stores scores, never answers by position.
