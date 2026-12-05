import type { Root, RootContent, List } from 'mdast';
import type { MdxJsxFlowElement, MdxJsxAttribute } from 'mdast-util-mdx-jsx';
import { visit } from 'unist-util-visit';
import { RESERVED_STEP_IDS } from '../lesson/step-store';

/**
 * Rules that inspect the body of an MDX Lesson (PRD §5.3, §13.1). Each rule is
 * a pure function over the parsed Markdown tree so it can be unit tested and
 * shared by the build-time validator and the remark plugin.
 */

export interface RuleViolation {
  rule: string;
  message: string;
  line?: number;
  /** A warning is reported but never fails the build. */
  severity?: 'warning';
}

export interface StepInfo {
  id: string;
  title: string;
}

const CAPTION = /(?:^|\s)caption=(?:"([^"]*)"|'([^']*)')/;

/** Reads `caption="…"` from a fenced code block's meta string. */
export function parseCaption(meta: string | null | undefined): string | undefined {
  const match = meta ? CAPTION.exec(meta) : null;
  const caption = match?.[1] ?? match?.[2];
  return caption?.trim() ? caption.trim() : undefined;
}

export function isJsxElement(node: unknown, name?: string): node is MdxJsxFlowElement {
  const n = node as { type?: string; name?: string | null };
  return (n.type === 'mdxJsxFlowElement' || n.type === 'mdxJsxTextElement') && (name === undefined || n.name === name);
}

/** Reads a plain string attribute (`id="intro"`) from an MDX element. */
export function stringAttribute(node: MdxJsxFlowElement, name: string): string | undefined {
  const attr = node.attributes.find((a): a is MdxJsxAttribute => a.type === 'mdxJsxAttribute' && a.name === name);
  return typeof attr?.value === 'string' ? attr.value : undefined;
}

/** True when the Lesson contains commands or code (fenced blocks or inline code). */
export function containsCode(tree: Root): boolean {
  let found = false;
  visit(tree, (node) => {
    if (node.type === 'code' || node.type === 'inlineCode') found = true;
  });
  return found;
}

/** Every fenced code block needs a caption, used for Read Aloud and the figure label. */
export function checkCodeCaptions(tree: Root): RuleViolation[] {
  const violations: RuleViolation[] = [];
  visit(tree, 'code', (node) => {
    if (!parseCaption(node.meta)) {
      violations.push({
        rule: 'code-caption',
        message: 'code block has no caption; write it as ```bash caption="What this does"',
        ...(node.position ? { line: node.position.start.line } : {}),
      });
    }
  });
  return violations;
}

/** Key Points: exactly one `<KeyPoints>` block containing a list of 3–5 items. */
export function checkKeyPoints(tree: Root): RuleViolation[] {
  const blocks: MdxJsxFlowElement[] = [];
  visit(tree, (node) => {
    if (isJsxElement(node, 'KeyPoints')) blocks.push(node);
  });
  if (blocks.length === 0) {
    return [{ rule: 'key-points', message: 'Lesson has no <KeyPoints> block; add one with 3–5 bullet points' }];
  }
  if (blocks.length > 1) {
    return [{ rule: 'key-points', message: `Lesson has ${blocks.length} <KeyPoints> blocks; it needs exactly one` }];
  }
  const block = blocks[0]!;
  const lists = block.children.filter((c): c is List => c.type === 'list');
  const count = lists.reduce((sum, list) => sum + list.children.length, 0);
  if (lists.length !== 1 || count < 3 || count > 5) {
    return [
      {
        rule: 'key-points',
        message: `<KeyPoints> must contain one bullet list of 3–5 points (found ${count})`,
        ...(block.position ? { line: block.position.start.line } : {}),
      },
    ];
  }
  return [];
}

/** Element names that are Steps: an ordinary `<Step>` or a Cloud Lesson's `<CleanUpStep>`. */
export const STEP_ELEMENTS = ['Step', 'CleanUpStep'] as const;

export function isStepElement(node: unknown): node is MdxJsxFlowElement {
  return STEP_ELEMENTS.some((name) => isJsxElement(node, name));
}

