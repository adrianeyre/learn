import About from './About.astro';
import Accessibility from './Accessibility.astro';
import Changelog from './Changelog.astro';
import Cookies from './Cookies.astro';
import Licences from './Licences.astro';
import Privacy from './Privacy.astro';
import Terms from './Terms.astro';
import type { SiteDocument } from '../../lib/documents';

/** Each site document's content, by slug (see `src/lib/documents.ts`). */
export const DOCUMENT_BODIES = {
  about: About,
  accessibility: Accessibility,
  privacy: Privacy,
  cookies: Cookies,
  terms: Terms,
  licences: Licences,
  changelog: Changelog,
} satisfies Record<SiteDocument['slug'], unknown>;
