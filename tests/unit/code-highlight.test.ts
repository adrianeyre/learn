import { describe, expect, it } from 'vitest';
import {
  CODE_BACKGROUND,
  MIN_CONTRAST,
  contrast,
  readableOn,
  vscodeDark,
  vscodeLight,
} from '../../src/lib/code/themes';
import { highlightCode, highlightRichText } from '../../src/lib/code/highlight';
import { codeKey } from '../../src/lib/code/tokens';

const foregrounds = (theme: typeof vscodeLight) =>
  (theme.tokenColors ?? []).flatMap((rule) =>
    rule.settings.foreground ? [rule.settings.foreground.toLowerCase()] : [],
  );
describe('VS Code code themes', () => {
  it.each([
    ['Light+', vscodeLight, CODE_BACKGROUND.light],
    ['Dark+', vscodeDark, CODE_BACKGROUND.dark],
  ])('every %s token colour meets WCAG AA on the code background', (_, theme, background) => {
    const colours = [...foregrounds(theme), theme.colors?.['editor.foreground'] ?? ''];
    expect(colours.length).toBeGreaterThan(10);
    for (const colour of colours) expect(contrast(colour, background)).toBeGreaterThanOrEqual(MIN_CONTRAST);
  });

  it("keeps the editor's own colours where they already pass", () => {
    // Keywords, strings and functions are exactly as in VS Code.
    expect(foregrounds(vscodeLight)).toEqual(expect.arrayContaining(['#0000ff', '#a31515', '#795e26']));
    expect(foregrounds(vscodeDark)).toEqual(expect.arrayContaining(['#569cd6', '#ce9178', '#dcdcaa']));
  });

  it('nudges a too-faint colour only as far as it needs', () => {
    const fixed = readableOn('#d16969', CODE_BACKGROUND.light);
    expect(contrast(fixed, CODE_BACKGROUND.light)).toBeGreaterThanOrEqual(MIN_CONTRAST);
    expect(contrast(fixed, CODE_BACKGROUND.light)).toBeLessThan(5.2);
  });
});

describe('highlightCode', () => {
  it('colours keywords and strings differently for both themes', async () => {
    const [line] = await highlightCode('def greet():\n    return "hi"', 'python');
    const def = line!.find((t) => t.text === 'def')!;
    expect(def.light.toLowerCase()).toBe('#0000ff');
    expect(def.dark.toLowerCase()).toBe('#569cd6');
  });

  it('falls back to plain text for a language Shiki does not know', async () => {
    const lines = await highlightCode('rate(http_requests_total[5m])', 'promql');
    expect(
      lines
        .flat()
        .map((t) => t.text)
        .join(''),
    ).toBe('rate(http_requests_total[5m])');
  });
});

describe('highlightRichText', () => {
  it('finds code blocks anywhere in the data', async () => {
    const prompt = 'What does this print?\n\n```python\nprint("hi")\n```';
    const highlights = await highlightRichText([[{ prompt, options: [{ text: 'hi' }] }]]);
    expect(Object.keys(highlights)).toEqual([codeKey('python', 'print("hi")')]);
    expect(highlights[codeKey('python', 'print("hi")')]![0]!.length).toBeGreaterThan(1);
  });
});
