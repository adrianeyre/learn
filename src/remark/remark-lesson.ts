import type { Root, Code, Heading, RootContent } from 'mdast';
import type { MdxJsxFlowElement } from 'mdast-util-mdx-jsx';
import type { VFile } from 'vfile';
import { visit } from 'unist-util-visit';
import { extractSteps, parseCaption } from '../lib/content/rules';
import { headingText, sectionId } from '../lib/content/sections';

/**
 * Remark plugin for Lessons and Cheatsheets:
 * - turns each fenced code block into `<CodeBlock lang code caption>` so it
 *   renders as a captioned figure with a copy button;
 * - records the Lesson's Steps in `remarkPluginFrontmatter.steps` so the
 *   Lesson page can number them and deep link to them;
 * - in Cheatsheets, wraps each `##` heading and what follows it in
 *   `<CheatsheetSection id title>`, so every section gets its own 🔊 Read
 *   Aloud control (PRD §7) and stays together in the PDF.
 *
 * Rule checking happens in the build-time validator, not here.
 */
export function remarkLesson() {
  return (tree: Root, file: VFile) => {
    visit(tree, 'code', (node: Code, index, parent) => {
      if (!parent || index === undefined) return;
      const attrs: [string, string][] = [
        ['code', node.value],
        ['lang', node.lang ?? 'text'],
        ['caption', parseCaption(node.meta) ?? ''],
      ];
      const element: MdxJsxFlowElement = {
        type: 'mdxJsxFlowElement',
        name: 'CodeBlock',
        attributes: attrs.map(([name, value]) => ({ type: 'mdxJsxAttribute', name, value })),
        children: [],
      };
      parent.children.splice(index, 1, element);
    });

    if (isCheatsheet(file)) wrapSections(tree);

    const data = file.data as { astro?: { frontmatter?: Record<string, unknown> } };
    data.astro ??= {};
    data.astro.frontmatter ??= {};
    data.astro.frontmatter['steps'] = extractSteps(tree);
  };
}

function isCheatsheet(file: VFile): boolean {
  const path = (file.path ?? file.history[0] ?? '').replaceAll('\\', '/');
  return path.includes('/content/cheatsheets/');
}

/** Groups each `##` heading with the content up to the next `##` into a `<CheatsheetSection>`. */
export function wrapSections(tree: Root): void {
  const children: RootContent[] = [];
  let section: MdxJsxFlowElement | null = null;
  const used = new Set<string>();
  for (const node of tree.children) {
    if (node.type === 'heading' && (node as Heading).depth === 2) {
      const title = headingText(node as Heading);
      let id = sectionId(title);
      for (let n = 2; used.has(id); n++) id = `${sectionId(title)}-${n}`;
      used.add(id);
      section = {
        type: 'mdxJsxFlowElement',
        name: 'CheatsheetSection',
        attributes: [
          { type: 'mdxJsxAttribute', name: 'id', value: id },
          { type: 'mdxJsxAttribute', name: 'title', value: title },
        ],
        children: [],
      };
      children.push(section);
    } else if (section) {
      section.children.push(node as MdxJsxFlowElement['children'][number]);
    } else {
      children.push(node);
    }
  }
  tree.children = children;
}
