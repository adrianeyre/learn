# Brand, icons and sharing

[← Back to the README](../README.md)

## Icons

The mark lives in [`src/brand/`](../src/brand/) as SVG: `icon.svg` (the full mark), `icon-small.svg` (a simpler one
for 16–48px) and `safari-pinned-tab.svg` (one colour). At build time, endpoints in [`src/pages/`](../src/pages/)
render every icon from them with sharp: `favicon.ico`, PNG favicons, the Apple touch icon, plain and maskable Android
icons, Windows tiles, `site.webmanifest` and `browserconfig.xml`. Edit an SVG and the icons follow; there are no
binaries to regenerate.

## Search engines and social cards

Every page has a title, description and canonical URL, Open Graph and X/Twitter cards and JSON-LD structured data
([`BaseLayout.astro`](../src/layouts/BaseLayout.astro)). Share images are generated at build time, one per Course and
one per Lesson (`/og/…`). Lighthouse CI fails the build if any checked page scores under 100 for SEO.

## Footer documents

The footer's documents (About, Accessibility, Privacy, Cookies, Terms and Licences) open in one modal dialog; each
also has its own page, such as `/privacy/`, for links, search engines and browsers without JavaScript. Their content
is in [`src/components/documents/`](../src/components/documents/) and their titles and descriptions in
[`src/lib/documents.ts`](../src/lib/documents.ts).
