import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { ico } from '../lib/brand';
import { smallSvg } from '../lib/icon-set';

/** `/favicon.ico` (16, 32 and 48px) for browsers and tools that ask for it by name. */
export const GET: APIRoute = async () => {
  const images = await Promise.all(
    [16, 32, 48].map(async (size) => ({
      size,
      data: new Uint8Array(
        await sharp(Buffer.from(smallSvg), { density: (72 * size) / 64 })
          .resize(size, size)
          .png()
          .toBuffer(),
      ),
    })),
  );
  return new Response(ico(images), { headers: { 'Content-Type': 'image/x-icon' } });
};
