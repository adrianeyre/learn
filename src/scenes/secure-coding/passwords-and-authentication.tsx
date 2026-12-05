import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './passwords-and-authentication.meta';

/**
 * Secure Coding · Passwords & Authentication — a password on the left goes through a hash into the store of hashes
 * on the right. First a thin MD5 gate, with identical hashes for Sam and Priya and a stream of guesses pouring
 * through; then a salt shaker and a big, slow scrypt machine, and different hashes. In front, the login desk shows
 * two different failure signs, then one; a session card with an expiry timer; and finally a second factor.
 */

const ORDER = [
  'never-store-passwords',
  'see-the-weak-hashes',
  'slow-salted-hashes',
  'login-that-leaks',
  'test-then-fix',
  'replay-the-attack',
  'sessions-and-tokens',
  'more-than-a-password',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const DESK_Z = 2.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const salted = reached(stepId, 'slow-salted-hashes');
  const guessing = stepId === 'see-the-weak-hashes' || stepId === 'slow-salted-hashes';
  const desk = reached(stepId, 'login-that-leaks');
  const tested = reached(stepId, 'test-then-fix');
  const oneAnswer = reached(stepId, 'replay-the-attack');
  const session = reached(stepId, 'sessions-and-tokens');
  const secondFactor = stepId === 'more-than-a-password';

  // Hash heights on the shelf: Sam and Priya match until the salt makes every hash different.
  const hashes: readonly { id: string; z: number; h: number }[] = [
    { id: 'hash-sam', z: -0.8, h: salted ? 0.9 : 0.6 },
    { id: 'hash-priya', z: 0, h: salted ? 0.45 : 0.6 },
    { id: 'hash-martin', z: 0.8, h: salted ? 0.7 : 0.35 },
  ];

  const guessX = (n: number) => (salted ? -3.2 - n * 0.4 : -1.8 + n * 0.55);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The password */}
      <Block
        position={[-4, 0.3, 0]}
        size={[0.8, 0.6, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('password')}
        reducedMotion={reducedMotion}
      />

      {/* A second factor: a small phone beside the password */}
      <Block
        position={secondFactor ? [-4, 0.45, 1.2] : [-4, HIDDEN_Y, 1.2]}
        size={[0.35, 0.9, 0.12]}
        color={palette.violet}
        highlighted={highlight.has('second-factor')}
        reducedMotion={reducedMotion}
      />

      {/* MD5: a thin gate, until it's replaced by scrypt */}
      <Block
        position={[-0.6, salted ? HIDDEN_Y : 0.6, 0]}
        size={[0.12, 1.2, 1.4]}
        color={palette.orange}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />
      {/* scrypt: a big, slow machine */}
      <Block
        position={[-0.6, salted ? 0.9 : HIDDEN_Y, 0]}
        size={[1.6, 1.8, 1.8]}
        color={palette.orange}
        highlighted={highlight.has('machine')}
        reducedMotion={reducedMotion}
      />
      {/* The salt shaker above the way in */}
      <Block
        position={salted ? [-2, 1.6, 0] : [-2, HIDDEN_Y, 0]}
        size={[0.35, 0.6, 0.35]}
        color={palette.teal}
        highlighted={highlight.has('salt')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((n) => (
        <Block
          key={`grain-${n}`}
          position={salted ? [-2 + (n - 1) * 0.12, 1.1 - n * 0.15, 0] : [-2, HIDDEN_Y, 0]}
          size={[0.07, 0.07, 0.07]}
          color={palette.teal}
          highlighted={highlight.has('salt')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* An attacker's guesses: they stream through the thin gate, then queue behind the slow machine */}
      {[0, 1, 2, 3, 4].map((n) => (
        <Block
          key={`guess-${n}`}
          position={guessing ? [guessX(n), 0.15, -0.2] : [-6, HIDDEN_Y, -0.2]}
          size={[0.25, 0.25, 0.25]}
          color={palette.pink}
          highlighted={highlight.has('guesses')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The store of hashes: a shelf with one block for each account */}
      <Block
        position={[3, 0.1, 0]}
        size={[1.6, 0.2, 2.6]}
        color={palette.slate}
        highlighted={highlight.has('store')}
        reducedMotion={reducedMotion}
      />
      {hashes.map((hash) => (
        <Block
          key={hash.id}
          position={[3, 0.2 + hash.h / 2, hash.z]}
          size={[0.6, hash.h, 0.5]}
          color={palette.violet}
          highlighted={highlight.has(hash.id) || highlight.has('store')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The login desk, and the check that compares two hashes */}
      <Block
        position={desk ? [1, 0.4, DESK_Z] : [1, HIDDEN_Y, DESK_Z]}
        size={[2.4, 0.8, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('desk')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={oneAnswer ? [1, 0.95, DESK_Z] : [1, HIDDEN_Y, DESK_Z]}
        size={[0.5, 0.3, 0.5]}
        color={palette.violet}
        highlighted={highlight.has('check')}
        reducedMotion={reducedMotion}
      />

      {/* Two failure signs: different before the fix, the same after */}
      <Block
        position={desk ? [-0.2, oneAnswer ? 1.1 : 1.3, DESK_Z + 0.6] : [-0.2, HIDDEN_Y, DESK_Z + 0.6]}
        size={[0.7, oneAnswer ? 0.5 : 0.9, 0.1]}
        color={oneAnswer ? palette.teal : palette.pink}
        highlighted={highlight.has('sign-unknown')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={desk ? [2.2, 1.1, DESK_Z + 0.6] : [2.2, HIDDEN_Y, DESK_Z + 0.6]}
        size={[0.7, 0.5, 0.1]}
        color={oneAnswer ? palette.teal : palette.orange}
        highlighted={highlight.has('sign-wrong')}
        reducedMotion={reducedMotion}
      />

      {/* The test robot */}
      <Block
        position={tested ? [-1.2, 0.35, DESK_Z] : [-1.2, HIDDEN_Y, DESK_Z]}
        size={[0.45, 0.7, 0.35]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={tested ? [-1.2, 0.9, DESK_Z] : [-1.2, HIDDEN_Y, DESK_Z]}
        size={[0.32, 0.32, 0.32]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />

      {/* A session card and its expiry timer */}
      <Block
        position={session ? [3.4, 0.1, DESK_Z] : [3.4, HIDDEN_Y, DESK_Z]}
        size={[0.6, 0.08, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('session')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={session ? [4.2, 0.35, DESK_Z] : [4.2, HIDDEN_Y, DESK_Z]}
        size={[0.3, 0.7, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('timer')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
