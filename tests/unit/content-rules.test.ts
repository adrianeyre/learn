import { describe, expect, it } from 'vitest';
import { parseMdx } from '../../src/lib/content/parse';
import {
  checkCodeCaptions,
  checkKeyPoints,
  checkSteps,
  checkToolVersions,
  containsCode,
  extractSteps,
  parseCaption,
} from '../../src/lib/content/rules';

const tree = (body: string) => parseMdx(body).tree;
const keyPoints = (n: number) =>
  `<KeyPoints>\n${Array.from({ length: n }, (_, i) => `- Point ${i + 1}`).join('\n')}\n</KeyPoints>`;

describe('parseCaption', () => {
  it('reads double- and single-quoted captions', () => {
    expect(parseCaption('caption="Run it"')).toBe('Run it');
    expect(parseCaption("title=x caption='Run it'")).toBe('Run it');
  });
  it('returns undefined when missing or blank', () => {
    expect(parseCaption(null)).toBeUndefined();
    expect(parseCaption('title="x"')).toBeUndefined();
    expect(parseCaption('caption="  "')).toBeUndefined();
  });
});

describe('code-caption rule', () => {
  it('passes captioned code blocks', () => {
    expect(checkCodeCaptions(tree('```bash caption="List files"\nls\n```'))).toEqual([]);
  });
  it('fails a code block without a caption and gives its line', () => {
    const [v] = checkCodeCaptions(tree('Intro\n\n```bash\nls\n```'));
    expect(v).toMatchObject({ rule: 'code-caption', line: 3 });
  });
});

describe('key-points rule', () => {
  it.each([3, 4, 5])('passes %i Key Points', (n) => {
    expect(checkKeyPoints(tree(keyPoints(n)))).toEqual([]);
  });
  it.each([2, 6])('fails %i Key Points', (n) => {
    expect(checkKeyPoints(tree(keyPoints(n)))[0]?.message).toContain(`found ${n}`);
  });
  it('fails when Key Points are missing', () => {
    expect(checkKeyPoints(tree('Hello'))[0]?.rule).toBe('key-points');
  });
  it('fails when there are two Key Points blocks', () => {
    expect(checkKeyPoints(tree(`${keyPoints(3)}\n\n${keyPoints(3)}`))[0]?.message).toContain('exactly one');
  });
});

describe('steps rule', () => {
  it('extracts Steps in order', () => {
    const t = tree('<Step id="a" title="A">\nx\n</Step>\n\n<Step id="b" title="B">\ny\n</Step>');
    expect(extractSteps(t)).toEqual([
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B' },
    ]);
    expect(checkSteps(t)).toEqual([]);
  });
  it('fails with no Steps', () => {
    expect(checkSteps(tree('Just text'))[0]?.message).toContain('no <Step>');
  });
  it('fails duplicate ids, bad ids and missing titles', () => {
    const messages = checkSteps(
      tree(
        '<Step id="a" title="A">\nx\n</Step>\n\n<Step id="a" title="">\ny\n</Step>\n\n<Step id="Bad Id" title="C">\nz\n</Step>',
      ),
    ).map((v) => v.message);
    expect(messages).toEqual(
      expect.arrayContaining([
        expect.stringContaining('used more than once'),
        expect.stringContaining('needs a title'),
        expect.stringContaining('lowercase words'),
      ]),
    );
  });
  it('fails a Step that uses an id reserved for the Lesson’s own pages', () => {
    for (const id of ['overview', 'practise']) {
      expect(checkSteps(tree(`<Step id="${id}" title="T">\nx\n</Step>`))[0]?.message).toContain('reserved');
    }
  });
  it('fails a Step written inline on one line (it would render inside a paragraph)', () => {
    expect(checkSteps(tree('<Step id="a" title="A">x</Step>'))[0]?.message).toContain('own lines');
  });
  it('fails nested Steps', () => {
    expect(checkSteps(tree('<div>\n\n<Step id="a" title="A">\nx\n</Step>\n\n</div>'))[0]?.message).toContain('nested');
  });
});

describe('last-verified tool versions rule', () => {
  it('detects fenced and inline code', () => {
    expect(containsCode(tree('Run `ls`'))).toBe(true);
    expect(containsCode(tree('```sh caption="x"\nls\n```'))).toBe(true);
    expect(containsCode(tree('No code here'))).toBe(false);
  });
  it('requires tool versions only when the Lesson has code', () => {
    expect(checkToolVersions(tree('No code'), undefined)).toEqual([]);
    expect(checkToolVersions(tree('Run `ls`'), undefined)[0]?.rule).toBe('last-verified');
    expect(checkToolVersions(tree('Run `ls`'), {})[0]?.rule).toBe('last-verified');
    expect(checkToolVersions(tree('Run `ls`'), { Bash: '5.3' })).toEqual([]);
  });
});
