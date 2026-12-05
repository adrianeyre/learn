import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './predicting-the-next-token.meta';

/**
 * How LLMs Work · Predicting the Next Token — six teal token blocks ("Our most popular drink is the") in a row, a
 * pink gap where the next token goes, and a violet model behind. Orange bars in front are the next-token
 * probabilities. A yellow " latte" block joins the sentence and the bars change to the next prediction; a slate
 * stack of training sentences rises at the back; three violet chips show the top three as autocomplete.
 */

const ORDER = [
  'the-one-trick',
  'reading-the-probabilities',
  'one-token-at-a-time',
  'patterns-not-facts',
  'suggest-the-next-word',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SLOT = (i: number) => -3.5 + i; // x of the i-th token in the sentence
const PROMPT_TOKENS = 6; // Our · most · popular · drink · is · the
const BAR_X = [-1.5, -0.5, 0.5, 1.5];
const BAR_Z = 2;
const HEIGHT_PER_PERCENT = 0.04;
// After "Our most popular drink is the": latte 50%, flat 25%, cappuccino 12%, mocha 12%.
const FIRST_LIST = [50, 25, 12.5, 12.5];
// After "... the latte": ".", " with", "," and " in", 25% each.
const SECOND_LIST = [25, 25, 25, 25];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const model = reached(stepId, 'the-one-trick');
  const bars = reached(stepId, 'reading-the-probabilities');
  const corpus = reached(stepId, 'patterns-not-facts');
  const suggest = reached(stepId, 'suggest-the-next-word');
  // The chosen token is in the sentence for generation and patterns, then taken back out for autocomplete.
  const chosen = reached(stepId, 'one-token-at-a-time') && !suggest;
  const list = chosen ? SECOND_LIST : FIRST_LIST;
  const gapSlot = chosen ? PROMPT_TOKENS + 1 : PROMPT_TOKENS;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The prompt, one teal block per token */}
      {Array.from({ length: PROMPT_TOKENS }, (_, i) => (
        <Block
          key={`token-${i}`}
          position={[SLOT(i), 0.2, 0]}
          size={[0.8, 0.4, 0.6]}
          color={palette.teal}
          highlighted={highlight.has('sentence')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The chosen token, " latte", joining the sentence */}
      <Block
        position={[SLOT(PROMPT_TOKENS), chosen ? 0.2 : HIDDEN_Y, 0]}
        size={[0.8, 0.4, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('chosen')}
        reducedMotion={reducedMotion}
      />

      {/* The gap: where the next token will go */}
      <Block
        position={[SLOT(gapSlot), model ? 0.05 : HIDDEN_Y, 0]}
        size={[0.8, 0.1, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('gap')}
        reducedMotion={reducedMotion}
        opacity={0.7}
      />

      {/* The model */}
      <Block
        position={[0, model ? 0.7 : HIDDEN_Y, -1.6]}
        size={[2.4, 1.4, 1]}
        color={palette.violet}
        highlighted={highlight.has('model')}
        reducedMotion={reducedMotion}
      />

      {/* The candidates' probabilities: one orange bar each */}
      {BAR_X.map((x, i) => {
        const height = (list[i] ?? 0) * HEIGHT_PER_PERCENT;
        return (
          <Block
            key={`bar-${i}-${height}`}
            position={[x, bars ? height / 2 : HIDDEN_Y, BAR_Z]}
            size={[0.7, height, 0.5]}
            color={palette.orange}
            highlighted={highlight.has('bars') || (suggest && i < 3 && highlight.has('suggestions'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The training text: a stack of sentences the counts come from */}
      {[0, 1, 2, 3, 4].map((layer) => (
        <Block
          key={`corpus-${layer}`}
          position={[-4, corpus ? 0.1 + layer * 0.22 : HIDDEN_Y, -2]}
          size={[1.6, 0.16, 1.1]}
          color={palette.slate}
          highlighted={highlight.has('corpus')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Autocomplete: three chips in front of the three tallest bars */}
      {BAR_X.slice(0, 3).map((x) => (
        <Block
          key={`suggestion-${x}`}
          position={[x, suggest ? 0.1 : HIDDEN_Y, BAR_Z + 1]}
          size={[0.8, 0.2, 0.4]}
          color={palette.violet}
          highlighted={highlight.has('suggestions')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
