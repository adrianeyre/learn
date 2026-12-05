/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    globals: true,
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      // Unit coverage of the logic layer (PRD §13: shuffle, scoring, Progress, content rules, Challenge logic).
      // Pages, components and Scenes are exercised end to end by Playwright instead.
      include: ['src/lib/**/*.ts', 'src/remark/**/*.ts'],
      reporter: ['text-summary', 'json-summary', 'html', 'lcov'],
      reportsDirectory: 'coverage',
    },
  },
});
