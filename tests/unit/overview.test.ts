import { describe, expect, it } from 'vitest';
import { overviewParagraphs } from '../../src/lib/content/overview';

describe('overviewParagraphs (a Course overview)', () => {
  it('splits paragraphs on blank lines and joins wrapped lines', () => {
    expect(overviewParagraphs('One\nline.\n\nTwo.')).toEqual([[{ text: 'One line.' }], [{ text: 'Two.' }]]);
  });

  it('keeps `inline code` as code, even when it looks like a link', () => {
    expect(overviewParagraphs('Run `[x](https://a.example)` now.')).toEqual([
      [{ text: 'Run ' }, { text: '[x](https://a.example)', code: true }, { text: ' now.' }],
    ]);
  });

  it('turns [text](https://…) and site paths into links', () => {
    expect(overviewParagraphs('See [the guide](https://github.com/x/y) or [Git](/courses/git/), then `go`.')).toEqual([
      [
        { text: 'See ' },
        { text: 'the guide', href: 'https://github.com/x/y' },
        { text: ' or ' },
        { text: 'Git', href: '/courses/git/' },
        { text: ', then ' },
        { text: 'go', code: true },
        { text: '.' },
      ],
    ]);
  });

  it('turns **bold** into strong text, and leaves asterisks in code and in sums', () => {
    expect(overviewParagraphs('**Helm** packages `**YAML**`. 2 ** 3 ** 4.')).toEqual([
      [
        { text: 'Helm', strong: true },
        { text: ' packages ' },
        { text: '**YAML**', code: true },
        { text: '. 2 ** 3 ** 4.' },
      ],
    ]);
  });

  it('leaves anything that is not a safe link as text', () => {
    expect(overviewParagraphs('A [bad](javascript:alert(1)) link.')).toEqual([
      [{ text: 'A [bad](javascript:alert(1)) link.' }],
    ]);
  });

  it('is empty when there is no overview', () => {
    expect(overviewParagraphs(undefined)).toEqual([]);
  });
});
