import type { AstroIntegration } from 'astro';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../lib/content/load';
import { formatError, splitBySeverity, validateContent } from '../lib/content/validate';

/**
 * Validates all content before Astro builds (PRD §13.1, ADR 0004).
 * `astro build` fails listing every broken rule; `astro dev` logs them.
 */
export function contentValidation(): AstroIntegration {
  return {
    name: 'learn:content-validation',
    hooks: {
      'astro:config:setup': async ({ config, command, logger }) => {
        const root = fileURLToPath(config.root);
        const { errors, warnings } = splitBySeverity(validateContent(await loadContent(root)));
        if (warnings.length > 0) {
          logger.warn(
            `Content validation found ${warnings.length} warning(s):\n${warnings.map((w) => `  - ${formatError(w)}`).join('\n')}`,
          );
        }
        if (errors.length === 0) {
          logger.info('All content is valid.');
          return;
        }
        const report = errors.map((e) => `  - ${formatError(e)}`).join('\n');
        const message = `Content validation found ${errors.length} problem(s):\n${report}`;
        if (command === 'build') throw new Error(message);
        logger.error(message);
      },
    },
  };
}
