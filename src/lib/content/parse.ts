import type { Root } from 'mdast';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkFrontmatter from 'remark-frontmatter';
import { parse as parseYaml } from 'yaml';

export interface ParsedMdx {
  frontmatter: unknown;
  tree: Root;
}

const processor = unified().use(remarkParse).use(remarkMdx).use(remarkFrontmatter, ['yaml']);

/** Parses an MDX source into its YAML frontmatter and Markdown tree. */
export function parseMdx(source: string): ParsedMdx {
  const tree = processor.parse(source);
  const yamlNode = tree.children.find((n) => n.type === 'yaml');
  const frontmatter: unknown = yamlNode && 'value' in yamlNode ? parseYaml(yamlNode.value) : {};
  return { frontmatter, tree: { ...tree, children: tree.children.filter((n) => n.type !== 'yaml') } };
}

export function parseYamlFile(source: string): unknown {
  return parseYaml(source);
}
