// eslint-plugin-jsx-a11y ships no type declarations.
declare module 'eslint-plugin-jsx-a11y' {
  import type { ESLint, Linter } from 'eslint';
  const plugin: ESLint.Plugin & {
    flatConfigs: { recommended: Linter.Config; strict: Linter.Config };
  };
  export default plugin;
}

// TypeScript 7 can't use Astro's language tools yet (see README), so give
// `.astro` imports in `.ts` files (e.g. component tests) a type.
declare module '*.astro' {
  import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
  const Component: AstroComponentFactory;
  export default Component;
}
