import type { APIRoute } from 'astro';
import { BRAND } from '../lib/brand';

/** Windows Start-menu tiles. */
export const GET: APIRoute = () =>
  new Response(
    `<?xml version="1.0" encoding="utf-8"?>
<browserconfig>
  <msapplication>
    <tile>
      <square70x70logo src="/mstile-70x70.png"/>
      <square150x150logo src="/mstile-150x150.png"/>
      <square310x310logo src="/mstile-310x310.png"/>
      <TileColor>${BRAND.tile}</TileColor>
    </tile>
  </msapplication>
</browserconfig>
`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
