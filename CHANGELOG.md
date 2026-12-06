# Changelog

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