/** Collects the Lesson's Steps in order. */
export function extractSteps(tree: Root): StepInfo[] {
  const steps: StepInfo[] = [];
  visit(tree, (node) => {
    if (isStepElement(node)) {
      steps.push({ id: stringAttribute(node, 'id') ?? '', title: stringAttribute(node, 'title') ?? '' });
    }
  });
  return steps;
}

const STEP_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A Lesson is a sequence of Steps, each with a unique id and a title, at the top level. */
export function checkSteps(tree: Root): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const seen = new Set<string>();
  let total = 0;
  visit(tree, (node, _index, parent) => {
    if (!isStepElement(node)) return;
    total += 1;
    const id = stringAttribute(node, 'id');
    const title = stringAttribute(node, 'title');
    const line = node.position?.start.line;
    const at = line === undefined ? {} : { line };
    if (parent?.type !== 'root') {
      violations.push({
        rule: 'steps',
        message:
          parent?.type === 'paragraph'
            ? '<Step> and </Step> must each be on their own lines, not inline in a paragraph'
            : '<Step> must not be nested inside another element',
        ...at,
      });
    }
    if (!id || !STEP_ID.test(id)) {
      violations.push({ rule: 'steps', message: '<Step> needs an id of lowercase words joined by hyphens', ...at });
    } else if (RESERVED_STEP_IDS.includes(id)) {
      violations.push({
        rule: 'steps',
        message: `Step id "${id}" is reserved for the Lesson's own pages (About this Lesson, Practise); choose another`,
        ...at,
      });
    } else if (seen.has(id)) {
      violations.push({ rule: 'steps', message: `Step id "${id}" is used more than once`, ...at });
    } else {
      seen.add(id);
    }
    if (!title?.trim()) {
      violations.push({ rule: 'steps', message: '<Step> needs a title', ...at });
    }
  });
  if (total === 0) {
    violations.push({
      rule: 'steps',
      message: 'Lesson has no <Step> elements; wrap the narrative in one or more Steps',
    });
  }
  return violations;
}

/** Tool versions are required in Last Verified when the Lesson contains commands or code. */
export function checkToolVersions(tree: Root, tools: Record<string, string> | undefined): RuleViolation[] {
  if (containsCode(tree) && (!tools || Object.keys(tools).length === 0)) {
    return [
      {
        rule: 'last-verified',
        message: 'Lesson contains commands or code, so lastVerified.tools must list the tool versions used',
      },
    ];
  }
  return [];
}

/** Top-level content, ignoring blank paragraphs and MDX comments. */
function meaningfulChildren(tree: Root): RootContent[] {
  return tree.children.filter((node) => {
    if (node.type === 'mdxFlowExpression') return false;
    if (node.type === 'paragraph') return node.children.some((c) => c.type !== 'text' || c.value.trim() !== '');
    return true;
  });
}

/**
 * Cloud Lessons (PRD §5.3, ADR 0008): a `<CostCallout>` must come first and a
 * `<CleanUpStep>` must be the last Step, so nobody is left paying for
 * resources. Other Lessons must not use either.
 */
export function checkCloudLesson(tree: Root, cloud: boolean): RuleViolation[] {
  const callouts: MdxJsxFlowElement[] = [];
  const cleanUps: MdxJsxFlowElement[] = [];
  visit(tree, (node) => {
    if (isJsxElement(node, 'CostCallout')) callouts.push(node);
    if (isJsxElement(node, 'CleanUpStep')) cleanUps.push(node);
  });
  const at = (node: MdxJsxFlowElement | undefined) => (node?.position ? { line: node.position.start.line } : {});

  if (!cloud) {
    return [...callouts, ...cleanUps].map((node) => ({
      rule: 'cloud-lesson',
      message: `<${node.name}> is only for Cloud Lessons; set \`cloud: true\` or remove it`,
      ...at(node),
    }));
  }

  const violations: RuleViolation[] = [];
  const first = meaningfulChildren(tree)[0];
  if (!isJsxElement(first, 'CostCallout')) {
    violations.push({
      rule: 'cloud-lesson',
      message: 'a Cloud Lesson must start with a <CostCallout> before anything else',
      ...(callouts[0] ? at(callouts[0]) : {}),
    });
  }
  if (callouts.length > 1) {
    violations.push({
      rule: 'cloud-lesson',
      message: 'a Cloud Lesson needs exactly one <CostCallout>',
      ...at(callouts[1]),
    });
  }
  const steps: MdxJsxFlowElement[] = [];
  visit(tree, (node) => {
    if (isStepElement(node)) steps.push(node);
  });
  const last = steps.at(-1);
  if (!last || last.name !== 'CleanUpStep') {
    violations.push({
      rule: 'cloud-lesson',
      message: 'a Cloud Lesson must end with a <CleanUpStep> that removes every resource it created',
      ...at(last),
    });
  }
  if (cleanUps.length > 1) {
    violations.push({
      rule: 'cloud-lesson',
      message: 'a Cloud Lesson needs exactly one <CleanUpStep>',
      ...at(cleanUps[0]),
    });
  }
  return violations;
}

