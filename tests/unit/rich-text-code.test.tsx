// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { codeKey } from '../../src/lib/code/tokens';
import type { CodeHighlights } from '../../src/lib/code/tokens';
import { CodeHighlightsContext, RichText } from '../../src/components/quiz/RichText';

const prompt = 'What does this print?\n\n```python\nprint("hi")\nx = 1\n```';
const highlights: CodeHighlights = {
  [codeKey('python', 'print("hi")\nx = 1')]: [
    [
      { text: 'print', light: '#795e26', dark: '#dcdcaa' },
      { text: '(', light: '#000000', dark: '#d4d4d4' },
      { text: '"hi"', light: '#a31515', dark: '#ce9178' },
      { text: ')', light: '#000000', dark: '#d4d4d4' },
    ],
    [{ text: 'x = 1', light: '#000000', dark: '#d4d4d4' }],
  ],
};

describe('RichText code colours', () => {
  it('renders highlighted code as coloured tokens with the same text', () => {
    const { container } = render(
      <CodeHighlightsContext.Provider value={highlights}>
        <RichText text={prompt} />
      </CodeHighlightsContext.Provider>,
    );
    const code = container.querySelector('pre code')!;
    expect(code.textContent).toBe('print("hi")\nx = 1');
    const tokens = code.querySelectorAll<HTMLElement>('.code-token');
    expect(tokens).toHaveLength(5);
    expect(tokens[2]!.style.getPropertyValue('--shiki-light')).toBe('#a31515');
    expect(tokens[2]!.style.getPropertyValue('--shiki-dark')).toBe('#ce9178');
  });

  it('colours code inside an Option (phrasing content) too', () => {
    const { container } = render(
      <CodeHighlightsContext.Provider value={highlights}>
        <RichText text={prompt} phrasing />
      </CodeHighlightsContext.Provider>,
    );
    expect(container.querySelectorAll('code.rich-code-block .code-token')).toHaveLength(5);
  });

  it('renders plain code when nothing was highlighted', () => {
    const { container } = render(<RichText text={prompt} />);
    expect(container.querySelector('pre code')!.textContent).toBe('print("hi")\nx = 1');
    expect(container.querySelector('.code-token')).toBeNull();
  });
});

describe('RichText bold', () => {
  it('shows bold words as strong text, without the asterisks', () => {
    const { container } = render(<RichText text="This **mounts** it" />);
    expect(container.textContent).toBe('This mounts it');
    expect(container.querySelector('strong')!.textContent).toBe('mounts');
  });
});
