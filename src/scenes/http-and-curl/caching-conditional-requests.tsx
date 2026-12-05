import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './caching-conditional-requests.meta';

/**
 * HTTP & curl · Caching & Conditional Requests — a laptop (left) with a small browser cache beside it, a larger
 * shared cache (a proxy or CDN) in the middle, and the café's API (right). The violet menu copy may sit in both
 * caches, the orange order only with a teal ETag tag and no freshness bar (no-cache), and the pink basket never
 * leaves the API (no-store). A yellow bar above the browser's menu copy shows how fresh it is. For a conditional
 * request, a small request block carries the ETag to the API and a flat, bodiless 304 comes back.
 */

const LAPTOP_X = -5.5;
const BROWSER_CACHE_X = -3.3;
const SHARED_CACHE_X = 0.5;
const API_X = 5;
const HIDDEN = -1.5;
const BROWSER_TOP = 0.7;
const SHARED_TOP = 0.9;
const COPY = 0.5;
const TAG_H = 0.06;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const anyStep = step !== '';

  const showOrder = ['cache-control', 'validators', 'no-cache-no-store'].includes(step);
  const showTags = ['validators', 'conditional-requests', 'no-cache-no-store', 'browser-and-shared-caches'].includes(
    step,
  );
  const showFreshness = ['expires-and-age', 'validators', 'conditional-requests'].includes(step);
  const freshness = step === 'expires-and-age' ? 0.25 : 0.9;
  const showConditional = step === 'conditional-requests';
  const showFormats = step === 'browser-and-shared-caches';

  const browserMenuY = anyStep ? BROWSER_TOP + COPY / 2 : HIDDEN;
  const sharedMenuY = anyStep ? SHARED_TOP + COPY / 2 : HIDDEN;
  const orderY = showOrder ? BROWSER_TOP + COPY / 2 : HIDDEN;

  // The shared cache's copies: one JSON menu, or (with Vary: Accept) one per format.
  const sharedCopies = showFormats
    ? [
        { id: 'json', x: SHARED_CACHE_X - 0.75, color: palette.violet },
        { id: 'text', x: SHARED_CACHE_X, color: palette.teal },
        { id: 'csv', x: SHARED_CACHE_X + 0.75, color: palette.yellow },
      ]
    : [{ id: 'json', x: SHARED_CACHE_X, color: palette.violet }];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The laptop */}
      <Block position={[LAPTOP_X, 0.1, 0]} size={[1.6, 0.2, 1.1]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[LAPTOP_X, 0.75, -0.5]} size={[1.6, 1.1, 0.1]} color="#2a2140" reducedMotion={reducedMotion} />

      {/* The browser's own, private cache */}
      <Block
        position={[BROWSER_CACHE_X, BROWSER_TOP / 2, 0]}
        size={[1.6, BROWSER_TOP, 1.2]}
        color="#ffffff"
        highlighted={highlight.has('browser-cache')}
        reducedMotion={reducedMotion}
      />

      {/* The shared cache: a proxy or CDN between everyone and the café */}
      <Block
        position={[SHARED_CACHE_X, SHARED_TOP / 2, 0]}
        size={[2.6, SHARED_TOP, 1.6]}
        color="#ffffff"
        highlighted={highlight.has('shared-cache')}
        reducedMotion={reducedMotion}
      />

      {/* The café's API */}
      <Block position={[API_X, 1, 0]} size={[1.3, 2, 1.3]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* The path */}
      <Block position={[0, 0.02, 1.6]} size={[10, 0.04, 0.6]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* The menu copy in the browser cache, its ETag tag and its freshness bar */}
      <Block
        position={[BROWSER_CACHE_X - 0.4, browserMenuY, 0]}
        size={[COPY, COPY, COPY]}
        color={palette.violet}
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BROWSER_CACHE_X - 0.4, showTags ? BROWSER_TOP + COPY + TAG_H / 2 : HIDDEN, 0]}
        size={[COPY + 0.05, TAG_H, COPY + 0.05]}
        color={palette.teal}
        highlighted={highlight.has('etag')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BROWSER_CACHE_X - 0.4, showFreshness ? BROWSER_TOP + COPY + 0.35 : HIDDEN, 0]}
        size={[freshness, 0.1, 0.12]}
        color={palette.yellow}
        highlighted={highlight.has('freshness') || (showConditional && highlight.has('not-modified'))}
        reducedMotion={reducedMotion}
      />

      {/* The order copy: kept with its tag, but never fresh without checking (no-cache) */}
      <Block
        position={[BROWSER_CACHE_X + 0.4, orderY, 0]}
        size={[COPY, COPY, COPY]}
        color={palette.orange}
        highlighted={highlight.has('order')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BROWSER_CACHE_X + 0.4, showOrder && showTags ? BROWSER_TOP + COPY + TAG_H / 2 : HIDDEN, 0]}
        size={[COPY + 0.05, TAG_H, COPY + 0.05]}
        color={palette.teal}
        highlighted={highlight.has('etag')}
        reducedMotion={reducedMotion}
      />

      {/* The shared cache's menu copies, each with its own ETag tag */}
      {sharedCopies.map((copy) => (
        <Block
          key={`shared-${copy.id}`}
          position={[copy.x, sharedMenuY, 0]}
          size={[COPY, COPY, COPY]}
          color={copy.color}
          highlighted={highlight.has('menu')}
          reducedMotion={reducedMotion}
        />
      ))}
      {sharedCopies.map((copy) => (
        <Block
          key={`shared-tag-${copy.id}`}
          position={[copy.x, showTags ? SHARED_TOP + COPY + TAG_H / 2 : HIDDEN, 0]}
          size={[COPY + 0.05, TAG_H, COPY + 0.05]}
          color={palette.teal}
          highlighted={highlight.has('etag')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The basket: never kept anywhere (no-store), so it only ever sits at the API */}
      <Block
        position={[API_X, anyStep ? 0.25 : HIDDEN, 1.3]}
        size={[COPY, COPY, COPY]}
        color={palette.pink}
        highlighted={highlight.has('basket')}
        reducedMotion={reducedMotion}
      />

      {/* A conditional request carrying only the ETag, and the flat 304 answer with no body */}
      <Block
        position={[-0.6, showConditional ? 0.15 : HIDDEN, 1.6]}
        size={[0.3, 0.2, 0.3]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.6, showConditional ? 0.07 : HIDDEN, 1.6]}
        size={[0.8, 0.06, 0.5]}
        color={palette.violet}
        highlighted={highlight.has('not-modified')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
