import type { IconName } from './icons';
import { versionLabel } from './version';

/**
 * The site's documents: each opens in a modal from the footer and also has its own page
 * (`/<slug>/`), so it works without JavaScript, can be linked to and is found by search engines.
 */
export interface SiteDocument {
  slug: 'about' | 'accessibility' | 'privacy' | 'cookies' | 'terms' | 'licences' | 'changelog';
  /** The footer link's text. */
  label: string;
  /** The page's and the dialog's heading. */
  title: string;
  /** The page's meta description: unique, at most 160 characters. */
  description: string;
  icon: IconName;
}

/** When the documents were last reviewed, shown at the top of each. */
export const DOCUMENTS_UPDATED = new Date('2026-12-27T00:00:00Z');

export const SITE_DOCUMENTS: readonly SiteDocument[] = [
  {
    slug: 'about',
    label: 'About',
    title: 'About Learn',
    description:
      'What Learn is, how its Lessons, 3D Scenes, Challenges and Quizzes teach, and who makes it. Free, open source and ad-free.',
    icon: 'about',
  },
  {
    slug: 'accessibility',
    label: 'Accessibility',
    title: 'Accessibility statement',
    description:
      'How Learn meets WCAG 2.2 Level AA, what we know isn’t perfect yet, and how to tell us about a problem.',
    icon: 'accessibility',
  },
  {
    slug: 'privacy',
    label: 'Privacy',
    title: 'Privacy policy',
    description:
      'Learn collects no personal data and doesn’t track you. Your progress stays in your browser. YouTube videos load only if you play them.',
    icon: 'privacy',
  },
  {
    slug: 'cookies',
    label: 'Cookies',
    title: 'Cookie policy',
    description:
      'Learn sets no cookies. What it keeps in your browser’s storage and why, and what YouTube may store if you play a video.',
    icon: 'cookies',
  },
  {
    slug: 'terms',
    label: 'Terms',
    title: 'Terms of use',
    description:
      'The terms for using Learn: free for personal learning, provided as is, and what to know before running Lesson commands.',
    icon: 'terms',
  },
  {
    slug: 'licences',
    label: 'Licences',
    title: 'Licences and trademarks',
    description:
      'Learn’s code is MIT licensed and its Course content is CC BY-NC-SA 4.0. Product names are trademarks of their owners.',
    icon: 'licences',
  },
  {
    // Shown next to the copyright line rather than in the footer's links, as "Version: x.y.z".
    slug: 'changelog',
    label: versionLabel(),
    title: 'Changelog',
    description: 'Every release of Learn, newest first: the new Courses, features and fixes in each version.',
    icon: 'document',
  },
];

/** The documents listed in the footer's links; the changelog has its own place by the copyright line. */
export const FOOTER_LINK_DOCUMENTS = SITE_DOCUMENTS.filter((doc) => doc.slug !== 'changelog');

export const documentHref = (slug: SiteDocument['slug']) => `/${slug}/`;

export const formatDocumentDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
