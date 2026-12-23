# Changelog

## [1.0.4](https://github.com/adrianeyre/learn/compare/v1.0.3...v1.0.4) (2026-12-23)

### Bug Fixes

* **agents-practice:** read PRACTICE_MODEL_API_KEY, and correct the Course counts ([2db878c](https://github.com/adrianeyre/learn/commit/2db878cba1a5d901f69a46295e053172587f5f42))

## [1.0.3](https://github.com/adrianeyre/learn/compare/v1.0.2...v1.0.3) (2026-12-21)

### Bug Fixes

* **ci:** bump Playwright container image to v1.66.0 to match @playwright/test ([7f8f3f8](https://github.com/adrianeyre/learn/commit/7f8f3f82a842ec289a1eb3f094bae4a75d01cbaa))
* **ci:** pack macOS practice groups by their macOS timings ([141907d](https://github.com/adrianeyre/learn/commit/141907dc95c0dbc6f0f0c57ce3c98c2ae0a0ad64))
* **observability-practice:** check the latency objective is met, not that every order was fast ([0df463e](https://github.com/adrianeyre/learn/commit/0df463e84725e94d2a365654a8a9dc61e4d7f13e))
* **observability-practice:** make the oven busy-time test independent of runner speed ([c520adc](https://github.com/adrianeyre/learn/commit/c520adce083e324c518ba983c267181eca32b088))
* **practice:** leave the forced mocha deadlock test out of the macOS retry ([0f3fd84](https://github.com/adrianeyre/learn/commit/0f3fd840b8d7389ec260781e1b0573813b362492))
* **practice:** make the oven busy-time and LRU eviction checks deterministic ([a360ba0](https://github.com/adrianeyre/learn/commit/a360ba0fd4ed9212ba0b48abdf0e26d27b88fcc3))
* **practice:** match output with here-strings, not echo | grep -q, under pipefail ([f1fa22b](https://github.com/adrianeyre/learn/commit/f1fa22bef651b2df29a5902eb8f4406739e78f39))
* **practice:** stop two timing checks failing on slow macOS runners ([0f5e856](https://github.com/adrianeyre/learn/commit/0f5e85613643c68e0f4c21c0a65c53a92e1e4800))
* **rag-practice:** ignore the Python patch version when replaying Labs ([fff40c9](https://github.com/adrianeyre/learn/commit/fff40c93cdd708903277c7ead2f812cb81d13e3a))

## [1.0.2](https://github.com/adrianeyre/learn/compare/v1.0.1...v1.0.2) (2026-12-06)

### Bug Fixes

* **deploy:** give each attempt its own Pages artifact, so a failed deploy can be re-run ([6bc6de2](https://github.com/adrianeyre/learn/commit/6bc6de261fad26ff7e524e74f7c66791c905d3f5))

## [1.0.1](https://github.com/adrianeyre/learn/compare/v1.0.0...v1.0.1) (2026-12-06)

### Bug Fixes

* hydrate idle islands within 2s, so a busy Lesson still gets its Notes ([3c64382](https://github.com/adrianeyre/learn/commit/3c643826bb96a0e2c16c88a42f2df1a800d3babb))
* keep changelog headings in order, and steady the last CI failures ([379d353](https://github.com/adrianeyre/learn/commit/379d353ef2cf69e616a52048e6027b21429886e4))
* **read-aloud:** never auto-read the Step a Lesson opens on ([b85da26](https://github.com/adrianeyre/learn/commit/b85da26dcde59df742a43d82eab5e3512c1c2e7d)), references [#57](https://github.com/adrianeyre/learn/issues/57)

## 1.0.0 (2026-12-05)

### Bug Fixes

* **ci:** check only the lost orders at lesson-5-start on macOS, and give E2E shards 25 minutes ([b74382d](https://github.com/adrianeyre/learn/commit/b74382dbf056f1e0b70c2c1e1cc0d000de310de0))
* **ci:** fix the E2E and macOS failures the full CI run found ([1649259](https://github.com/adrianeyre/learn/commit/164925966718805adae7bdfcdbd2c58236df75ca))
* **ci:** get CI passing on macOS runners and in the E2E shards ([cf35c01](https://github.com/adrianeyre/learn/commit/cf35c01c5af894da754da2e83da4589a94f762fa))
* **ci:** steady the flaky E2E tests and run less after a merge ([fc6acd9](https://github.com/adrianeyre/learn/commit/fc6acd9edc25ecebf1e9a4665a1f3172e754ce58))
