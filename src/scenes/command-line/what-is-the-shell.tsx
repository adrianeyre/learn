import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './what-is-the-shell.meta';

/**
 * The Command Line · What Is the Shell? — a terminal window with the shell in front of it. bash and zsh wait
 * beside it, Windows wraps them for WSL, the prompt lights up along the bottom of the window, the practice folder
 * rises from the floor, a command splits into its parts and the manual stands ready.
 */

const WINDOWS_BLUE = '#3d8bff';

/** The prompt's four parts: user, computer, folder and $. */
const PROMPT: readonly { x: number; width: number }[] = [
  { x: -1.55, width: 0.7 },
  { x: -0.7, width: 0.85 },
  { x: 0.55, width: 1.5 },
  { x: 1.5, width: 0.25 },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shells = stepId === 'bash-or-zsh' || stepId === 'windows-wsl';
  const wsl = stepId === 'windows-wsl';
  const prompt = stepId === 'reading-the-prompt';
  const practice = stepId === 'practice-repo';
  const parts = stepId === 'command-anatomy';
  const manual = stepId === 'getting-help';

  return (
    <>
      <Lights />
      <Floor />
      {/* The terminal: a window standing upright like a screen */}
      <Block
        position={[0, 1.5, -0.6]}
        size={[4.2, 2.6, 0.2]}
        color={palette.slate}
        highlighted={highlight.has('terminal')}
        reducedMotion={reducedMotion}
      />
      {/* The shell in front of it; it turns teal once we know it's bash */}
      <Block
        position={[0, 0.5, 0.5]}
        size={[1, 1, 1]}
        color={shells ? palette.teal : palette.violet}
        highlighted={highlight.has('shell') || highlight.has('bash')}
        reducedMotion={reducedMotion}
      />
      {/* zsh, the Mac's shell, waiting to one side */}
      <Block
        position={shells ? [1.6, 0.35, 0.8] : [1.6, -0.6, 0.8]}
        size={[0.7, 0.7, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('zsh')}
        reducedMotion={reducedMotion}
      />
      {/* Windows, wrapping the terminal and the shell for WSL */}
      {wsl ? (
        <Block
          position={[0, 1.5, 0]}
          size={[5.4, 3.2, 2.6]}
          color={WINDOWS_BLUE}
          opacity={0.25}
          highlighted={highlight.has('wsl')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The prompt, in four parts along the bottom of the window */}
      {PROMPT.map((part, i) => (
        <Block
          key={`prompt-${i}`}
          position={[part.x, prompt ? 0.55 : 0.4, prompt ? -0.42 : -0.6]}
          size={[part.width, 0.22, 0.12]}
          color={palette.yellow}
          highlighted={highlight.has('prompt')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The café's practice folder, rising from the floor */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`folder-${i}`}
          position={[-3.2, practice ? 0.2 + i * 0.42 : -0.5, 0.4]}
          size={[1.1, 0.34, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('practice-folder')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* A command split into its parts: command, option, argument */}
      {parts ? (
        <>
          <Block
            position={[-1.3, 0.25, 2]}
            size={[0.8, 0.5, 0.6]}
            color={palette.violet}
            highlighted={highlight.has('command-parts')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-0.2, 0.25, 2]}
            size={[0.6, 0.5, 0.6]}
            color={palette.yellow}
            highlighted={highlight.has('command-parts')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1.2, 0.25, 2]}
            size={[1.6, 0.5, 0.6]}
            color={palette.teal}
            highlighted={highlight.has('command-parts')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* The manual, standing like a book */}
      <Block
        position={[3.1, manual ? 1 : -1.2, 0]}
        size={[0.5, 2, 1.4]}
        color={palette.pink}
        highlighted={highlight.has('manual')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
