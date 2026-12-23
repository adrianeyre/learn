import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { expect, test } from './fixtures';
import { builtRoutes, expectNoAxeViolations, hydrated, sitemapPaths } from './helpers';
import type { Page } from '@playwright/test';
import { pathsFromOtherSubjects, suggestedPaths } from '../../src/lib/content/suggested-path';

const paths = sitemapPaths();
/** Every built page, including ones the sitemap leaves out such as /404.html (#64). */
const routes = builtRoutes();

/** Every Course file, so Subject and Suggested Path checks follow the content (#143). */
const courseFiles = readdirSync(join(process.cwd(), 'src', 'content', 'courses')).map((f) => ({
  id: f.replace(/\.ya?ml$/, ''),
  ...(parseYaml(readFileSync(join(process.cwd(), 'src', 'content', 'courses', f), 'utf8')) as {
    subject: string;
    title: string;
    order: number;
    topicTags: string[];
    released: boolean;
    recommendedCourses?: string[];
  }),
}));
const subjectIds = readdirSync(join(process.cwd(), 'src', 'content', 'subjects')).map((f) => f.replace(/\.ya?ml$/, ''));
const builtCourse = (id: string) => routes.includes(`/courses/${id}/`);
/** The Courses before SOLID Principles on its Suggested Paths: Clean Code → Object-Oriented Programming (PRD §10.41). */
const beforeSolid = () => [
  ...(builtCourse('clean-code') ? ['Clean Code'] : []),
  ...(builtCourse('oop') ? ['Object-Oriented Programming'] : []),
];

/** The Course titles on each Suggested Path on a Subject page, in order (PRD §5.2). */
async function pathTitles(page: Page): Promise<string[][]> {
  const lists = page.getByRole('list', { name: /^Suggested Path/ });
  await expect(lists.first()).toBeVisible();
  const titles: string[][] = [];
  for (const list of await lists.all()) titles.push(await list.getByRole('link').allTextContents());
  return titles;
}

test('every built page is checked: the sitemap plus pages it leaves out', () => {
  expect(routes).toEqual(expect.arrayContaining([...paths, '/404.html']));
  expect(routes.length).toBeGreaterThan(paths.length);
});

test('the sitemap lists every page on the production domain', () => {
  expect(paths).toEqual(
    expect.arrayContaining([
      '/',
      '/courses/docker/',
      '/courses/docker/why-containers/',
      '/courses/docker/quiz/',
      '/progress/',
      '/accessibility/',
      '/about/',
      '/privacy/',
      '/cookies/',
      '/terms/',
      '/licences/',
      '/learning-preferences/',
    ]),
  );
});

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme });
    for (const path of routes) {
      test(`${path} has no axe violations`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
        await expectNoAxeViolations(page);
      });
    }
  });
}

// The site has hundreds of pages, so read each one's HTML rather than loading it in the browser.
test('every page has a unique title and description', async ({ request }) => {
  test.slow();
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const title = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.trim() ?? '';
    const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? null;
    expect(title, path).toBeTruthy();
    expect(description, path).toBeTruthy();
    expect(titles.has(title), `duplicate title on ${path}`).toBe(false);
    expect(descriptions.has(description!), `duplicate description on ${path}`).toBe(false);
    titles.add(title);
    descriptions.add(description!);
  }
});

test('robots.txt points at the sitemap and Course pages have an OG image', async ({ page, request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://learn.adrianeyre.co.uk/sitemap-index.xml');
  await page.goto('/courses/docker/');
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(og).toBe('https://learn.adrianeyre.co.uk/og/docker.png');
  const image = await request.get('/og/docker.png');
  expect(image.headers()['content-type']).toContain('image/png');
});

// 320px is 1280px at 400% zoom (WCAG 1.4.10), and 640px is 1280px at 200% (#67).
for (const path of routes) {
  for (const width of [320, 640]) {
    test(`${path} reflows at ${width}px without horizontal scrolling`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test('home page shows Subjects with released Courses and Topic Tags', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('tab', { name: /^Technology/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { level: 3, name: 'Technology' })).toBeAttached();
  // A Course card is the list item with Topic Tags.
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Docker' }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' })).toContainText('Containers');
  // No Suggested Path here (ADR 0018); each card says what's good to learn first, from its Recommended Courses.
  await expect(page.getByRole('list', { name: /^Suggested Path/ })).toHaveCount(0);
  const kafka = page.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'Kafka', exact: true }) });
  // Recommended Courses may cross Subjects (PRD §10): Kafka also recommends Event-Driven Architecture once it's released.
  await expect(kafka).toContainText(
    builtCourse('event-driven-architecture')
      ? 'Good to learn Docker and Event-Driven Architecture first'
      : 'Good to learn Docker first',
  );
  await expect(card).not.toContainText('first');
  await card.getByRole('link', { name: 'Docker' }).click();
  await expect(page).toHaveURL(/\/courses\/docker\/$/);

  // The Subject page keeps the Suggested Paths. They start at Docker, which Kafka and Kubernetes Fundamentals both recommend; built from Recommended Courses.
  // Each Subject has its own Suggested Paths, built from its own released Courses. Paths that start in another Subject,
  // such as the one to LangGraph, come after them.
  const everyCourse = courseFiles
    .filter((c) => builtCourse(c.id))
    .map((c) => ({ ...c, recommendedCourses: c.recommendedCourses ?? [] }));
  const released = everyCourse.filter((c) => c.subject === 'technology').sort((a, b) => a.order - b.order);
  const expected = [...suggestedPaths(released), ...pathsFromOtherSubjects(released, everyCourse)].map((path) =>
    path.map((id) => everyCourse.find((c) => c.id === id)!.title),
  );
  expect(expected[0]![0]).toBe('Docker');
  await page.goto('/subjects/technology/');
  expect(await pathTitles(page)).toEqual(expected);
});

