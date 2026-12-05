import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { PNG_ICONS } from '../lib/icon-set';

/** Favicons and app icons for every platform, rendered from src/brand at build time. */
export const getStaticPaths = (() =>
  Object.keys(PNG_ICONS).map((icon) => ({ params: { icon } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const { svg, size } = PNG_ICONS[params['icon'] ?? '']!;
  // Rasterised at the target size, not scaled down from a big render, so edges stay crisp.
  const png = await sharp(Buffer.from(svg), { density: Math.max(72, (72 * size) / 64) })
    .resize(size, size)
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
