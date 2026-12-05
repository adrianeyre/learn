/**
 * Code colours: Visual Studio Code's default Light+ and Dark+ themes, so code
 * on Learn looks like it does in the editor most Learners use.
 *
 * A handful of the editor's colours (numbers, regular expressions, some
 * punctuation) fall just short of WCAG 2.2 AA contrast (4.5:1, 1.4.3) on our
 * code background. Those are nudged darker (Light+) or lighter (Dark+) only
 * as far as they need to pass; every other colour is the editor's own.
 */
import type { ThemeRegistration } from 'shiki';
import lightPlus from 'shiki/themes/light-plus.mjs';
import darkPlus from 'shiki/themes/dark-plus.mjs';

/** The `--code-bg` colours in `src/styles/global.css`, light and dark. */
export const CODE_BACKGROUND = { light: '#f6f4fb', dark: '#1a1726' } as const;

/** WCAG AA for normal-size text, with a little headroom for rounding. */
export const MIN_CONTRAST = 4.6;

type Rgb = [number, number, number];

function parseHex(hex: string): Rgb {
  const h = hex.replace('#', '');
  const full = h.length <= 4 ? [...h.slice(0, 3)].map((c) => c + c).join('') : h.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb;
}

const toHex = (rgb: Rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two `#rrggbb` colours. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(parseHex(a)), luminance(parseHex(b))];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Mixes `colour` towards black or white, a step at a time, until it meets `MIN_CONTRAST` on `background`. */
export function readableOn(colour: string, background: string): string {
  if (contrast(colour, background) >= MIN_CONTRAST) return colour;
  const towards: Rgb = luminance(parseHex(background)) > 0.5 ? [0, 0, 0] : [255, 255, 255];
  const start = parseHex(colour);
  for (let step = 1; step <= 100; step++) {
    const mixed = start.map((v, i) => v + (towards[i]! - v) * (step / 100)) as Rgb;
    const hex = toHex(mixed);
    if (contrast(hex, background) >= MIN_CONTRAST) return hex;
  }
  return toHex(towards);
}

function readableTheme(theme: ThemeRegistration, name: string, background: string): ThemeRegistration {
  const fix = (colour: string | undefined) => (colour?.startsWith('#') ? readableOn(colour, background) : colour);
  return {
    ...theme,
    name,
    colors: {
      ...theme.colors,
      'editor.background': background,
      'editor.foreground': fix(theme.colors?.['editor.foreground']) ?? '',
    },
    tokenColors: (theme.tokenColors ?? []).map((rule) => {
      const foreground = fix(rule.settings.foreground);
      return foreground ? { ...rule, settings: { ...rule.settings, foreground } } : rule;
    }),
  };
}

/** VS Code Light+, readable on the light code background. */
export const vscodeLight = readableTheme(lightPlus as ThemeRegistration, 'vscode-light', CODE_BACKGROUND.light);

/** VS Code Dark+, readable on the dark code background. */
export const vscodeDark = readableTheme(darkPlus as ThemeRegistration, 'vscode-dark', CODE_BACKGROUND.dark);

/** Both themes, as Shiki and Astro's `<Code>` take them; the page's colour scheme picks one in CSS. */
export const CODE_THEMES = { light: vscodeLight, dark: vscodeDark };
