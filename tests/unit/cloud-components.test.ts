import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { getContainerRenderer } from '@astrojs/react';
import { loadRenderers } from 'astro:container';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import CostCallout from '../../src/components/mdx/CostCallout.astro';
import CleanUpStep from '../../src/components/mdx/CleanUpStep.astro';

async function container() {
  const renderers = await loadRenderers([getContainerRenderer()]);
  return AstroContainer.create({ renderers });
}

describe('Cloud Lesson components', () => {
  it('the Cost Callout is labelled in text with an icon, not by colour alone', async () => {
    const html = await (
      await container()
    ).renderToString(CostCallout, {
      slots: { default: '<p>A small cluster costs about £0.10 an hour.</p>' },
    });
    expect(html).toContain('class="cost-callout"');
    expect(html).toMatch(/<aside[^>]*aria-labelledby="cost-callout-title"/);
    expect(html).toContain('Cost warning: this Lesson uses paid cloud resources');
    expect(html).toMatch(/aria-hidden="true">💷</);
    expect(html).toContain('A small cluster costs about £0.10 an hour.');
  });

  it('the Clean-up Step is a Step, marked in text', async () => {
    const html = await (
      await container()
    ).renderToString(CleanUpStep, {
      props: { id: 'clean-up', title: 'Clean up' },
      slots: { default: '<p>Delete the cluster.</p>' },
    });
    expect(html).toMatch(/<section[^>]*class="step step--clean-up"/);
    expect(html).toContain('data-step="clean-up"');
    expect(html).toContain('Clean-up Step');
    expect(html).toContain('Delete the cluster.');
  });

  it('renders the fixture used by the Cloud Lesson E2E test (axe and reflow)', async () => {
    const c = await container();
    const callout = await c.renderToString(CostCallout, {
      slots: { default: '<p>This Lesson creates a small cluster. It costs about £0.10 an hour while it runs.</p>' },
    });
    const cleanUp = await c.renderToString(CleanUpStep, {
      props: { id: 'clean-up', title: 'Clean up' },
      slots: { default: '<p>Delete the cluster so you stop paying for it.</p>' },
    });
    // Islands can't hydrate in the fixture; keep their server-rendered markup only. Island paths are absolute and
    // their ids come from them, so make both the same on every machine (a CI runner's checkout isn't yours).
    const root = fileURLToPath(new URL('../../', import.meta.url));
    const html = `${callout}\n${cleanUp}\n`
      .replace(/<script>[\s\S]*?<\/script>/g, '')
      .replaceAll(root, '/')
      .replace(/ uid="[^"]*"/g, ' uid="island"');
    await expect(html).toMatchFileSnapshot('../e2e/fixtures/cloud-components.html');
  });
});
