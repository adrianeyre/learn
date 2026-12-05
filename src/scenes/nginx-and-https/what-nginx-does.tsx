import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './what-nginx-does.meta';

/**
 * Nginx & HTTPS · What Nginx Does — your laptop (slate, left) sends requests along a lane to Nginx (a teal platform)
 * holding its master process (violet) and two worker processes: orange with the starting config, swapped for yellow
 * ones after a reload with the new config. Behind Nginx stand the café's web pages (white slabs, back) and two copies
 * of the app (pink, front). Requests are small white boxes; an answer is a box in its workers' colour. Nginx's config
 * (back left) is a stack of nested slabs: main (white), events (orange) and http (violet), then server (teal) and
 * location (yellow). A teal tick sits on top when nginx -t passes, a red block when it fails.
 */

const HIDDEN = -1.5;
const LAPTOP_X = -5.5;
const NGINX_X = -1;
const MASTER_X = -1.6;
const WORKER_X = -0.3;
const WORKER_ZS = [-0.7, 0.7] as const;
const RIGHT_X = 3.6;
const PAGES_Z = -1.3;
const CAFE_ZS = [0.6, 1.8] as const;
const CONFIG_X = -3.5;
const CONFIG_Z = -2.6;
const BROKEN_RED = '#e5484d';

const CONFIG_STEPS = ['config-shape', 'server-and-location', 'test-and-reload', 'when-config-is-wrong'];
const RELOADED_STEPS = ['test-and-reload', 'when-config-is-wrong'];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const configShown = CONFIG_STEPS.includes(step);
  const innerShown = configShown && step !== 'config-shape';
  const reloaded = RELOADED_STEPS.includes(step);

  // Where the two requests are: at the pages and the café (web server and reverse proxy), at Nginx's front, or at a
  // worker. Null hides them.
  const requestA: [number, number] | null =
    step === 'web-server-and-reverse-proxy'
      ? [RIGHT_X - 1, PAGES_Z]
      : step === 'start-nginx'
        ? [NGINX_X - 1.8, 0]
        : step === 'master-and-workers'
          ? [WORKER_X + 0.55, WORKER_ZS[0]]
          : null;
  const requestB: [number, number] | null = step === 'web-server-and-reverse-proxy' ? [RIGHT_X - 0.9, 1.2] : null;
  const answerX = LAPTOP_X + 1;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Your laptop, running curl, and its lane to Nginx */}
      <Block
        position={[LAPTOP_X, 0.4, 0]}
        size={[1.2, 0.8, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block position={[-3.6, 0.02, 0]} size={[3.2, 0.04, 0.5]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* Nginx: a platform holding the master and its workers */}
      <Block
        position={[NGINX_X, 0.1, 0]}
        size={[2.8, 0.2, 2.8]}
        color={palette.teal}
        highlighted={highlight.has('nginx')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[MASTER_X, 0.65, 0]}
        size={[0.9, 0.9, 0.9]}
        color={palette.violet}
        highlighted={highlight.has('master')}
        reducedMotion={reducedMotion}
      />
      {WORKER_ZS.map((z) => (
        <group key={`workers-${z}`}>
          {/* The workers started with the first config, replaced on a reload */}
          <Block
            position={[WORKER_X, reloaded ? HIDDEN : 0.5, z]}
            size={[0.6, 0.6, 0.6]}
            color={palette.orange}
            highlighted={highlight.has('workers')}
            reducedMotion={reducedMotion}
          />
          {/* The new workers, started with the new config */}
          <Block
            position={[WORKER_X, reloaded ? 0.5 : HIDDEN, z]}
            size={[0.6, 0.6, 0.6]}
            color={palette.yellow}
            highlighted={highlight.has('workers')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* Lanes from Nginx to the café's pages and to its app */}
      <Block position={[1.6, 0.02, PAGES_Z]} size={[2.6, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />
      <Block position={[1.6, 0.02, 1.2]} size={[2.6, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* The café's web pages: static files in nginx/html/ */}
      {[0.08, 0.26, 0.44].map((y) => (
        <Block
          key={`page-${y}`}
          position={[RIGHT_X, y, PAGES_Z]}
          size={[1, 0.14, 1.2]}
          color="#ffffff"
          highlighted={highlight.has('pages')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Two copies of the café's app, cafe-1 and cafe-2 */}
      {CAFE_ZS.map((z) => (
        <Block
          key={`cafe-${z}`}
          position={[RIGHT_X + 0.2, 0.7, z]}
          size={[0.9, 1.4, 0.9]}
          color={palette.pink}
          highlighted={highlight.has('cafe')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Requests, and the answers that come back to the laptop */}
      <Block
        position={[requestA?.[0] ?? 0, requestA ? 0.3 : HIDDEN, requestA?.[1] ?? 0]}
        size={[0.3, 0.3, 0.3]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={[requestB?.[0] ?? 0, requestB ? 0.3 : HIDDEN, requestB?.[1] ?? 0]}
        size={[0.3, 0.3, 0.3]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={[answerX, step === 'start-nginx' ? 0.3 : HIDDEN, 0]}
        size={[0.45, 0.35, 0.4]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[answerX, reloaded ? 0.3 : HIDDEN, 0]}
        size={[0.45, 0.35, 0.4]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />

      {/* Nginx's config: boxes inside boxes */}
      <Block
        position={[CONFIG_X, configShown ? 0.06 : HIDDEN, CONFIG_Z]}
        size={[2.6, 0.12, 1.8]}
        color="#ffffff"
        highlighted={highlight.has('main')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CONFIG_X - 0.85, configShown ? 0.2 : HIDDEN, CONFIG_Z - 0.4]}
        size={[0.6, 0.15, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('events')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CONFIG_X + 0.3, configShown ? 0.2 : HIDDEN, CONFIG_Z]}
        size={[1.7, 0.15, 1.5]}
        color={palette.violet}
        highlighted={highlight.has('http')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CONFIG_X + 0.3, innerShown ? 0.35 : HIDDEN, CONFIG_Z]}
        size={[1.25, 0.15, 1.1]}
        color={palette.teal}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CONFIG_X + 0.3, innerShown ? 0.5 : HIDDEN, CONFIG_Z]}
        size={[0.8, 0.15, 0.7]}
        color={palette.yellow}
        highlighted={highlight.has('location')}
        reducedMotion={reducedMotion}
      />

      {/* nginx -t: a tick when it passes, a red block when it fails */}
      <Block
        position={[CONFIG_X + 0.3, step === 'test-and-reload' ? 0.8 : HIDDEN, CONFIG_Z]}
        size={[0.3, 0.3, 0.3]}
        color={palette.teal}
        highlighted={highlight.has('tick')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CONFIG_X + 0.3, step === 'when-config-is-wrong' ? 0.8 : HIDDEN, CONFIG_Z]}
        size={[0.35, 0.35, 0.35]}
        color={BROKEN_RED}
        highlighted={highlight.has('broken')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
