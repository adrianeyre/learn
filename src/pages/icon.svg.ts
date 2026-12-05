import type { APIRoute } from 'astro';
import { iconSvg } from '../lib/icon-set';

/** The full mark as SVG, for the web app manifest. */
export const GET: APIRoute = () => new Response(iconSvg, { headers: { 'Content-Type': 'image/svg+xml' } });
