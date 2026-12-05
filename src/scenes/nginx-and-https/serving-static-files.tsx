import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './serving-static-files.meta';

/**
 * Nginx & HTTPS · Serving Static Files — your laptop (slate, left) sends requests along a lane to Nginx (a teal
 * platform with an orange worker and a yellow mime.types list). On the right, the café's website on a white shelf,
 * root: index.html and menu.html (white), styles.css (violet) and two pictures (orange) at the back; the downloads
 * folder (slate) and 404.html (yellow) at the front. Requests are small white boxes; answers come back to the laptop
 * in the colour of the file sent. try_files shows as three teal stepping stones; a refused listing as a red lid.
 */

const HIDDEN = -1.5;
const LAPTOP_X = -5.5;
const NGINX_X = -1.5;
const SHELF_X = 3.2;
const BACK_Z = -0.9;
const FRONT_Z = 1.1;
const REFUSED_RED = '#e5484d';

const FILES = [
  { id: 'index', x: 1.8, color: '#ffffff', size: [0.5, 0.7, 0.12] },
  { id: 'menu', x: 2.5, color: '#ffffff', size: [0.5, 0.7, 0.12] },
  { id: 'css', x: 3.2, color: palette.violet, size: [0.5, 0.5, 0.3] },
  { id: 'latte', x: 3.9, color: palette.orange, size: [0.55, 0.45, 0.12] },
  { id: 'logo', x: 4.6, color: palette.orange, size: [0.45, 0.45, 0.12] },
] as const;

const TRY_XS = [1.7, 2.6, 3.5] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';

  // Where the request is, or null to hide it.
  const request: [number, number] | null =
    step === 'where-files-live'
      ? [2.5, BACK_Z + 0.5]
      : step === 'try-files'
        ? [TRY_XS[2], 0.1]
        : step === 'custom-404'
          ? [4.4, FRONT_Z - 0.6]
          : step === 'directory-listings'
            ? [1.3, FRONT_Z]
            : null;

  // Answers on their way back to the laptop: one colour for each file type.
  const answers: { color: string; x: number }[] =
    step === 'root-and-index'
      ? [{ color: '#ffffff', x: LAPTOP_X + 1.2 }]
      : step === 'content-types'
        ? [
            { color: '#ffffff', x: LAPTOP_X + 1.2 },
            { color: palette.violet, x: LAPTOP_X + 1.9 },
            { color: palette.orange, x: LAPTOP_X + 2.6 },
          ]
        : step === 'custom-404'
          ? [{ color: palette.yellow, x: LAPTOP_X + 1.2 }]
          : [];
  const answerSlots = [0, 1, 2];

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
      <Block position={[-3.6, 0.02, 0]} size={[3.2, 0.04, 0.5]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* Nginx, its worker and the mime.types list */}
      <Block
        position={[NGINX_X, 0.1, 0]}
        size={[2.2, 0.2, 2.4]}
        color={palette.teal}
        highlighted={highlight.has('nginx')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NGINX_X + 0.4, 0.5, 0.3]}
        size={[0.6, 0.6, 0.6]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />
      {[0.28, 0.4, 0.52].map((y) => (
        <Block
          key={`mime-${y}`}
          position={[NGINX_X - 0.5, y, -0.7]}
          size={[0.8, 0.1, 0.6]}
          color={palette.yellow}
          highlighted={highlight.has('mime')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Lane from Nginx to the shelf */}
      <Block position={[0.55, 0.02, 0]} size={[1.9, 0.04, 0.5]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* root: the shelf the website sits on */}
      <Block
        position={[SHELF_X, 0.075, 0]}
        size={[4.2, 0.15, 3.4]}
        color="#ffffff"
        highlighted={highlight.has('root')}
        reducedMotion={reducedMotion}
      />

      {/* The pages, style sheet and pictures */}
      {FILES.map((file) => (
        <Block
          key={file.id}
          position={[file.x, 0.15 + file.size[1] / 2, BACK_Z]}
          size={[file.size[0], file.size[1], file.size[2]]}
          color={file.color}
          highlighted={highlight.has(file.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The downloads folder (no index.html) and the café's 404 page */}
      <Block
        position={[2.2, 0.4, FRONT_Z]}
        size={[1, 0.5, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('downloads')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.4, 0.5, FRONT_Z]}
        size={[0.6, 0.7, 0.12]}
        color={palette.yellow}
        highlighted={highlight.has('page404')}
        reducedMotion={reducedMotion}
      />

      {/* try_files: the file, the folder, then the fallback */}
      {TRY_XS.map((x) => (
        <Block
          key={`try-${x}`}
          position={[x, step === 'try-files' ? 0.2 : HIDDEN, 0.1]}
          size={[0.45, 0.08, 0.45]}
          color={palette.teal}
          highlighted={highlight.has('tries')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* autoindex off: a red lid on the downloads folder */}
      <Block
        position={[2.2, step === 'directory-listings' ? 0.75 : HIDDEN, FRONT_Z]}
        size={[1.15, 0.15, 1.05]}
        color={REFUSED_RED}
        reducedMotion={reducedMotion}
      />

      {/* The request, and the answers coming back */}
      <Block
        position={[request?.[0] ?? 0, request ? 0.45 : HIDDEN, request?.[1] ?? 0]}
        size={[0.3, 0.3, 0.3]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      {answerSlots.map((slot) => {
        const answer = answers[slot];
        return (
          <Block
            key={`answer-${slot}`}
            position={[answer?.x ?? LAPTOP_X + 1.2, answer ? 0.3 : HIDDEN, 0]}
            size={[0.45, 0.35, 0.4]}
            color={answer?.color ?? '#ffffff'}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
