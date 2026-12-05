import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './code-thats-easy-to-review.meta';

/**
 * Clean Code · Code That's Easy to Review — a huge grey crate (one big commit) on a track in front of a reviewer,
 * with a pink block (the hidden staff discount change) inside it. The crate splits into three small coloured
 * commits, labels rise above them, the pink block is lifted out and set apart, a description card stands up, and
 * speech blocks between the reviewer and the commits turn from grey to teal.
 */

const ORDER = [
  'reviewers-are-readers',
  'one-big-commit',
  'small-focused-commits',
  'commit-messages',
  'split-your-work',
  'pull-request-description',
  'review-kindly',
  'being-reviewed',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const COMMITS = [
  { x: -1.6, color: palette.violet, size: [0.9, 0.6, 0.9] },
  { x: 0, color: palette.orange, size: [1.1, 0.9, 1.0] },
  { x: 1.6, color: palette.yellow, size: [0.9, 0.7, 0.9] },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const split = reached(stepId, 'small-focused-commits');
  const labelled = reached(stepId, 'commit-messages');
  const liftedOut = reached(stepId, 'split-your-work');
  const described = reached(stepId, 'pull-request-description');
  const kind = reached(stepId, 'review-kindly');
  const reviewed = reached(stepId, 'being-reviewed');
  const seeThrough = stepId === 'one-big-commit';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The track */}
      <Block position={[0.5, 0.05, 0]} size={[8, 0.1, 1.4]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The reviewer: a body and a head, to the front left */}
      <Block
        position={[-4.2, 0.7, 2.2]}
        size={[0.6, 1.4, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('reviewer')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-4.2, 1.7, 2.2]}
        size={[0.5, 0.5, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('reviewer')}
        reducedMotion={reducedMotion}
      />

      {/* The one big commit: a huge crate, until it splits */}
      <Block
        position={[0, split ? HIDDEN_Y : 1.1, 0]}
        size={seeThrough ? [3.6, 2.0, 1.3] : [3.8, 2.2, 1.4]}
        color={palette.slate}
        highlighted={highlight.has('big')}
        reducedMotion={reducedMotion}
      />

      {/* The hidden staff discount change: inside the crate, then on the track, then set apart */}
      <Block
        position={liftedOut ? [3.6, 0.35, 1.6] : seeThrough ? [0.9, 2.4, 0] : [0.9, split ? 0.3 : 1.2, 0]}
        size={[0.45, 0.45, 0.45]}
        color={palette.pink}
        highlighted={highlight.has('hidden')}
        reducedMotion={reducedMotion}
      />

      {/* Three small commits, and their labels */}
      {COMMITS.map((commit, i) => {
        const [w, h, d] = commit.size;
        return (
          <group key={`commit-${i}`}>
            <Block
              position={[commit.x, split ? h / 2 + 0.1 : HIDDEN_Y, 0]}
              size={[w, h, d]}
              color={commit.color}
              highlighted={highlight.has('commits')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[commit.x, labelled ? h + 0.55 : HIDDEN_Y, 0]}
              size={[1.2, 0.25, 0.08]}
              color={palette.slate}
              highlighted={highlight.has('labels')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* The pull request description: a card standing at the front of the track */}
      <Block
        position={[-3, described ? 0.8 : HIDDEN_Y, 0.4]}
        size={[0.9, 1.4, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('description')}
        reducedMotion={reducedMotion}
      />

      {/* Review comments: speech blocks between the reviewer and the commits, grey then teal */}
      {[0, 1, 2].map((c) => (
        <Block
          key={`comment-${c}`}
          position={[-2.8 + c * 1.6, kind ? 1.9 : HIDDEN_Y, 1.6]}
          size={[0.7, 0.35, 0.1]}
          color={kind ? palette.teal : palette.slate}
          highlighted={highlight.has('comments')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The tests: a teal light on a post */}
      <Block
        position={[4.4, reviewed ? 0.6 : HIDDEN_Y, -0.8]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.4, reviewed ? 1.45 : HIDDEN_Y, -0.8]}
        size={[0.55, 0.45, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('tests')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
