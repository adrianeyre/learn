/**
 * The facts the site states about itself, named once: the <head>, the web app manifest, the
 * share images, the structured data and the footer all say the same thing.
 */
export const SITE_URL = 'https://learn.adrianeyre.co.uk';
export const SITE_NAME = 'Learn';
/** The home page's title: at most 60 characters, so search results show all of it. */
export const SITE_TITLE = 'Learn: free interactive training with hands-on Terminal Labs';
export const REPOSITORY_URL = 'https://github.com/adrianeyre/learn';
/** At most 160 characters, so search results and link previews show all of it. */
export const SITE_DESCRIPTION =
  'Free, fun, interactive training: bite-size Lessons with guided Terminal Labs, short 3D clips, hands-on Challenges and randomised Quizzes.';
export const AUTHOR = { name: 'Adrian Eyre', url: 'https://github.com/adrianeyre' } as const;
/** Topics the site teaches, for search engines' structured data. */
export const SITE_KEYWORDS = ['Docker', 'Kubernetes', 'Git', 'Kafka', 'DevOps', 'containers', 'interactive training'];
