import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './caching-compression.meta';

/**
 * Nginx & HTTPS · Caching & Compression — your laptop (slate, left) with its browser cache (a white shelf) where the
 * latte picture (orange) is kept; Nginx (a teal platform) with its own cache (a violet shelf behind it) where the menu
 * (yellow) is kept; two copies of the app (pink, right). A request is a small white box. The menu answer comes back
 * to the laptop full size on a HIT, then smaller once gzip squeezes it. Sam's basket (red) goes straight to the
 * laptop and never lands on the cache shelf.
 */

const HIDDEN = -1.5;
const LAPTOP_X = -5.5;
const NGINX_X = -1;
const SHELF_Z = -1.9;
const CAFE_X = 3.6;
const CAFE_ZS = [0.4, 1.6] as const;
const ANSWER_X = -3.8;
const BASKET_RED = '#e5484d';

const ORDER = ['expires-for-static-files', 'proxy-cache', 'hits-and-misses', 'gzip', 'never-cache'];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const index = ORDER.indexOf(step);
  const pictureKept = index >= 0;
  const menuKept = index >= 1;

  // The request: at the app on a MISS, at Nginx on a HIT, hidden otherwise.
  const request: [number, number] | null =
    step === 'proxy-cache' ? [CAFE_X - 1.1, 1] : step === 'hits-and-misses' ? [NGINX_X - 1.6, 0] : null;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Your laptop, its browser cache, and the latte picture kept there for 7 days */}
      <Block
        position={[LAPTOP_X, 0.4, 0]}
        size={[1.2, 0.8, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LAPTOP_X, 0.05, -1.5]}
        size={[1.4, 0.1, 0.9]}
        color="#ffffff"
        highlighted={highlight.has('browser-cache')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LAPTOP_X, pictureKept ? 0.3 : HIDDEN, -1.5]}
        size={[0.5, 0.4, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('picture')}
        reducedMotion={reducedMotion}
      />

      {/* The lane from the laptop to Nginx */}
      <Block position={[-3.6, 0.02, 0]} size={[3.2, 0.04, 0.5]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* Nginx, and its own cache shelf behind it */}
      <Block
        position={[NGINX_X, 0.1, 0]}
        size={[2.8, 0.2, 2.4]}
        color={palette.teal}
        highlighted={highlight.has('nginx')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NGINX_X, 0.15, SHELF_Z]}
        size={[2.2, 0.3, 0.9]}
        color={palette.violet}
        highlighted={highlight.has('cache')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NGINX_X, menuKept ? 0.5 : HIDDEN, SHELF_Z]}
        size={[0.6, 0.4, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />

      {/* The lane from Nginx to the app, and two copies of the app */}
      <Block position={[1.6, 0.02, 1]} size={[2.6, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />
      {CAFE_ZS.map((z) => (
        <Block
          key={`cafe-${z}`}
          position={[CAFE_X, 0.7, z]}
          size={[0.9, 1.4, 0.9]}
          color={palette.pink}
          highlighted={highlight.has('cafe')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A request on its way */}
      <Block
        position={[request?.[0] ?? 0, request ? 0.3 : HIDDEN, request?.[1] ?? 0]}
        size={[0.3, 0.3, 0.3]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />

      {/* The menu answer: full size on a HIT, squeezed by gzip */}
      <Block
        position={[ANSWER_X, step === 'hits-and-misses' ? 0.3 : HIDDEN, 0]}
        size={[0.6, 0.45, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('answer')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ANSWER_X, step === 'gzip' ? 0.2 : HIDDEN, 0]}
        size={[0.3, 0.25, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('answer')}
        reducedMotion={reducedMotion}
      />

      {/* Sam's basket: no-store, straight past the cache to the laptop */}
      <Block
        position={[ANSWER_X - 0.6, step === 'never-cache' ? 0.3 : HIDDEN, 0]}
        size={[0.5, 0.4, 0.5]}
        color={BASKET_RED}
        highlighted={highlight.has('basket')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
