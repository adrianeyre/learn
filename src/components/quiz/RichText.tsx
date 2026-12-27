import { createContext, useContext } from 'react';
import type { CSSProperties } from 'react';
import { parseRichText } from '../../lib/quiz/rich-text';
import type { Inline } from '../../lib/quiz/rich-text';
import { codeKey } from '../../lib/code/tokens';
import type { CodeHighlights } from '../../lib/code/tokens';

/**
 * Code colours tokenised at build time (`src/lib/code/highlight.ts`). An
 * island that shows Rich Text provides them; code without an entry is plain.
 */
export const CodeHighlightsContext = createContext<CodeHighlights>({});

function Inlines({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((part, i) => {
        if (part.type === 'text') return part.text;
        if (part.type === 'code') return <code key={i}>{part.text}</code>;
        return (
          <strong key={i}>
            <Inlines parts={part.content} />
          </strong>
        );
      })}
    </>
  );
}

/** A code block's text, coloured like VS Code when it was highlighted at build time. */
function CodeText({ lang, code }: { lang: string; code: string }) {
  const lines = useContext(CodeHighlightsContext)[codeKey(lang, code)];
  if (!lines) return <>{code}</>;
  return (
    <>
      {lines.map((line, i) => (
        <span key={i}>
          {i > 0 ? '\n' : null}
          {line.map((token, j) => (
            <span
              key={j}
              className="code-token"
              style={{ '--shiki-light': token.light, '--shiki-dark': token.dark } as CSSProperties}
            >
              {token.text}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

/**
 * Renders a Question prompt, Option or Explanation with inline code, bold and
 * short code blocks. `phrasing` uses only inline elements, for use inside `<label>`
 * and `<legend>`.
 */
export function RichText({ text, phrasing = false }: { text: string; phrasing?: boolean }) {
  const blocks = parseRichText(text);
  if (phrasing) {
    return (
      <>
        {blocks.map((block, i) =>
          block.type === 'code' ? (
            <code key={i} className="rich-code-block" data-lang={block.lang}>
              <CodeText lang={block.lang} code={block.code} />
            </code>
          ) : (
            <span key={i} className="rich-paragraph">
              <Inlines parts={block.content} />
            </span>
          ),
        )}
      </>
    );
  }
  return (
    <>
      {blocks.map((block, i) =>
        block.type === 'code' ? (
          <pre key={i} className="rich-pre">
            <code data-lang={block.lang}>
              <CodeText lang={block.lang} code={block.code} />
            </code>
          </pre>
        ) : (
          <p key={i}>
            <Inlines parts={block.content} />
          </p>
        ),
      )}
    </>
  );
}
