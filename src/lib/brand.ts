/**
 * Brand colours and the pure helpers that turn the SVG marks in `src/brand/` into every icon a
 * device asks for (favicons, Apple touch, Android/PWA plain and maskable, Windows tiles). The
 * endpoints in `src/pages/` render them with sharp at build time, so they never drift from the SVGs.
 */
export const BRAND = {
  /** The tile's gradient, top-left to bottom-right; matches src/brand/icon.svg. */
  tileFrom: '#7a5cff',
  tileTo: '#3b22b0',
  /** A solid colour for places that take one: Windows tiles, Safari's pinned tab, theme colour. */
  tile: '#5b3fd6',
  accent: '#ffc93c',
  /** Browser chrome and the PWA splash screen, light and dark (the page backgrounds). */
  backgroundLight: '#f7f7f9',
  backgroundDark: '#14111f',
} as const;

/** Safe zone for maskable icons: Android may crop to a circle 80% of the size. */
export const MASKABLE_SCALE = 0.72;

/** The mark without its rounded tile: everything after the tile's two rects. */
export function iconArt(iconSvg: string): string {
  const match = /<g>([\s\S]*)<\/g>/.exec(iconSvg);
  if (!match?.[1]) throw new Error('icon SVG needs its art in one <g>');
  return match[1].trim();
}

/** The mark on an opaque, square, full-bleed gradient, scaled into the platform's safe zone. */
export function fullBleedIconSvg(iconSvg: string, scale = MASKABLE_SCALE): string {
  const offset = (64 * (1 - scale)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BRAND.tileFrom}"/><stop offset="1" stop-color="${BRAND.tileTo}"/></linearGradient></defs>
  <rect width="64" height="64" fill="url(#t)"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">${iconArt(iconSvg)}</g>
</svg>`;
}

/** The mark alone on a transparent square: Windows draws its own coloured tile behind it. */
export function bareIconSvg(iconSvg: string, scale = 0.8): string {
  const offset = (64 * (1 - scale)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g transform="translate(${offset} ${offset}) scale(${scale})">${iconArt(iconSvg)}</g></svg>`;
}

/** Packs PNGs into one .ico file (PNG-compressed entries, supported by every current browser). */
export function ico(images: readonly { size: number; data: Uint8Array }[]): Uint8Array<ArrayBuffer> {
  const headerSize = 6 + 16 * images.length;
  const total = headerSize + images.reduce((sum, image) => sum + image.data.length, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: icon
  view.setUint16(4, images.length, true);
  let offset = headerSize;
  images.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    view.setUint8(entry, size >= 256 ? 0 : size);
    view.setUint8(entry + 1, size >= 256 ? 0 : size);
    view.setUint16(entry + 4, 1, true); // colour planes
    view.setUint16(entry + 6, 32, true); // bits per pixel
    view.setUint32(entry + 8, data.length, true);
    view.setUint32(entry + 12, offset, true);
    out.set(data, offset);
    offset += data.length;
  });
  return out;
}
