import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import type { Vec3 } from '../../lib/scene/orbit';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './embeddings-and-vector-search.meta';

/**
 * Retrieval-Augmented Generation (RAG) · Embeddings & Vector Search — the café's 28 chunks as small blocks. At first
 * they lie in a flat row, a list for word search. Once embedded they rise to points in a room, grouped by meaning:
 * nuts and allergies (orange), milk (violet), coffee (teal), and lunch, visiting and the rest (slate). The question
 * is a yellow block; its 3 nearest chunks glow. For the orange cake question the brownie (pink) is nearest and the
 * orange cake (teal) second. At the end, a crowd of grey blocks stands for a vector database's millions of chunks.
 */

const HIDDEN_Y = -3;
const CHUNK_SIZE: Vec3 = [0.36, 0.24, 0.24];
const ROW_SPACING = 0.48;

type Cluster = 'nuts' | 'milk' | 'coffee' | 'lunch' | 'visiting' | 'other';

const CLUSTER_COLOUR: Record<Cluster, string> = {
  nuts: palette.orange,
  milk: palette.violet,
  coffee: palette.teal,
  lunch: palette.slate,
  visiting: palette.slate,
  other: palette.slate,
};

const BROWNIE = 'allergens#chocolate-brownie';
const ORANGE_CAKE = 'allergens#gluten-free-orange-cake';
const OPEN_ON_SUNDAY = 'faq#when-are-you-open';

/** Every chunk Ask the Café ingests, with where its meaning puts it in the room. */
const CHUNKS: readonly { id: string; cluster: Cluster; point: Vec3 }[] = [
  { id: 'allergens#allergen-sheet', cluster: 'nuts', point: [-3.2, 1.9, -1.2] },
  { id: 'allergens#almond-croissant', cluster: 'nuts', point: [-2.2, 1.3, -2.0] },
  { id: BROWNIE, cluster: 'nuts', point: [-2.4, 1.7, -1.0] },
  { id: ORANGE_CAKE, cluster: 'nuts', point: [-1.7, 1.5, -1.3] },
  { id: 'faq#are-your-bakes-nut-free', cluster: 'nuts', point: [-2.9, 1.2, -0.6] },
  { id: 'allergens#butter-croissant', cluster: 'milk', point: [-0.4, 1.0, 2.0] },
  { id: 'allergens#fruit-scone', cluster: 'milk', point: [0.2, 1.2, 1.6] },
  { id: 'allergens#lemon-drizzle-cake', cluster: 'milk', point: [-0.9, 1.4, 1.3] },
  { id: 'allergens#drinks', cluster: 'milk', point: [0.7, 1.0, 2.1] },
  { id: 'suppliers#milk', cluster: 'milk', point: [0.9, 1.6, 1.2] },
  { id: 'menu#coffee', cluster: 'coffee', point: [2.8, 1.4, -0.4] },
  { id: 'suppliers#coffee', cluster: 'coffee', point: [3.4, 1.8, -1.0] },
  { id: 'menu#tea-and-other-drinks', cluster: 'coffee', point: [3.1, 1.0, 0.4] },
  { id: 'menu#seasonal-specials', cluster: 'coffee', point: [3.8, 1.3, 0.1] },
  { id: 'allergens#cheese-and-tomato-toastie', cluster: 'lunch', point: [1.2, 1.9, -2.6] },
  { id: 'allergens#hummus-wrap', cluster: 'lunch', point: [1.9, 1.5, -2.9] },
  { id: 'allergens#soup-of-the-day', cluster: 'lunch', point: [0.8, 1.3, -2.2] },
  { id: 'menu#lunch', cluster: 'lunch', point: [1.6, 2.2, -2.0] },
  { id: OPEN_ON_SUNDAY, cluster: 'visiting', point: [-4.2, 1.0, 1.6] },
  { id: 'faq#can-i-bring-my-dog', cluster: 'visiting', point: [-3.6, 1.5, 2.2] },
  { id: 'faq#do-you-have-wifi', cluster: 'visiting', point: [-4.6, 1.8, 1.0] },
  { id: 'faq#can-i-book-a-table', cluster: 'visiting', point: [-3.2, 0.9, 1.2] },
  { id: 'faq#do-you-take-cash', cluster: 'visiting', point: [-4.0, 2.1, 2.4] },
  { id: 'faq#do-you-have-vegan-options', cluster: 'visiting', point: [-2.2, 1.1, 2.0] },
  { id: 'menu#menu', cluster: 'other', point: [0.0, 2.4, -0.6] },
  { id: 'menu#bakes', cluster: 'other', point: [-0.8, 2.0, -0.9] },
  { id: 'suppliers#supplier-notes', cluster: 'other', point: [0.8, 2.6, -0.2] },
  { id: 'suppliers#bakery', cluster: 'other', point: [-0.2, 1.8, -1.6] },
];

