import { describe, expect, it } from 'vitest';
import type { Root } from 'mdast';
import { parseMdx } from '../../src/lib/content/parse';
import { validateContent } from '../../src/lib/content/validate';
import type { ContentInput, LessonSourceFile } from '../../src/lib/content/validate';
import { checkPreferenceBlocks } from '../../src/lib/content/rules';
import { learningPreferenceSchema } from '../../src/lib/content/schemas';
import { sectionId } from '../../src/lib/content/sections';
import { wrapSections } from '../../src/remark/remark-lesson';
import {
  MAX_CHEATSHEET_PAGES,
  countPdfPages,
  footerTemplate,
  pdfFeatures,
  pdfPathFor,
  pdfProblems,
} from '../../src/lib/cheatsheet/pdf';

const KEY_POINTS = '<KeyPoints>\n- A\n- B\n- C\n</KeyPoints>';

function sheet(id: string, data: Record<string, unknown> = {}, body = '## Basics\n\nText.'): LessonSourceFile {
  return {
    file: `src/content/cheatsheets/docker/${id}.mdx`,
    id,
    course: 'docker',
    data: { title: 'CLI', description: 'D', lastVerified: { date: '2026-12-02' }, ...data },
    tree: parseMdx(body).tree,
  };
}

function input(cheatsheets: LessonSourceFile[], listed: string[] = ['cli']): ContentInput {
  return {
    subjects: [{ file: 's.yaml', id: 'technology', data: { title: 'T', summary: 'S', order: 1 } }],
    courses: [
      {
        file: 'src/content/courses/docker.yaml',
        id: 'docker',
        data: {
          subject: 'technology',
          title: 'Docker',
          order: 1,
          summary: 'S',
          topicTags: ['C'],
          lessons: ['one'],
          cheatsheets: listed,
        },
      },
    ],
    lessons: [
      {
        file: 'src/content/lessons/docker/one.mdx',
        id: 'one',
        course: 'docker',
        data: { title: 'T', description: 'D', estimatedMinutes: 5, lastVerified: { date: '2026-12-02' } },
        tree: parseMdx(
          `<Overview>\nOne.\n\nTwo.\n</Overview>\n\n<Step id="a" title="A">\nHi\n\n<TerminalLab id="lab" />\n</Step>\n\n${KEY_POINTS}`,
        ).tree,
      },
    ],
    cheatsheets,
    questionPools: [
      {
        file: 'q.yaml',
        id: 'one',
        course: 'docker',
        data: {
          questions: Array.from({ length: 8 }, (_, n) => ({
            prompt: `Q${n}?`,
            options: [{ text: 'Right', correct: true }, { text: 'Wrong' }, { text: 'No' }],
            explanation: 'Because.',
          })),
        },
      },
    ],
    challenges: [
      {
        file: 'c.yaml',
        id: 'one',
        course: 'docker',
        data: { challenges: [{ id: 'o', type: 'order', title: 'T', instructions: 'I', items: ['a', 'b', 'c'] }] },
      },
    ],
    labs: [
      {
        file: 'l.yaml',
        id: 'one',
        course: 'docker',
        data: {
          labs: [
            {
              id: 'lab',
              title: 'L',
              intro: 'I',
              steps: [
                { guide: 'G', task: 'T', hint: 'H', accept: ['ls'], output: '', explain: 'E' },
                { guide: 'G', task: 'T', hint: 'H', accept: ['ls'], output: '', explain: 'E' },
                { guide: 'G', task: 'T', hint: 'H', accept: ['ls'], output: '', explain: 'E' },
              ],
            },
          ],
        },
      },
    ],
  };
}

const messages = (i: ContentInput) => validateContent(i).map((e) => `[${e.rule}] ${e.message}`);

describe('Cheatsheet validation (#51)', () => {
  it('accepts a listed Cheatsheet with Last Verified', () => {
    expect(messages(input([sheet('cli')]))).toEqual([]);
  });

  it('fails without a Last Verified date', () => {
    expect(messages(input([sheet('cli', { lastVerified: undefined })]))).toEqual([
      expect.stringMatching(/^\[last-verified\] lastVerified/),
    ]);
  });

  it('fails a Cheatsheet its Course does not list, or in a folder with no Course', () => {
    expect(messages(input([sheet('cli')], []))).toEqual([
      expect.stringContaining('Cheatsheet is not listed in src/content/courses/docker.yaml'),
    ]);
    const orphan = { ...sheet('cli'), course: 'nope' };
    expect(messages(input([orphan]))).toEqual(
      expect.arrayContaining([expect.stringContaining('no Course with that slug')]),
    );
  });
});

describe('Cheatsheet sections (#52)', () => {
  it('wraps each ## heading and what follows it, keeping any intro', () => {
    const tree = parseMdx('Intro.\n\n## Images & `tags`\n\nA.\n\n### Sub\n\nB.\n\n## Images & tags\n\nC.').tree as Root;
    wrapSections(tree);
    const summary = tree.children.map((n) =>
      n.type === 'mdxJsxFlowElement'
        ? `${n.name}(${n.attributes.map((a) => ('value' in a ? a.value : '')).join(',')})[${n.children.length}]`
        : n.type,
    );
    expect(summary).toEqual([
      'paragraph',
      'CheatsheetSection(images-tags,Images & tags)[3]',
      'CheatsheetSection(images-tags-2,Images & tags)[1]',
    ]);
  });

  it('makes readable section ids', () => {
    expect(sectionId('Run containers')).toBe('run-containers');
    expect(sectionId('Café & crème!')).toBe('cafe-creme');
    expect(sectionId('!!!')).toBe('section');
  });
});