const PREFERENCES = ['visual', 'listening', 'reading-writing', 'hands-on'];

/**
 * Preference Blocks (PRD §5.6): `<PreferenceBlock for="hands-on" title="…">`
 * with a known Learning Preference and a title for its collapsed summary.
 */
export function checkPreferenceBlocks(tree: Root): RuleViolation[] {
  const violations: RuleViolation[] = [];
  visit(tree, (node) => {
    if (!isJsxElement(node, 'PreferenceBlock')) return;
    const at = node.position ? { line: node.position.start.line } : {};
    const preference = stringAttribute(node, 'for');
    if (!preference || !PREFERENCES.includes(preference)) {
      violations.push({
        rule: 'preference-block',
        message: `<PreferenceBlock> needs for="…" set to one of ${PREFERENCES.join(', ')}${preference ? ` (found "${preference}")` : ''}`,
        ...at,
      });
    }
    if (!stringAttribute(node, 'title')?.trim()) {
      violations.push({ rule: 'preference-block', message: '<PreferenceBlock> needs a title', ...at });
    }
  });
  return violations;
}

/** Number of paragraphs an Overview needs: "a few paragraphs" about the Lesson. */
export const OVERVIEW_PARAGRAPHS = { min: 2, max: 6 } as const;

/**
 * Overview (a few paragraphs at the top of every Lesson): exactly one
 * `<Overview>` of 2–6 paragraphs, before the first Step. In a Cloud Lesson it
 * comes straight after the `<CostCallout>`.
 */
export function checkOverview(tree: Root): RuleViolation[] {
  const blocks: MdxJsxFlowElement[] = [];
  visit(tree, (node) => {
    if (isJsxElement(node, 'Overview')) blocks.push(node);
  });
  if (blocks.length === 0) {
    return [
      {
        rule: 'overview',
        message: 'Lesson has no <Overview>; add 2–6 paragraphs about the Lesson before the first Step',
      },
    ];
  }
  const at = (node: MdxJsxFlowElement) => (node.position ? { line: node.position.start.line } : {});
  if (blocks.length > 1) {
    return [
      {
        rule: 'overview',
        message: `Lesson has ${blocks.length} <Overview> blocks; it needs exactly one`,
        ...at(blocks[1]!),
      },
    ];
  }
  const block = blocks[0]!;
  const violations: RuleViolation[] = [];
  const children = meaningfulChildren(tree);
  const index = children.indexOf(block);
  const firstStep = children.findIndex((c) => isStepElement(c));
  if (index < 0 || (firstStep >= 0 && index > firstStep)) {
    violations.push({
      rule: 'overview',
      message: '<Overview> must be at the top level, before the first Step',
      ...at(block),
    });
  }
  const paragraphs = block.children.filter((c) => c.type === 'paragraph').length;
  if (paragraphs < OVERVIEW_PARAGRAPHS.min || paragraphs > OVERVIEW_PARAGRAPHS.max) {
    violations.push({
      rule: 'overview',
      message: `<Overview> needs ${OVERVIEW_PARAGRAPHS.min}–${OVERVIEW_PARAGRAPHS.max} paragraphs (found ${paragraphs})`,
      ...at(block),
    });
  }
  return violations;
}

