import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './building-the-retrieval-pipeline.meta';

/**
 * Retrieval-Augmented Generation (RAG) · Building the Retrieval Pipeline — the pipeline laid out left to right. The
 * café's four documents (violet slabs) feed four violet ingest boxes (load, chunk, embed, store) into the index in
 * the middle: a teal platform holding 28 chunks. A customer's question (orange) on the right feeds four orange query
 * boxes (embed, search, prompt, answer) that read the same index. Metadata appears as a small label on every chunk
 * (yellow for public, pink for the four staff-only supplier chunks), and a yellow bar joins the two Embed boxes when
 * the Step is about using the same embedding model on both sides.
 */

const HIDDEN_Y = -2;
const DOCUMENTS = ['allergens', 'faq', 'menu', 'suppliers'] as const;
const INGEST = ['load', 'chunk', 'embed', 'store'] as const;
const QUERY = ['embed', 'search', 'prompt', 'answer'] as const;
const STATION_Y = 0.2;

// The index: 28 chunks in a 7 × 4 grid. allergens 11, faq 8, menu 6, suppliers 4 (the last four are staff only).
const CHUNK_COUNT = 28;
const STAFF_FROM = 24;
const COLUMNS = 7;
const CHUNK_GAP = 0.3;
// The three chunks search finds for the brownie question.
const FOUND = new Set([4, 12, 7]);

function chunkPosition(index: number): [number, number] {
  const column = index % COLUMNS;
  const row = Math.floor(index / COLUMNS);
  return [(column - (COLUMNS - 1) / 2) * CHUNK_GAP, (row - 1.5) * CHUNK_GAP];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const started = stepId !== null;
  const tagged =
    stepId === 'chunk-metadata' ||
    stepId === 'query-steps' ||
    stepId === 'same-model-both-sides' ||
    stepId === 'when-documents-change';
  const asking = stepId === 'two-halves' || stepId === 'query-steps' || stepId === 'same-model-both-sides';
  const lifted = stepId === 'query-steps';
  const answered = stepId === 'two-halves' || stepId === 'query-steps';
  const linked = stepId === 'same-model-both-sides';
  const changed = stepId === 'when-documents-change';

  return (
    <>
      <Lights />
      <Floor size={15} />

      {/* The café's documents, standing on the left */}
      {DOCUMENTS.map((doc, index) => (
        <Block
          key={doc}
          position={[-6.3, 0.45, (index - 1.5) * 0.7]}
          size={[0.12, 0.9, 0.55]}
          color={changed && doc === 'allergens' ? palette.pink : palette.violet}
          highlighted={highlight.has('documents') || (doc === 'allergens' && highlight.has('changed-document'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Ingest: load, chunk, embed, store */}
      {INGEST.map((step, index) => (
        <Block
          key={`ingest-${step}`}
          position={[-5 + index * 1.05, STATION_Y, 0]}
          size={[0.8, 0.4, 0.8]}
          color={palette.violet}
          highlighted={highlight.has('ingest') || (step === 'embed' && highlight.has('embed-ingest'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The index: a teal platform with 28 chunks on it */}
      <Block
        position={[0, 0.08, 0]}
        size={[2.3, 0.16, 1.4]}
        color={palette.teal}
        highlighted={highlight.has('index')}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: CHUNK_COUNT }, (_, index) => {
        const [x, z] = chunkPosition(index);
        const up = lifted && FOUND.has(index);
        return (
          <Block
            key={`chunk-${index}`}
            position={[x, started ? (up ? 0.85 : 0.28) : HIDDEN_Y, z]}
            size={[0.2, 0.2, 0.2]}
            color={palette.teal}
            highlighted={up && highlight.has('found')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Metadata: a small label on top of every chunk, pink for staff-only chunks */}
      {Array.from({ length: CHUNK_COUNT }, (_, index) => {
        const [x, z] = chunkPosition(index);
        const up = lifted && FOUND.has(index);
        return (
          <Block
            key={`tag-${index}`}
            position={[x, tagged ? (up ? 1.0 : 0.43) : HIDDEN_Y, z]}
            size={[0.2, 0.06, 0.1]}
            color={index >= STAFF_FROM ? palette.pink : palette.yellow}
            highlighted={highlight.has('tags')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Query: embed, search, prompt, answer */}
      {QUERY.map((step, index) => (
        <Block
          key={`query-${step}`}
          position={[1.85 + index * 1.05, STATION_Y, 0]}
          size={[0.8, 0.4, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('query') || (step === 'embed' && highlight.has('embed-query'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The customer's question, and the answer beside it */}
      <Block
        position={[6.3, asking ? 0.35 : HIDDEN_Y, -0.4]}
        size={[0.5, 0.5, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('question')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[6.3, answered ? 0.25 : HIDDEN_Y, 0.5]}
        size={[0.5, 0.3, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('query')}
        reducedMotion={reducedMotion}
      />

      {/* The same embedding model on both sides: a bar joining the two Embed boxes, behind the index */}
      <Block
        position={[-0.525, linked ? 0.2 : HIDDEN_Y, -1.1]}
        size={[4.85, 0.1, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('same-model')}
        reducedMotion={reducedMotion}
      />
      {[-2.9, 1.85].map((x) => (
        <Block
          key={`link-${x}`}
          position={[x, linked ? 0.2 : HIDDEN_Y, -0.75]}
          size={[0.1, 0.1, 0.7]}
          color={palette.yellow}
          highlighted={highlight.has('same-model')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