/** The chunks word search finds for the dairy question: each shares just one word with it. */
const WORD_MATCHES = new Set(['allergens#allergen-sheet', BROWNIE, 'suppliers#milk']);

/** Where the question lands at each Step, and its 3 nearest chunks (from python -m cafe search). */
const QUESTIONS: Readonly<Record<string, { point: Vec3; nearest: readonly string[] }>> = {
  'searching-by-meaning': { point: [0, 0.3, 3.2], nearest: [] },
  'cosine-similarity': { point: [-2.7, 1.5, -0.6], nearest: [] },
  'a-vector-index-by-hand': {
    point: [0.2, 1.1, 2.4],
    nearest: ['allergens#fruit-scone', 'allergens#drinks', 'allergens#butter-croissant'],
  },
  'ingest-and-vector-search': {
    point: [2.3, 1.3, 0.4],
    nearest: ['menu#coffee', 'suppliers#coffee', 'suppliers#milk'],
  },
  'nearest-isnt-right': {
    point: [-2.2, 1.6, -0.6],
    nearest: [BROWNIE, ORANGE_CAKE, 'faq#are-your-bakes-nut-free'],
  },
  'vector-databases': { point: [-2.2, 1.6, -0.6], nearest: [] },
};

const DOCUMENTS = ['allergens', 'faq', 'menu', 'suppliers'] as const;

/** A crowd of other chunks for the vector database Step, at fixed pseudo-random points. */
const CROWD: readonly Vec3[] = (() => {
  let seed = 7;
  const next = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: 140 }, (): Vec3 => [next() * 11 - 5.5, 0.5 + next() * 2.6, next() * 6.5 - 3.5]);
})();

function rowPoint(index: number): Vec3 {
  return [(index - (CHUNKS.length - 1) / 2) * ROW_SPACING, 0.15, 0];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const flat = stepId === null || stepId === 'searching-by-meaning';
  const question = stepId === null ? undefined : QUESTIONS[stepId];
  const nearest = new Set(question?.nearest ?? []);
  const wrongCake = stepId === 'nearest-isnt-right';
  const crowded = stepId === 'vector-databases';
  const ingesting = stepId === 'ingest-and-vector-search';

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The café's chunks: a flat list at first, then points in the room by meaning */}
      {CHUNKS.map((chunk, index) => {
        let color = flat ? palette.violet : CLUSTER_COLOUR[chunk.cluster];
        if (wrongCake && chunk.id === BROWNIE) color = palette.pink;
        if (wrongCake && chunk.id === ORANGE_CAKE) color = palette.teal;
        const highlighted =
          (highlight.has('word-matches') && WORD_MATCHES.has(chunk.id)) ||
          highlight.has('chunks') ||
          (highlight.has('close') && chunk.id === BROWNIE) ||
          (highlight.has('far') && chunk.id === OPEN_ON_SUNDAY) ||
          (highlight.has('nearest') && nearest.has(chunk.id)) ||
          (highlight.has('brownie') && chunk.id === BROWNIE) ||
          (highlight.has('orange-cake') && chunk.id === ORANGE_CAKE) ||
          (highlight.has('neighbourhood') && chunk.cluster === 'nuts');
        return (
          <Block
            key={chunk.id}
            position={flat ? rowPoint(index) : chunk.point}
            size={CHUNK_SIZE}
            color={color}
            highlighted={highlighted}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The question: one more point in the room */}
      <Block
        position={question ? question.point : [0, HIDDEN_Y, 3]}
        size={[0.42, 0.42, 0.42]}
        color={palette.yellow}
        highlighted={highlight.has('question')}
        reducedMotion={reducedMotion}
      />

      {/* The café's four documents, which ingest chunks and embeds */}
      {DOCUMENTS.map((doc, index) => (
        <Block
          key={doc}
          position={[-6.2, ingesting ? 0.8 : HIDDEN_Y, (index - 1.5) * 1.3]}
          size={[0.25, 1.5, 1.0]}
          color={palette.slate}
          highlighted={highlight.has('documents')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A vector database's many other chunks */}
      {CROWD.map((point, index) => (
        <Block
          key={`crowd-${index}`}
          position={crowded ? point : [point[0], HIDDEN_Y, point[2]]}
          size={[0.22, 0.15, 0.15]}
          color={palette.slate}
          opacity={0.55}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
