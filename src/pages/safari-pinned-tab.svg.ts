import type { APIRoute } from 'astro';
import pinned from '../brand/safari-pinned-tab.svg?raw';

/** A one-colour mark for Safari's pinned tabs and the macOS Touch Bar. */
export const GET: APIRoute = () => new Response(pinned, { headers: { 'Content-Type': 'image/svg+xml' } });
