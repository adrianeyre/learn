import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { contentValidation } from './src/integrations/content-validation';
import { cheatsheetPdf } from './src/integrations/cheatsheet-pdf';
import { remarkLesson } from './src/remark/remark-lesson';
import { SITE_URL } from './src/lib/site';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: SITE_URL,
  // Served from the root of the custom domain, so no `base` is needed (ADR 0001).
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    contentValidation(),
    react(),
    mdx(),
    sitemap({ filter: (page) => !page.includes('/404') }),
    // Last: prints each Cheatsheet page to its PDF once the site is built (ADR 0009).
    cheatsheetPdf(),
  ],
  markdown: {
    // Captioned code blocks with copy buttons, and Step metadata for Lesson pages.
    processor: unified({ remarkPlugins: [remarkLesson] }),
  },
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // Render pages on several CPU cores (all but one); the build's static generation is otherwise one page at a time.
  experimental: { parallelPrerender: true },
  vite: {
    // The Read Aloud voice worker (ADR 0016) is a module, so it can split out ONNX Runtime and eSpeak NG.
    worker: { format: 'es' },
    // Pre-bundling would move ONNX Runtime's WebAssembly away from where the worker asks for it.
    optimizeDeps: { exclude: ['onnxruntime-web', 'phonemizer'] },
  },
});
