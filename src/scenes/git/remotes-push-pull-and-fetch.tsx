import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './remotes-push-pull-and-fetch.meta';

/**
 * Git · Remotes: Push, Pull & Fetch — three platforms, each a repository with
 * a row of commit cubes: yours (front left), the remote (back) and Sam's clone
 * (front right). Commits travel between them as the Steps push, fetch and
 * pull, and a barrier blocks a push until the remote's new commit is merged.
 */

const LOCAL: Vec3 = [-3.3, 0, 1.5];
const REMOTE: Vec3 = [0, 0, -2.5];
const TEAMMATE: Vec3 = [3.3, 0, 1.5];

const CUBE = 0.45;
const PLATFORM = '#efeaf9';
const SPACING = 0.7;

type CommitId = 'h1' | 'h2' | 'iced' | 'bank' | 'refills' | 'honey' | 'merge';

const COLOURS: Record<CommitId, string> = {
  h1: palette.slate,
  h2: palette.slate,
  iced: palette.orange,
  bank: palette.teal,
  refills: palette.yellow,
  honey: palette.pink,
  merge: palette.violet,
};

/** A commit in a row: its column, an optional sideways offset (for a side branch) and whether it is only fetched. */
interface Placed {
  id: CommitId;
  column: number;
  offsetZ?: number;
  ghost?: boolean;
}

interface RepoState {
  commits: readonly Placed[];
  /** Column of the local `main` marker, and of the `origin/main` tag (local repository only). */
  main?: number;
  tracking?: number;
}

const row = (ids: readonly CommitId[]): Placed[] => ids.map((id, column) => ({ id, column }));

const BASE: CommitId[] = ['h1', 'h2'];

function localState(stepId: string | null): RepoState {
  switch (stepId) {
    case 'push':
    case 'teammate-pushes':
      return { commits: row([...BASE, 'iced']), main: 2, tracking: 2 };
    case 'fetch':
      return { commits: [...row([...BASE, 'iced']), { id: 'bank', column: 3, ghost: true }], main: 2, tracking: 3 };
    case 'pull':
      return { commits: row([...BASE, 'iced', 'bank']), main: 3, tracking: 3 };
    case 'rejected-push':
      return {
        commits: [
          ...row([...BASE, 'iced', 'bank']),
          { id: 'honey', column: 4, offsetZ: 0.35 },
          { id: 'refills', column: 4, offsetZ: -0.35 },
          { id: 'merge', column: 5 },
        ],
        main: 5,
        tracking: 4,
      };
    default:
      return { commits: row(BASE), main: 1, tracking: 1 };
  }
}

function remoteState(stepId: string | null): RepoState {
  switch (stepId) {
    case 'push':
      return { commits: row([...BASE, 'iced']) };
    case 'teammate-pushes':
    case 'fetch':
    case 'pull':
      return { commits: row([...BASE, 'iced', 'bank']) };
    case 'rejected-push':
      return { commits: row([...BASE, 'iced', 'bank', 'refills']) };
    default:
      return { commits: row(BASE) };
  }
}

function teammateState(stepId: string | null): RepoState | null {
  switch (stepId) {
    case 'teammate-pushes':
    case 'fetch':
    case 'pull':
      return { commits: row([...BASE, 'iced', 'bank']) };
    case 'rejected-push':
      return { commits: row([...BASE, 'iced', 'bank', 'refills']) };
    default:
      return null;
  }
}

const columnX = (at: Vec3, column: number) => at[0] - 1.8 + column * SPACING;

interface RepoProps {
  name: string;
  at: Vec3;
  state: RepoState;
  highlight: ReadonlySet<string>;
  reducedMotion: boolean;
}

/** One repository: a platform with a row of commit cubes and, for the local one, its branch markers. */
function Repository({ name, at, state, highlight, reducedMotion }: RepoProps) {
  const lit = highlight.has(name);
  return (
    <>
      <Block
        position={[at[0], 0.1, at[2]]}
        size={[4.6, 0.2, 1.8]}
        color={PLATFORM}
        highlighted={lit}
        reducedMotion={reducedMotion}
      />
      {state.commits.map((c) => (
        <Block
          key={c.id}
          position={[columnX(at, c.column), 0.2 + CUBE / 2, at[2] + (c.offsetZ ?? 0)]}
          size={[CUBE, CUBE, CUBE]}
          color={COLOURS[c.id]}
          opacity={c.ghost ? 0.35 : 1}
          highlighted={highlight.has(c.id)}
          reducedMotion={reducedMotion}
        />
      ))}
      {state.main !== undefined ? (
        <Block
          position={[columnX(at, state.main), 1.05, at[2]]}
          size={[0.3, 0.5, 0.3]}
          color={palette.slate}
          highlighted={highlight.has('main-pointer')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {state.tracking !== undefined ? (
        <Block
          position={[columnX(at, state.tracking), 0.25, at[2] + 0.75]}
          size={[0.55, 0.1, 0.3]}
          color={palette.slate}
          opacity={0.6}
          highlighted={highlight.has('tracking')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const teammate = teammateState(stepId);
  return (
    <>
      <Lights />
      <Floor size={16} />
      <Repository
        name="local"
        at={LOCAL}
        state={localState(stepId)}
        highlight={highlight}
        reducedMotion={reducedMotion}
      />
      <Repository
        name="remote"
        at={REMOTE}
        state={remoteState(stepId)}
        highlight={highlight}
        reducedMotion={reducedMotion}
      />
      {teammate ? (
        <Repository
          name="teammate"
          at={TEAMMATE}
          state={teammate}
          highlight={highlight}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The remote refuses a push that isn't built on its latest commit */}
      {stepId === 'rejected-push' ? (
        <Block
          position={[-1.7, 0.7, -0.5]}
          size={[1.8, 1.4, 0.12]}
          color={palette.pink}
          opacity={0.45}
          highlighted={highlight.has('barrier')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
