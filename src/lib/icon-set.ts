import iconSvg from '../brand/icon.svg?raw';
import smallSvg from '../brand/icon-small.svg?raw';
import { bareIconSvg, fullBleedIconSvg } from './brand';

/**
 * Every PNG icon the site publishes, by file name (without `.png`). Up to 48px uses the simplified
 * mark, which stays legible in a browser tab; larger sizes use the full one.
 */
export const PNG_ICONS: Record<string, { svg: string; size: number }> = {
  'favicon-16x16': { svg: smallSvg, size: 16 },
  'favicon-32x32': { svg: smallSvg, size: 32 },
  'favicon-48x48': { svg: smallSvg, size: 48 },
  // Google Search shows a favicon that is a multiple of 48px.
  'favicon-96x96': { svg: iconSvg, size: 96 },
  'favicon-192x192': { svg: iconSvg, size: 192 },
  // iOS and iPadOS round the corners of an opaque, full-bleed square themselves.
  'apple-touch-icon': { svg: fullBleedIconSvg(iconSvg, 0.84), size: 180 },
  'icon-192': { svg: iconSvg, size: 192 },
  'icon-512': { svg: iconSvg, size: 512 },
  'icon-maskable-192': { svg: fullBleedIconSvg(iconSvg), size: 192 },
  'icon-maskable-512': { svg: fullBleedIconSvg(iconSvg), size: 512 },
  'mstile-70x70': { svg: bareIconSvg(iconSvg, 0.7), size: 70 },
  'mstile-150x150': { svg: bareIconSvg(iconSvg, 0.6), size: 150 },
  'mstile-310x310': { svg: bareIconSvg(iconSvg, 0.6), size: 310 },
};

export { iconSvg, smallSvg };
