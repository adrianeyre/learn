import type { APIRoute } from 'astro';
import { BRAND } from '../lib/brand';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from '../lib/site';

/** The web app manifest: name, icons and colours for "Add to Home Screen" and installed apps. */
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      {
        id: '/',
        name: SITE_TITLE,
        short_name: SITE_NAME,
        description: SITE_DESCRIPTION,
        lang: 'en-GB',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: BRAND.backgroundLight,
        theme_color: BRAND.tile,
        categories: ['education'],
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      null,
      2,
    ),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
