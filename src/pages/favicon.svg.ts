import type { APIRoute } from 'astro';
import { smallSvg } from '../lib/icon-set';

/** The scalable favicon modern browsers prefer. */
export const GET: APIRoute = () => new Response(smallSvg, { headers: { 'Content-Type': 'image/svg+xml' } });