describe('Preference Blocks (#60)', () => {
  const blocks = (mdx: string) => checkPreferenceBlocks(parseMdx(mdx).tree);

  it('accepts a block for a known preference with a title', () => {
    expect(blocks('<PreferenceBlock for="hands-on" title="Build it">\nDo it.\n</PreferenceBlock>')).toEqual([]);
  });

  it('fails an unknown preference or a missing title, naming the line', () => {
    expect(blocks('\n<PreferenceBlock for="psychic" title="X">\nHi\n</PreferenceBlock>')).toEqual([
      expect.objectContaining({ rule: 'preference-block', line: 2, message: expect.stringContaining('"psychic"') }),
    ]);
    expect(blocks('<PreferenceBlock for="visual">\nHi\n</PreferenceBlock>')).toEqual([
      expect.objectContaining({ message: '<PreferenceBlock> needs a title' }),
    ]);
  });
});

describe('Learning Preference content (#55)', () => {
  const good = {
    name: 'Visual',
    icon: '👀',
    order: 1,
    means: 'You like pictures.',
    examples: ['One.', 'Two.', 'Three.'],
    changes: ['Bigger Scene.'],
    preview: 'A big Scene.',
  };

  it('needs exactly three examples, at least one change and a preview text alternative', () => {
    expect(learningPreferenceSchema.safeParse(good).success).toBe(true);
    expect(learningPreferenceSchema.safeParse({ ...good, examples: ['One.', 'Two.'] }).success).toBe(false);
    expect(learningPreferenceSchema.safeParse({ ...good, changes: [] }).success).toBe(false);
    expect(learningPreferenceSchema.safeParse({ ...good, preview: '' }).success).toBe(false);
  });
});

/** A minimal PDF-shaped buffer, with what Chromium writes for tagging, outline and language. */
function fakePdf({ pages = 1, tagged = true, outline = true, lang = 'en-GB' as string | null } = {}) {
  const parts = ['%PDF-1.7', '1 0 obj << /Type /Catalog /Pages 2 0 R'];
  if (tagged) parts.push('/MarkInfo << /Type /MarkInfo /Marked true >> /StructTreeRoot 9 0 R');
  if (outline) parts.push('/Outlines 7 0 R');
  if (lang) parts.push(`/Lang (${lang})`);
  parts.push('>> endobj', `2 0 obj << /Type /Pages /Count ${pages} >> endobj`);
  for (let i = 0; i < pages; i++) parts.push(`${3 + i} 0 obj << /Type /Page /Parent 2 0 R >> endobj`);
  return new TextEncoder().encode(parts.join('\n'));
}

describe('Cheatsheet PDFs (#62)', () => {
  it('counts pages, not the page tree', () => {
    expect(countPdfPages(fakePdf({ pages: 1 }))).toBe(1);
    expect(countPdfPages(fakePdf({ pages: 3 }))).toBe(3);
  });

  it('reads the tagging, outline and language', () => {
    expect(pdfFeatures(fakePdf())).toEqual({ tagged: true, outline: true, lang: 'en-GB' });
    expect(pdfFeatures(fakePdf({ tagged: false, outline: false, lang: null }))).toEqual({
      tagged: false,
      outline: false,
      lang: null,
    });
  });

  it('fails the build over 2 pages, or when not tagged, outlined and en-GB', () => {
    const page = '/courses/docker/cheatsheets/cli/';
    const check = (pdf: Uint8Array) => pdfProblems({ page, pages: countPdfPages(pdf), features: pdfFeatures(pdf) });
    expect(MAX_CHEATSHEET_PAGES).toBe(2);
    expect(check(fakePdf({ pages: 2 }))).toEqual([]);
    expect(check(fakePdf({ pages: 3 }))).toEqual([expect.stringContaining('the PDF is 3 pages')]);
    expect(check(fakePdf({ tagged: false, outline: false, lang: 'en-US' }))).toEqual([
      `${page}: the PDF is not tagged`,
      `${page}: the PDF has no document outline`,
      `${page}: the PDF language is en-US, not en-GB`,
    ]);
  });

  it('puts the site, licence and Last Verified in the footer, escaped', () => {
    const footer = footerTemplate({
      site: 'learn.adrianeyre.co.uk',
      licence: 'CC BY-NC-SA 4.0',
      lastVerified: '<2 Dec>',
    });
    expect(footer).toContain('learn.adrianeyre.co.uk · CC BY-NC-SA 4.0 · Last verified &lt;2 Dec&gt;');
    expect(footer).toContain('class="pageNumber"');
  });

  it('writes the PDF next to its page', () => {
    expect(pdfPathFor('/courses/docker/cheatsheets/cli/')).toBe('/courses/docker/cheatsheets/cli.pdf');
  });
});
