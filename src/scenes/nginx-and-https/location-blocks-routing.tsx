import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './location-blocks-routing.meta';

/**
 * Nginx & HTTPS · location Blocks & Routing — your laptop (slate, left) sends requests along a lane to Nginx (a teal
 * platform). At Nginx's far edge stand five gates, one per location, front to back: exact matches (yellow), ^~ /api/
 * (pink), the pictures regex (orange), /menu/ (violet) and / (white). Behind the gates: the café's app (pink), its
 * pictures (orange slabs) and its web pages (white slabs). A request is a small white box; a redirect is a yellow box
 * on its way back to the laptop.
 */

const HIDDEN = -1.5;
const LAPTOP_X = -5.5;
const NGINX_X = -1.2;
const GATE_X = 1;
const DEST_X = 4;

const GATES = [
  { id: 'exact', z: -2, color: palette.yellow },
  { id: 'api', z: -1, color: palette.pink },
  { id: 'regex', z: 0, color: palette.orange },
  { id: 'menu', z: 1, color: palette.violet },
  { id: 'root', z: 2, color: '#ffffff' },
] as const;

const GATE_Z = Object.fromEntries(GATES.map((gate) => [gate.id, gate.z])) as Record<
  (typeof GATES)[number]['id'],
  number
>;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';

  // Where the request is: [x, z], or null to hide it.
  const request: [number, number] | null =
    step === 'matching-order'
      ? [DEST_X - 0.9, GATE_Z.regex]
      : step === 'caret-tilde'
        ? [DEST_X - 0.9, GATE_Z.api]
        : step === 'redirects'
          ? [GATE_X - 0.6, GATE_Z.exact]
          : step === 'rewrite-or-return'
            ? [DEST_X - 0.9, GATE_Z.api]
            : null;
  const rewriting = step === 'rewrite-or-return';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Your laptop and its lane to Nginx */}
      <Block
        position={[LAPTOP_X, 0.4, 0]}
        size={[1.2, 0.8, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block position={[-3.75, 0.02, 0]} size={[2.3, 0.04, 0.5]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* Nginx */}
      <Block
        position={[NGINX_X, 0.1, 0]}
        size={[2.4, 0.2, 5]}
        color={palette.teal}
        highlighted={highlight.has('nginx')}
        reducedMotion={reducedMotion}
      />

      {/* One gate per location, and a lane behind each */}
      {GATES.map((gate) => (
        <group key={gate.id}>
          <Block
            position={[GATE_X, 0.45, gate.z]}
            size={[0.3, 0.9, 0.7]}
            color={gate.color}
            highlighted={highlight.has(gate.id)}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[2.5, 0.02, gate.z]}
            size={[2.6, 0.04, 0.35]}
            color="#ffffff"
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* The café's app, behind the /api/ gate */}
      <Block
        position={[DEST_X, 0.7, GATE_Z.api]}
        size={[0.9, 1.4, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      {/* The pictures, behind the regex gate */}
      {[0.08, 0.22].map((y) => (
        <Block
          key={`picture-${y}`}
          position={[DEST_X, y, GATE_Z.regex]}
          size={[0.9, 0.12, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('pictures')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The web pages, behind the / gate */}
      {[0.08, 0.26, 0.44].map((y) => (
        <Block
          key={`page-${y}`}
          position={[DEST_X, y, GATE_Z.root]}
          size={[1, 0.14, 1]}
          color="#ffffff"
          highlighted={highlight.has('pages')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* rewrite: a violet bridge from the /menu/ gate back to the /api/ gate, inside Nginx */}
      <Block
        position={[GATE_X - 0.6, rewriting ? 0.35 : HIDDEN, (GATE_Z.menu + GATE_Z.api) / 2]}
        size={[0.2, 0.1, GATE_Z.menu - GATE_Z.api + 0.3]}
        color={palette.violet}
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />

      {/* The request */}
      <Block
        position={[request?.[0] ?? 0, request ? 0.3 : HIDDEN, request?.[1] ?? 0]}
        size={[0.3, 0.3, 0.3]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />

      {/* A redirect on its way back to the laptop */}
      <Block
        position={[LAPTOP_X + 1.3, step === 'redirects' ? 0.3 : HIDDEN, 0]}
        size={[0.45, 0.35, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('redirect')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