/** Lab ids used by `<TerminalLab id="…">`, with their lines. */
export function terminalLabs(tree: Root): { id: string; line?: number }[] {
  const found: { id: string; line?: number }[] = [];
  visit(tree, (node) => {
    if (!isJsxElement(node, 'TerminalLab')) return;
    found.push({ id: stringAttribute(node, 'id') ?? '', ...(node.position ? { line: node.position.start.line } : {}) });
  });
  return found;
}

/**
 * Every Terminal Lab is placed inside a Step. A Lesson in a Subject with `terminalLabs: required` (the default)
 * needs at least one; elsewhere they are optional (ADR 0019).
 */
export function checkTerminalLabs(tree: Root, required = true): RuleViolation[] {
  const violations: RuleViolation[] = [];
  let total = 0;
  visit(tree, (node, _index, parent) => {
    if (!isJsxElement(node, 'TerminalLab')) return;
    total += 1;
    const at = node.position ? { line: node.position.start.line } : {};
    if (!isStepElement(parent)) {
      violations.push({ rule: 'terminal-lab', message: '<TerminalLab> must be directly inside a <Step>', ...at });
    }
    if (!stringAttribute(node, 'id')) {
      violations.push({
        rule: 'terminal-lab',
        message: '<TerminalLab> needs id="…" naming a Lab in its labs file',
        ...at,
      });
    }
  });
  if (total === 0 && required) {
    violations.push({
      rule: 'terminal-lab',
      message:
        'Lesson has no <TerminalLab>; its Subject has terminalLabs: required, so every Lesson needs at least one hands-on Terminal Lab inside a Step',
    });
  }
  return violations;
}

/**
 * HR Callout (ADR 0019): a Lesson with `hrCallout: true` places exactly one `<HrCallout />` inside the Step
 * where the topic arises. Using one without the flag is a warning: the flag is what records that the Lesson
 * touches employment policy or law.
 */
export function checkHrCallout(tree: Root, hrCallout: boolean): RuleViolation[] {
  const found: { node: MdxJsxFlowElement; inStep: boolean }[] = [];
  visit(tree, (node, _index, parent) => {
    if (isJsxElement(node, 'HrCallout')) found.push({ node, inStep: isStepElement(parent) });
  });
  const at = (node: MdxJsxFlowElement) => (node.position ? { line: node.position.start.line } : {});
  if (!hrCallout) {
    return found.map(({ node }) => ({
      rule: 'hr-callout',
      severity: 'warning' as const,
      message: '<HrCallout /> is used but the Lesson does not set hrCallout: true; add it to the frontmatter',
      ...at(node),
    }));
  }
  if (found.length === 0) {
    return [
      {
        rule: 'hr-callout',
        message: 'Lesson sets hrCallout: true but has no <HrCallout />; place one in the Step where the topic arises',
      },
    ];
  }
  const violations: RuleViolation[] = [];
  for (const { node, inStep } of found) {
    if (!inStep) {
      violations.push({ rule: 'hr-callout', message: '<HrCallout /> must be directly inside a <Step>', ...at(node) });
    }
    if (node.children.length > 0) {
      violations.push({
        rule: 'hr-callout',
        message: '<HrCallout /> has fixed wording; write it as <HrCallout /> with nothing inside',
        ...at(node),
      });
    }
  }
  if (found.length > 1) {
    violations.push({ rule: 'hr-callout', message: 'a Lesson needs only one <HrCallout />', ...at(found[1]!.node) });
  }
  return violations;
}

/** Runs every body rule for a Lesson. */
export function checkLessonBody(
  tree: Root,
  tools: Record<string, string> | undefined,
  options: { cloud?: boolean; terminalLabs?: boolean; hrCallout?: boolean } = {},
): RuleViolation[] {
  return [
    ...checkOverview(tree),
    ...checkSteps(tree),
    ...checkTerminalLabs(tree, options.terminalLabs ?? true),
    ...checkHrCallout(tree, options.hrCallout ?? false),
    ...checkCodeCaptions(tree),
    ...checkKeyPoints(tree),
    ...checkToolVersions(tree, tools),
    ...checkCloudLesson(tree, options.cloud ?? false),
    ...checkPreferenceBlocks(tree),
  ];
}

export type { Root, RootContent };