test('footer documents open in a modal dialog and return focus when closed', async ({ page }) => {
  // Six dialogs and an axe scan of the home page, which lists every Course: more than 30s on a busy CI runner.
  test.slow();
  await page.goto('/');
  const footer = page.getByRole('navigation', { name: 'Footer' });
  const github = footer.getByRole('link', { name: 'Source code on GitHub (opens in a new tab)' });
  await expect(github).toHaveAttribute('href', 'https://github.com/adrianeyre/learn');
  await expect(github).toHaveAttribute('target', '_blank');
  await expect(github).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(footer.getByRole('link', { name: 'Learning Preferences' })).toHaveAttribute(
    'href',
    '/learning-preferences/',
  );
  for (const [label, title, text] of [
    ['About', 'About Learn', 'Cheatsheets'],
    ['Accessibility', 'Accessibility statement', 'WCAG'],
    ['Privacy', 'Privacy policy', 'collects nothing about you'],
    ['Cookies', 'Cookie policy', 'learn:progress'],
    ['Terms', 'Terms of use', 'as is'],
    ['Licences', 'Licences and trademarks', 'CC BY-NC-SA 4.0'],
  ] as const) {
    const opener = footer.getByRole('button', { name: label, exact: true });
    await expect(opener).toHaveAttribute('aria-haspopup', 'dialog');
    await opener.click();
    const dialog = page.getByRole('dialog', { name: title });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(text);
    await expect(dialog.getByRole('button', { name: `Close ${title.toLowerCase()}` })).toBeFocused();
    await expect(dialog.getByRole('link', { name: 'Open as a page' })).toHaveAttribute(
      'href',
      `/${label.toLowerCase()}/`,
    );
    if (label === 'Licences') {
      await expect(dialog).toContainText('MIT Licence');
      await expect(dialog).toContainText('trademarks');
      await expectNoAxeViolations(page);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  }
  // The Close button closes it too.
  await footer.getByRole('button', { name: 'Privacy', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Privacy policy' })
    .getByRole('button', { name: 'Close', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('the footer shows the version from package.json, which opens the changelog', async ({ page }) => {
  // An axe scan of the home page, which lists every Course: more than 30s on a busy CI runner.
  test.slow();
  const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {
    version: string;
  };
  await page.goto('/');
  const opener = page.getByRole('contentinfo').getByRole('button', { name: `Version: ${version}`, exact: true });
  await expect(opener).toHaveAttribute('aria-haspopup', 'dialog');
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Changelog' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(`This is version ${version} of Learn`);
  await expect(dialog.getByRole('button', { name: 'Close changelog' })).toBeFocused();
  await expect(dialog.getByRole('link', { name: 'Open as a page' })).toHaveAttribute('href', '/changelog/');
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('without JavaScript, footer documents are links to their own pages', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const footer = page.getByRole('navigation', { name: 'Footer' });
  await expect(footer.getByRole('link', { name: 'Accessibility' })).toHaveAttribute('href', '/accessibility/');
  await footer.getByRole('link', { name: 'Privacy' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeVisible();
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: /^Version: \d+\.\d+\.\d+/ })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Changelog' })).toBeVisible();
  await context.close();
});

test('every page shares a title, description and image on social media', async ({ page, request }) => {
  await page.goto('/courses/docker/why-containers/');
  const meta = (selector: string) => page.locator(selector).getAttribute('content');
  expect(await meta('meta[property="og:title"]')).toBe('Why Containers? · Docker');
  expect(await meta('meta[name="twitter:title"]')).toBe('Why Containers? · Docker');
  expect(await meta('meta[property="og:description"]')).toBe(await meta('meta[name="description"]'));
  expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
  const image = await meta('meta[property="og:image"]');
  expect(image).toBe('https://learn.adrianeyre.co.uk/og/lessons/docker/why-containers.png');
  expect(await meta('meta[name="twitter:image"]')).toBe(image);
  expect(await meta('meta[property="og:image:alt"]')).toContain('Why Containers?');
  const png = await request.get('/og/lessons/docker/why-containers.png');
  expect(png.headers()['content-type']).toContain('image/png');

  // Structured data for search engines: the site, the page, its breadcrumbs and the Lesson.
  const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}') as {
    '@graph': { '@type': string }[];
  };
  expect(jsonLd['@graph'].map((node) => node['@type'])).toEqual(
    expect.arrayContaining(['WebSite', 'EducationalOrganization', 'WebPage', 'BreadcrumbList', 'LearningResource']),
  );
});

test('icons and the web app manifest are published for every platform', async ({ page, request }) => {
  await page.goto('/');
  for (const href of await page
    .locator('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="mask-icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')!))) {
    expect((await request.get(href)).ok(), href).toBe(true);
  }
  const manifest = (await (await request.get('/site.webmanifest')).json()) as {
    name: string;
    icons: { src: string; purpose: string }[];
  };
  expect(manifest.name).toContain('Learn');
  expect(manifest.icons.map((icon) => icon.purpose)).toEqual(expect.arrayContaining(['any', 'maskable']));
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok(), icon.src).toBe(true);
  expect((await request.get('/browserconfig.xml')).ok()).toBe(true);
});

test('theme is System by default, is chosen only in Settings with icons and names, and persists', async ({ page }) => {
  // Several page loads and reloads: give it room on a busy machine.
  test.slow();
  await page.goto('/');
  const html = page.locator('html');
  // The header has no theme button; Settings is the one place to choose.
  await expect(page.getByRole('button', { name: /^Theme/ })).toHaveCount(0);
  await expect(html).not.toHaveAttribute('data-theme');

  await hydrated(page, '.site-settings');
  await page.getByRole('button', { name: 'Settings' }).click();
  const theme = page.getByRole('region', { name: 'Settings' }).getByRole('group', { name: 'Theme' });
  await expect(theme.getByRole('radio', { name: 'System' })).toBeChecked();
  // Each choice shows its icon beside its name; the icon is not part of the radio's name.
  await expect(theme.locator('.segmented__option')).toHaveText(['🖥️System', '☀️Light', '🌙Dark']);

  await theme.getByRole('radio', { name: 'Light' }).check();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await theme.getByRole('radio', { name: 'Dark' }).check();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  // System goes back to following the device.
  await hydrated(page, '.site-settings');
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(theme.getByRole('radio', { name: 'Dark' })).toBeChecked();
  await theme.getByRole('radio', { name: 'System' }).check();
  await expect(html).not.toHaveAttribute('data-theme');
});

for (const width of [320, 768, 1600]) {
  test(`header puts the brand at the far left and Settings at the far right at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const brand = (await page.locator('.site-header .brand').boundingBox())!;
    const settings = (await page.getByRole('button', { name: 'Settings' }).boundingBox())!;
    // Within the header's slim edge (1.5rem) of the window, not the content column.
    expect(brand.x).toBeLessThanOrEqual(24);
    expect(width - (settings.x + settings.width)).toBeLessThanOrEqual(24);
    // Same row: Settings never wraps beneath the links.
    expect(Math.abs(brand.y + brand.height / 2 - (settings.y + settings.height / 2))).toBeLessThan(8);
  });
}

// Subjects (#143, PRD §5.9): a page per Subject with a released Course, and breadcrumbs from metadata.
test('only Subjects with a released Course have a page, and Course URLs have no Subject segment', () => {
  for (const subject of subjectIds) {
    const hasCourse = courseFiles.some((c) => c.subject === subject && builtCourse(c.id));
    expect(routes.includes(`/subjects/${subject}/`), subject).toBe(hasCourse);
    expect(paths.includes(`/subjects/${subject}/`), subject).toBe(hasCourse);
  }
  for (const route of routes.filter((r) => r.startsWith('/courses/'))) {
    expect(
      subjectIds.some((s) => route.split('/').includes(s)),
      route,
    ).toBe(false);
  }
});

test('the Technology Subject page lists its released Courses and their Topic Tags', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'All Technology Courses and Topic Tags' }).click();
  await expect(page).toHaveURL(/\/subjects\/technology\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Technology' })).toBeVisible();
  const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(crumbs.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Technology');

  const tags = page.getByRole('list', { name: 'Topic Tags' }).first();
  for (const course of courseFiles.filter((c) => c.subject === 'technology')) {
    const link = page.locator(`.card-grid a[href="/courses/${course.id}/"]`);
    if (builtCourse(course.id)) {
      await expect(link).toBeVisible();
      for (const tag of course.topicTags) await expect(tags.getByText(tag, { exact: true })).toBeVisible();
    } else {
      await expect(link).toHaveCount(0);
    }
  }
  await expectNoAxeViolations(page);
});

// Development Fundamentals (#163, PRD §5.9): the second Subject, added as content only.
test('Development Fundamentals follows Technology, with its own page and breadcrumbs', async ({ page }) => {
  test.skip(!builtCourse('solid'), 'no Development Fundamentals Course is released yet');
  await page.goto('/');
  const headings = await page.locator('#courses h3').allTextContents();
  expect(headings.indexOf('Technology')).toBeLessThan(headings.indexOf('Development Fundamentals'));
  await page.getByRole('tab', { name: /^Development Fundamentals/ }).click();
  const section = page.getByRole('tabpanel', { name: 'Development Fundamentals', exact: true });
  await expect(section.getByRole('link', { name: 'SOLID Principles', exact: true }).first()).toBeVisible();
  // Courses from one Subject never appear in another's section.
  await expect(
    page.locator('#courses-technology').getByRole('link', { name: 'SOLID Principles', includeHidden: true }),
  ).toHaveCount(0);

  await section.getByRole('link', { name: 'All Development Fundamentals Courses and Topic Tags' }).click();
  await expect(page).toHaveURL(/\/subjects\/development-fundamentals\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Development Fundamentals' })).toBeVisible();
  await expect(
    page.getByRole('list', { name: 'Topic Tags' }).first().getByText('Software Design', { exact: true }),
  ).toBeVisible();
  await expect(page.locator('.card-grid a[href="/courses/solid/"]')).toBeVisible();
  await expect(page.locator('.card-grid a[href="/courses/docker/"]')).toHaveCount(0);
  await expectNoAxeViolations(page);

  const hrefs: Record<string, string> = {
    Home: '/',
    'Development Fundamentals': '/subjects/development-fundamentals/',
    'SOLID Principles': '/courses/solid/',
  };
  for (const { path, trail, current } of [
    { path: '/courses/solid/', trail: ['Home', 'Development Fundamentals'], current: 'SOLID Principles' },
    {
      path: '/courses/solid/open-closed/',
      trail: ['Home', 'Development Fundamentals', 'SOLID Principles'],
      current: 'Open/Closed',
    },
  ]) {
    await page.goto(path);
    const nav = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(nav.getByRole('link')).toHaveText(trail);
    for (const label of trail)
      await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', hrefs[label]!);
    await expect(nav.locator('[aria-current="page"]')).toHaveText(current);
  }
});

// Leadership & Management (#201, PRD §5.9): the third Subject, with optional Terminal Labs (ADR 0019).
test('Leadership & Management comes third, with its own page listing Becoming a Manager', async ({ page }) => {
  test.skip(!builtCourse('becoming-a-manager'), 'no Leadership & Management Course is released yet');
  await page.goto('/');
  const headings = await page.locator('#courses h3').allTextContents();
  expect(
    headings.filter((h) => ['Technology', 'Development Fundamentals', 'Leadership & Management'].includes(h)),
  ).toEqual(['Technology', 'Development Fundamentals', 'Leadership & Management']);
  await page.getByRole('tab', { name: /^Leadership & Management/ }).click();
  const section = page.getByRole('tabpanel', { name: 'Leadership & Management', exact: true });
  await expect(section.getByRole('link', { name: 'Becoming a Manager', exact: true }).first()).toBeVisible();
  // A Course without Terminal Labs isn't listed with a count of 0 Labs.
  // The breakdown sits in a closed <details>, so it's found by its label rather than its (hidden) role.
  await expect(page.locator('ul[aria-label="Terminal Labs in each Course"]')).not.toContainText('Becoming a Manager');

  await section.getByRole('link', { name: 'All Leadership & Management Courses and Topic Tags' }).click();
  await expect(page).toHaveURL(/\/subjects\/leadership-and-management\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Leadership & Management' })).toBeVisible();
  for (const tag of ['People Management', 'Communication']) {
    await expect(page.getByRole('list', { name: 'Topic Tags' }).first().getByText(tag, { exact: true })).toBeVisible();
  }
  await expect(page.locator('.card-grid a[href="/courses/becoming-a-manager/"]')).toBeVisible();
  await expect(page.locator('.card-grid a[href="/courses/solid/"]')).toHaveCount(0);
  await expectNoAxeViolations(page);

  await page.goto('/courses/becoming-a-manager/from-doer-to-manager/');
  const nav = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(nav.getByRole('link')).toHaveText(['Home', 'Leadership & Management', 'Becoming a Manager']);
  await expect(nav.locator('[aria-current="page"]')).toHaveText('From Doer to Manager');
});

// Mentoring & Growing People (#273, PRD §10.13): the second Leadership & Management Course recommends Becoming a Manager.
test('Leadership & Management has a Suggested Path from Becoming a Manager to Mentoring & Growing People', async ({
  page,
}) => {
  test.skip(
    !builtCourse('becoming-a-manager') || !builtCourse('mentoring-and-growing-people'),
    'both Leadership & Management Courses must be in this build',
  );
  await page.goto('/subjects/leadership-and-management/');
  // Leading Leaders (#911) may continue this path, so check how it starts.
  expect(
    (await pathTitles(page)).some(
      ([first, second]) => first === 'Becoming a Manager' && second === 'Mentoring & Growing People',
    ),
  ).toBe(true);
  await expect(
    page.getByRole('list', { name: 'Topic Tags' }).first().getByText('Career Development', { exact: true }),
  ).toBeVisible();
  await expectNoAxeViolations(page);

  // On the home page the Course card says what's good to learn first, as there's no Suggested Path there (ADR 0018).
  // Its card is in the Leadership & Management tab.
  await page.goto('/');
  await page.getByRole('tab', { name: /^Leadership & Management/ }).click();
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Mentoring & Growing People', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card).toContainText('Good to learn Becoming a Manager first');
});

// Leadership & Management Courses 13–20 (#353, PRD §10): every one but Running Great Meetings has a Suggested Path from
// Becoming a Manager, through Difficult Conversations for Managing Performance and Leading Through Change.
const moreLeadership = [
  { id: 'difficult-conversations', title: 'Difficult Conversations', first: 'Becoming a Manager' },
  {
    id: 'managing-performance',
    title: 'Managing Performance',
    first: 'Becoming a Manager and Difficult Conversations',
  },
  { id: 'hiring-and-onboarding', title: 'Hiring & Onboarding', first: 'Becoming a Manager' },
  { id: 'running-great-meetings', title: 'Running Great Meetings', first: null },
  { id: 'building-high-performing-teams', title: 'Building High-Performing Teams', first: 'Becoming a Manager' },
  {
    id: 'leading-through-change',
    title: 'Leading Through Change',
    first: 'Becoming a Manager and Difficult Conversations',
  },
  {
    id: 'influencing-and-stakeholder-management',
    title: 'Influencing & Stakeholder Management',
    first: 'Becoming a Manager',
  },
  { id: 'wellbeing-and-resilience', title: 'Wellbeing & Resilience', first: 'Becoming a Manager' },
  // Communicating Clearly (#866, PRD §10.47) comes after the two starter Courses and recommends Becoming a Manager.
  { id: 'communicating-clearly', title: 'Communicating Clearly', first: 'Becoming a Manager' },
  // Making Good Decisions (#830, PRD §10.45).
  { id: 'making-good-decisions', title: 'Making Good Decisions', first: 'Becoming a Manager' },
  // Planning & Delivering Work (#845, PRD §10.46) comes after Building High-Performing Teams and recommends Becoming a Manager.
  { id: 'planning-and-delivering-work', title: 'Planning & Delivering Work', first: 'Becoming a Manager' },
  // Setting Direction (#881, PRD §10.48) comes after Building High-Performing Teams and recommends it and Making Good Decisions.
  {
    id: 'setting-direction',
    title: 'Setting Direction',
    first: 'Making Good Decisions and Building High-Performing Teams',
  },
  // Money & Metrics for Managers (#896, PRD §10.49) comes after Planning & Delivering Work and recommends it.
  { id: 'money-and-metrics-for-managers', title: 'Money & Metrics for Managers', first: 'Planning & Delivering Work' },
  // Leading Leaders (#911, PRD §10.50) comes last and recommends Becoming a Manager and Mentoring & Growing People.
  {
    id: 'leading-leaders',
    title: 'Leading Leaders',
    first: 'Becoming a Manager and Mentoring & Growing People',
  },
];

test('Leadership & Management lists all sixteen Courses, with a Suggested Path to each of Courses 13–20, Making Good Decisions, Planning & Delivering Work, Setting Direction, Money & Metrics for Managers, Leading Leaders and Communicating Clearly (#353, #830, #845, #881, #896, #911, #866)', async ({
  page,
}) => {
  const ids = ['becoming-a-manager', 'mentoring-and-growing-people', ...moreLeadership.map((c) => c.id)];
  test.skip(!ids.every(builtCourse), 'all sixteen Leadership & Management Courses must be in this build');
  await page.goto('/subjects/leadership-and-management/');
  await expect(page.getByRole('heading', { level: 2, name: '16 Courses' })).toBeVisible();
  for (const id of ids) await expect(page.locator(`.card-grid a[href="/courses/${id}/"]`).first()).toBeVisible();
  for (const tag of [
    'People Management',
    'Communication',
    'Career Development',
    'Hiring',
    'Teamwork',
    'Change',
    'Wellbeing',
    'Decision Making',
    'Delivery',
    'Strategy',
    'Business',
  ]) {
    await expect(page.getByRole('list', { name: 'Topic Tags' }).first().getByText(tag, { exact: true })).toBeVisible();
  }
  const paths = await pathTitles(page);
  expect(paths).toEqual(
    expect.arrayContaining([
      ['Becoming a Manager', 'Difficult Conversations', 'Leading Through Change'],
      ['Becoming a Manager', 'Difficult Conversations', 'Managing Performance'],
      ['Becoming a Manager', 'Building High-Performing Teams', 'Setting Direction'],
      ['Becoming a Manager', 'Hiring & Onboarding'],
      ['Becoming a Manager', 'Influencing & Stakeholder Management'],
      ['Becoming a Manager', 'Wellbeing & Resilience'],
      ['Becoming a Manager', 'Making Good Decisions', 'Setting Direction'],
      ['Becoming a Manager', 'Communicating Clearly'],
      ['Becoming a Manager', 'Planning & Delivering Work', 'Money & Metrics for Managers'],
      // Leading Leaders recommends both, so it extends Becoming a Manager → Mentoring & Growing People.
      ['Becoming a Manager', 'Mentoring & Growing People', 'Leading Leaders'],
    ]),
  );
  expect(paths.flat()).not.toContain('Running Great Meetings');
  // Running Great Meetings needs nothing first, so it is a Course to start with on its own.
  await expect(page.getByRole('list', { name: 'Courses to start with' }).getByRole('link')).toHaveText([
    'Running Great Meetings',
  ]);
  await expectNoAxeViolations(page);

  // On the home page each card, in the Leadership & Management tab, says what's good to learn first (ADR 0018).
  await page.goto('/');
  await page.getByRole('tab', { name: /^Leadership & Management/ }).click();
  for (const course of moreLeadership) {
    const card = page
      .getByRole('listitem')
      .filter({ has: page.getByRole('link', { name: course.title, exact: true }) })
      .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
    if (course.first) await expect(card).toContainText(`Good to learn ${course.first} first`);
    else await expect(card).not.toContainText('first');
  }
});

test('the SOLID Course Overview links to the Practice Repository instructions', async ({ page }) => {
  test.skip(!builtCourse('solid'), 'the SOLID Principles Course is not released');
  await page.goto('/courses/solid/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/solid-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/solid-practice/setup.sh');
});

test('the Event-Driven Architecture Course is under Development Fundamentals and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('event-driven-architecture'), 'the Event-Driven Architecture Course is not released');
  await page.goto('/subjects/development-fundamentals/');
  await expect(page.locator('.card-grid a[href="/courses/event-driven-architecture/"]')).toBeVisible();
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Event-Driven Architecture', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' })).toHaveText('Architecture');

  await page.goto('/courses/event-driven-architecture/');
  const nav = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(nav.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/eda-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/eda-practice/setup.sh');
});

test('The Command Line Course is under Technology and links to its Practice Repository', async ({ page }) => {
  test.skip(!builtCourse('command-line'), 'The Command Line Course is not released');
  await page.goto('/courses/command-line/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/cli-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/cli-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Technology']);

  // It recommends nothing, so its card on the home page doesn't say what's good to learn first (#302).
  await page.goto('/');
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'The Command Line', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' })).toHaveText('Command Line');
  // Its summary says "your first shell script", so look for the note itself rather than the word "first".
  await expect(card).not.toContainText('Good to learn');
});

test('Bash Scripting is under Technology, follows The Command Line and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('bash-scripting'), 'the Bash Scripting Course is not released');
  await page.goto('/courses/bash-scripting/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/bash-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/bash-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Technology']);

  // It recommends The Command Line (#800, PRD §10.43): its card says so, and the Subject page draws
  // The Command Line → Bash Scripting.
  await page.goto('/');
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Bash Scripting', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' }).getByRole('listitem')).toHaveText([
    'Command Line',
    'Automation',
  ]);
  await expect(card).toContainText('Good to learn The Command Line first');
  await page.goto('/subjects/technology/');
  expect(await pathTitles(page)).toContainEqual(['The Command Line', 'Bash Scripting']);
});

test('Networking for Developers is under Technology, links to its Practice Repository and follows The Command Line', async ({
  page,
}) => {
  test.skip(!builtCourse('networking-for-developers'), 'Networking for Developers is not released');
  await page.goto('/courses/networking-for-developers/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/networking-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/networking-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Technology']);

  // It recommends The Command Line (PRD §10.23), so the Technology Subject gains the Suggested Path The Command Line → Networking for Developers.
  await page.goto('/subjects/technology/');
  expect(await pathTitles(page)).toContainEqual(['The Command Line', 'Networking for Developers']);
});

test('the Domain-Driven Design Course links to its Practice Repository and sits between SOLID and EDA on the Suggested Path', async ({
  page,
}) => {
  test.skip(!builtCourse('ddd'), 'the Domain-Driven Design Course is not released');
  await page.goto('/courses/ddd/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/ddd-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/ddd-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);

  // DDD recommends SOLID, and EDA recommends DDD (#254), so one of the Subject's Suggested Paths is SOLID → DDD → EDA.
  await page.goto('/subjects/development-fundamentals/');
  // SOLID Principles itself follows Clean Code once Clean Code is released.
  expect(await pathTitles(page)).toContainEqual([
    ...beforeSolid(),
    'SOLID Principles',
    'Domain-Driven Design',
    'Event-Driven Architecture',
  ]);
});

test('the API Design Course is under Development Fundamentals and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('api-design'), 'the API Design Course is not released');
  await page.goto('/courses/api-design/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/api-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/api-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);
});

test('Software Architecture Styles is under Development Fundamentals, links to its Practice Repository and follows Domain-Driven Design', async ({
  page,
}) => {
  test.skip(!builtCourse('software-architecture-styles'), 'the Software Architecture Styles Course is not released');
  await page.goto('/courses/software-architecture-styles/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/architecture-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/architecture-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);

  // It recommends Domain-Driven Design (PRD §10.40), so the Subject gains SOLID → DDD → Software Architecture Styles,
  // alongside SOLID → DDD → Event-Driven Architecture. SOLID Principles itself follows Clean Code once it is released.
  await page.goto('/subjects/development-fundamentals/');
  const paths = await pathTitles(page);
  const start = [...beforeSolid(), 'SOLID Principles', 'Domain-Driven Design'];
  expect(paths).toContainEqual([...start, 'Software Architecture Styles']);
  expect(paths).toContainEqual([...start, 'Event-Driven Architecture']);
});

test('the Terraform Course is under Technology, extends Docker and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('terraform'), 'the Terraform Course is not released');
  await page.goto('/courses/terraform/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/terraform-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/terraform-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Technology']);

  // Terraform recommends Docker (#590): its card says so, and the Subject page draws Docker → Terraform.
  await page.goto('/');
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Terraform', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' }).getByRole('listitem')).toHaveText([
    'DevOps',
    'Infrastructure as Code',
  ]);
  await expect(card).toContainText('Good to learn Docker first');
  await page.goto('/subjects/technology/');
  const paths = await pathTitles(page);
  // AWS CDK in TypeScript recommends Terraform, so once it's released the path goes on to it.
  expect(paths).toContainEqual(
    builtCourse('aws-cdk') ? ['Docker', 'Terraform', 'AWS CDK in TypeScript'] : ['Docker', 'Terraform'],
  );
});

test('the AWS CDK in TypeScript Course is under Technology, extends Terraform and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('aws-cdk'), 'the AWS CDK in TypeScript Course is not released');
  await page.goto('/courses/aws-cdk/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/cdk-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/cdk-practice/setup.sh');
  await expect(overview).toContainText('Only two Lessons');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Technology']);

  // AWS CDK in TypeScript recommends Terraform (#771): its card says so, and the Subject page draws
  // Docker → Terraform → AWS CDK in TypeScript.
  await page.goto('/');
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'AWS CDK in TypeScript', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' }).getByRole('listitem')).toHaveText([
    'Infrastructure as Code',
    'Cloud',
    'DevOps',
  ]);
  await expect(card).toContainText('Good to learn Terraform first');
  await page.goto('/subjects/technology/');
  expect(await pathTitles(page)).toContainEqual(['Docker', 'Terraform', 'AWS CDK in TypeScript']);
});

test('HTTP & curl is under Technology and links to the Sample App instructions', async ({ page }) => {
  test.skip(!builtCourse('http-and-curl'), 'HTTP & curl is not released');
  await page.goto('/courses/http-and-curl/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'Sample App instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/sample-app#http--curl',
  );
  await expect(overview).toContainText('docker compose -f compose.http.yaml up');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Technology']);
});

test('Data Structures & Algorithms is under Development Fundamentals and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('data-structures-and-algorithms'), 'Data Structures & Algorithms is not released');
  await page.goto('/courses/data-structures-and-algorithms/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/dsa-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/dsa-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);
});

test('Databases & Data Modelling is under Development Fundamentals and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('databases-and-data-modelling'), 'Databases & Data Modelling is not released');
  await page.goto('/courses/databases-and-data-modelling/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/db-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/db-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);
});

test('Debugging & Troubleshooting is under Development Fundamentals and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('debugging-and-troubleshooting'), 'Debugging & Troubleshooting is not released');
  await page.goto('/courses/debugging-and-troubleshooting/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/debug-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/debug-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);
});

test('Clean Code is under Development Fundamentals and links to its Practice Repository', async ({ page }) => {
  test.skip(!builtCourse('clean-code'), 'Clean Code is not released');
  await page.goto('/courses/clean-code/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/clean-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/clean-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);

  // SOLID Principles' paths start at Clean Code (PRD §10.30), now through Object-Oriented Programming (PRD §10.41).
  await page.goto('/subjects/development-fundamentals/');
  expect(await pathTitles(page)).toContainEqual([...beforeSolid(), 'SOLID Principles', 'Design Patterns']);
});

test('Object-Oriented Programming is under Development Fundamentals, links to its Practice Repository and sits between Clean Code and SOLID Principles', async ({
  page,
}) => {
  test.skip(!builtCourse('oop'), 'Object-Oriented Programming is not released');
  await page.goto('/courses/oop/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/oop-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/oop-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);

  // It recommends Clean Code, and SOLID Principles recommends it (#747), so its card says so and the Subject's
  // paths run Clean Code → Object-Oriented Programming → SOLID Principles → Design Patterns or Domain-Driven Design.
  await page.goto('/');
  await page.getByRole('tab', { name: /^Development Fundamentals/ }).click();
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Object-Oriented Programming', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' })).toHaveText('Software Design');
  await expect(card).toContainText('Good to learn Clean Code first');
  await page.goto('/subjects/development-fundamentals/');
  const paths = await pathTitles(page);
  expect(paths).toContainEqual(['Clean Code', 'Object-Oriented Programming', 'SOLID Principles', 'Design Patterns']);
  expect(paths).toContainEqual([
    'Clean Code',
    'Object-Oriented Programming',
    'SOLID Principles',
    'Domain-Driven Design',
    'Event-Driven Architecture',
  ]);
});

test('SQL & PostgreSQL is under Technology and links to its Practice Repository', async ({ page }) => {
  test.skip(!builtCourse('sql-and-postgresql'), 'SQL & PostgreSQL is not released');
  await page.goto('/courses/sql-and-postgresql/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/sql-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/sql-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Technology']);

  // SQL & PostgreSQL recommends Docker (PRD §10.31): its card says so, and the Subject page draws Docker → SQL & PostgreSQL.
  await page.goto('/');
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'SQL & PostgreSQL', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' })).toHaveText('Databases');
  await expect(card).toContainText('Good to learn Docker first');
  await page.goto('/subjects/technology/');
  expect(await pathTitles(page)).toContainEqual(['Docker', 'SQL & PostgreSQL']);
});

test('the Observability Course is under Development Fundamentals and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('observability'), 'the Observability Course is not released');
  await page.goto('/courses/observability/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/observability-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/observability-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);

  // Observability recommends Debugging & Troubleshooting (PRD §10.33), so the Subject draws that Suggested Path.
  await page.goto('/subjects/development-fundamentals/');
  expect(await pathTitles(page)).toContainEqual(['Debugging & Troubleshooting', 'Observability']);
});

test('the AI Agents & Tool Use Course is under Development Fundamentals and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('ai-agents-and-tool-use'), 'the AI Agents & Tool Use Course is not released');
  await page.goto('/courses/ai-agents-and-tool-use/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/agents-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/agents-practice/setup.sh');
  await expect(overview).toContainText('Practice Model');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);
});

test('the LangGraph Course is under Technology, links to its Practice Repository and has a Suggested Path that starts in Development Fundamentals', async ({
  page,
}) => {
  test.skip(!builtCourse('langgraph'), 'the LangGraph Course is not released');
  await page.goto('/courses/langgraph/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/langgraph-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/langgraph-practice/setup.sh');
  await expect(overview).toContainText('No Lesson needs an AI provider, an account or an API key.');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Technology']);

  await page.goto('/');
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'LangGraph', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' }).getByRole('listitem')).toHaveText(['AI', 'Architecture']);
  await expect(card).toContainText('Good to learn AI Agents & Tool Use first');

  // Its path starts with the AI Courses, which are in another Subject (PRD §5.2).
  await page.goto('/subjects/technology/');
  expect(await pathTitles(page)).toContainEqual([
    'How LLMs Work',
    'Building with LLMs',
    'AI Agents & Tool Use',
    'LangGraph',
  ]);
});

test('the Secure Coding Course is under Development Fundamentals and links to its Practice Repository', async ({
  page,
}) => {
  test.skip(!builtCourse('secure-coding'), 'the Secure Coding Course is not released');
  await page.goto('/courses/secure-coding/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/secure-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/secure-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);
});

test('the Test-Driven Development Course Overview links to the Practice Repository instructions', async ({ page }) => {
  test.skip(!builtCourse('tdd'), 'the Test-Driven Development Course is not released');
  await page.goto('/courses/tdd/');
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/tdd-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/tdd-practice/setup.sh');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);
});

test('the Design Patterns Course follows SOLID Principles and links to its Practice Repository', async ({ page }) => {
  test.skip(!builtCourse('design-patterns'), 'the Design Patterns Course is not released');
  // Its card says what's good to learn first, and the Subject page draws SOLID Principles → Design Patterns (PRD §10).
  await page.goto('/');
  await page.getByRole('tab', { name: /^Development Fundamentals/ }).click();
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Design Patterns', exact: true }) })
    .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
  await expect(card.getByRole('list', { name: 'Topic Tags' })).toHaveText('Software Design');
  await expect(card).toContainText('Good to learn SOLID Principles first');
  await page.goto('/subjects/development-fundamentals/');
  expect(await pathTitles(page)).toContainEqual([...beforeSolid(), 'SOLID Principles', 'Design Patterns']);

  await page.goto('/courses/design-patterns/');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Development Fundamentals']);
  const overview = page.getByRole('region', { name: 'About this Course' });
  await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
    'href',
    'https://github.com/adrianeyre/learn/tree/main/src/practice/patterns-practice',
  );
  await expect(overview).toContainText('bash learn/src/practice/patterns-practice/setup.sh');
});

test('Course, Lesson, Quiz and Cheatsheet pages have Subject breadcrumbs in a nav landmark', async ({ page }) => {
  const pages = [
    { path: '/courses/kafka/', trail: ['Home', 'Technology'], current: 'Kafka' },
    { path: '/courses/kafka/producers/', trail: ['Home', 'Technology', 'Kafka'], current: 'Producers' },
    { path: '/courses/kafka/quiz/', trail: ['Home', 'Technology', 'Kafka'], current: 'Course Quiz' },
    {
      path: '/courses/kafka/cheatsheets/kafka-cli-essentials/',
      trail: ['Home', 'Technology', 'Kafka'],
      current: 'Kafka CLI Essentials Cheatsheet',
    },
  ];
  const hrefs: Record<string, string> = { Home: '/', Technology: '/subjects/technology/', Kafka: '/courses/kafka/' };
  for (const { path, trail, current } of pages) {
    await page.goto(path);
    const nav = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(nav.getByRole('link')).toHaveText(trail);
    for (const label of trail)
      await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', hrefs[label]!);
    await expect(nav.locator('[aria-current="page"]')).toHaveText(current);
    await expect(nav.getByRole('link', { name: current, exact: true })).toHaveCount(0);
  }
});

// Courses 33–38 (PRD §10.34–§10.39, #477–#569) and Nginx & HTTPS (PRD §10.44, #815): each sits under its Subject, links to its Practice Repository or the
// Sample App, and joins the Suggested Paths its Recommended Courses draw.
for (const course of [
  {
    id: 'functional-programming-concepts',
    title: 'Functional Programming Concepts',
    subject: 'Development Fundamentals',
    practice: 'src/practice/fp-practice',
    first: 'Clean Code',
    paths: [['Clean Code', 'Functional Programming Concepts']],
  },
  {
    id: 'redis-and-caching',
    title: 'Redis & Caching',
    subject: 'Technology',
    practice: 'src/practice/redis-practice',
    first: 'Docker',
    paths: [['Docker', 'Redis & Caching']],
  },
  {
    id: 'ci-cd-with-github-actions',
    title: 'CI/CD with GitHub Actions',
    subject: 'Technology',
    sampleApp: 'cicd-with-github-actions',
    first: 'Git and Docker',
    paths: [
      ['Git', 'CI/CD with GitHub Actions'],
      ['Docker', 'CI/CD with GitHub Actions'],
    ],
  },
  {
    id: 'concurrency-and-async',
    title: 'Concurrency & Async',
    subject: 'Development Fundamentals',
    practice: 'src/practice/concurrency-practice',
    paths: [],
  },
  {
    id: 'monitoring-with-prometheus-and-grafana',
    title: 'Monitoring with Prometheus & Grafana',
    subject: 'Technology',
    sampleApp: 'monitoring-with-prometheus--grafana',
    // Observability is a Development Fundamentals Course, so it shows on the card but not on the Technology paths.
    first: 'Observability and Kubernetes Fundamentals',
    paths: [['Docker', 'Kubernetes Fundamentals', 'Monitoring with Prometheus & Grafana']],
  },
  {
    id: 'helm-and-gitops',
    title: 'Helm & GitOps',
    subject: 'Technology',
    sampleApp: 'helm--gitops',
    first: 'Kubernetes Fundamentals and Git',
    paths: [
      ['Docker', 'Kubernetes Fundamentals', 'Helm & GitOps'],
      ['Git', 'Helm & GitOps'],
    ],
  },
  {
    id: 'nginx-and-https',
    title: 'Nginx & HTTPS',
    subject: 'Technology',
    sampleApp: 'nginx--https',
    first: 'HTTP & curl and Docker',
    paths: [
      ['HTTP & curl', 'Nginx & HTTPS'],
      ['Docker', 'Nginx & HTTPS'],
    ],
  },
  {
    // The first AI Course (#931): it starts both AI Suggested Paths once Building with LLMs is released; until then it
    // recommends nothing and nothing recommends it, so it's a Course to start with.
    id: 'how-llms-work',
    title: 'How LLMs Work',
    subject: 'Development Fundamentals',
    practice: 'src/practice/llm-practice',
    paths: builtCourse('building-with-llms')
      ? [
          ...(builtCourse('retrieval-augmented-generation')
            ? [['How LLMs Work', 'Building with LLMs', 'Retrieval-Augmented Generation (RAG)']]
            : []),
          ...(builtCourse('ai-agents-and-tool-use')
            ? [['How LLMs Work', 'Building with LLMs', 'AI Agents & Tool Use']]
            : []),
        ]
      : [],
  },
] as const) {
  test(`${course.title} is under ${course.subject}, links to its ${'practice' in course ? 'Practice Repository' : 'Sample App instructions'} and joins its Suggested Paths`, async ({
    page,
  }) => {
    test.skip(!builtCourse(course.id), `the ${course.title} Course is not released`);
    await page.goto(`/courses/${course.id}/`);
    const overview = page.getByRole('region', { name: 'About this Course' });
    if ('practice' in course) {
      await expect(overview.getByRole('link', { name: 'practice repository instructions' })).toHaveAttribute(
        'href',
        `https://github.com/adrianeyre/learn/tree/main/${course.practice}`,
      );
      await expect(overview).toContainText(`bash learn/${course.practice}/setup.sh`);
    } else {
      await expect(overview.getByRole('link', { name: 'Sample App instructions' })).toHaveAttribute(
        'href',
        `https://github.com/adrianeyre/learn/tree/main/sample-app#${course.sampleApp}`,
      );
    }
    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(breadcrumb.getByRole('link')).toHaveText(['Home', course.subject]);

    await page.goto('/');
    await page.getByRole('tab', { name: new RegExp(`^${course.subject}`) }).click();
    const card = page
      .getByRole('listitem')
      .filter({ has: page.getByRole('link', { name: course.title, exact: true }) })
      .filter({ has: page.getByRole('list', { name: 'Topic Tags' }) });
    if ('first' in course) await expect(card).toContainText(`Good to learn ${course.first} first`);
    else await expect(card).not.toContainText('first');

    await page.goto(`/subjects/${course.subject === 'Technology' ? 'technology' : 'development-fundamentals'}/`);
    const paths = await pathTitles(page);
    for (const path of course.paths) expect(paths).toContainEqual(path);
    if (course.paths.length === 0) expect(paths.flat()).not.toContain(course.title);
  });
}

