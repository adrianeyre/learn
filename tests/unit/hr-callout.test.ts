import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { getContainerRenderer } from '@astrojs/react';
import { loadRenderers } from 'astro:container';
import { describe, expect, it } from 'vitest';
import HrCallout from '../../src/components/mdx/HrCallout.astro';
import { HR_CALLOUT_TEXT, HR_CALLOUT_TITLE } from '../../src/lib/content/hr-callout';

describe('HR Callout (ADR 0019)', () => {
  it('renders the fixed wording as a labelled note with an icon, not colour alone, and ignores any content', async () => {
    const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });
    const html = await container.renderToString(HrCallout, { slots: { default: '<p>Custom words</p>' } });
    expect(html).toMatch(/<aside[^>]*class="hr-callout"[^>]*aria-labelledby="hr-callout-title"/);
    expect(html).toContain(HR_CALLOUT_TITLE);
    expect(html).toContain(HR_CALLOUT_TEXT.replace("'", '&#39;'));
    expect(html).toMatch(/aria-hidden="true">🧭</);
    expect(html).not.toContain('Custom words');
    expect(HR_CALLOUT_TEXT).toMatch(/policies and on local law/);
    expect(HR_CALLOUT_TEXT).toMatch(/HR team/);
  });
});