// The home page shows one Subject's Courses at a time, in tabs (PRD §5.2).
test.describe('Courses on the home page, one Subject per tab', () => {
  test("tabs work with the keyboard, show all of a Subject's Courses, and keep their place in the address", async ({
    page,
  }) => {
    // Axe scans of the home page, which lists every Course: more than 30s on a busy CI runner.
    test.slow();
    await page.goto('/');
    const tabs = page.getByRole('tablist', { name: 'Subjects' }).getByRole('tab');
    await expect(tabs).toHaveText([/^Technology\d+ Courses$/, /^Development Fundamentals/, /^Leadership & Management/]);
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    const panel = page.getByRole('tabpanel');
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveAccessibleName('Technology');
    // Every Course in the Subject is shown, with nothing more to open.
    const cards = panel.locator('.card-grid > li');
    await expect(panel.locator('.card-grid > li:visible')).toHaveCount(await cards.count());
    expect(await cards.count()).toBeGreaterThan(6);
    await expect(panel.getByRole('button', { name: /^Show/ })).toHaveCount(0);

    // Arrow keys move between tabs and choose at once; Home and End go to the ends.
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveAccessibleName('Development Fundamentals');
    await expect(page).toHaveURL(/#subject-development-fundamentals$/);
    await page.keyboard.press('End');
    await expect(tabs.nth(2)).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.first()).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');

    const current = page.getByRole('tabpanel');
    await expect(current.locator('.card-grid > li:visible')).toHaveCount(
      await current.locator('.card-grid > li').count(),
    );
    await expectNoAxeViolations(page);

    // A link to a Subject opens its tab, on a fresh load too.
    await page.goto('/#subject-leadership-and-management');
    await expect(page.getByRole('tab', { name: /^Leadership & Management/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('heading', { name: 'Courses', level: 2 })).toBeVisible();
  });
});

test.describe('Courses on the home page without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every Subject and Course is listed, with no tabs', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('tablist')).toHaveCount(0);
    const cards = page.locator('#courses .card-grid > li');
    const count = await cards.count();
    expect(count).toBeGreaterThan(20);
    for (let i = 0; i < count; i += 10) await expect(cards.nth(i)).toBeVisible();
  });
});
