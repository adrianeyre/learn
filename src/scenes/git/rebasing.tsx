import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './rebasing.meta';

/**
 * Git · Rebasing — main runs along the front row and a two-commit branch
 * forks off the base on a back row. The branch's commits are replayed one by
 * one onto the tip of main, leaving faded ghosts behind; then a merged history
 * is shown beside the straight rebased line, and a replay that stops on a
 * conflict.
 */

const HIGHLIGHT_EMISSIVE = '#ffe066';
const SIZE = 0.6;
const Y = 0.1 + SIZE / 2;
const BACK_Z = -1.8;
const BASE_X = -3;
const MAIN_XS = [-2, -1, 0] as const;
const BRANCH_XS = [-2, -1] as const;
const REPLAYED_XS = [1, 2] as const;
/** Where the merged history sits in the "Rebase or merge?" Step. */
const MERGE_Z = -3.4;
const MERGE_BACK_Z = -4.8;

interface ReplayProps {
  from: Vec3;
  to: Vec3;
  /** Seconds to wait after appearing before moving, so commits replay one at a time. */
  delay: number;
  highlighted: boolean;
  reducedMotion: boolean;
}

/** A replayed commit: lifts off its old spot, then flies to its new one after `delay`. */
function ReplayedCommit({ from, to, delay, highlighted, reducedMotion }: ReplayProps) {
  const ref = useRef<Mesh>(null);
  const born = useRef<number | null>(null);
  useFrame((state, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    born.current ??= state.clock.elapsedTime;
    const waited = state.clock.elapsedTime - born.current;
    const target: Vec3 = reducedMotion || waited > delay ? to : [from[0], from[1] + 1.2, from[2]];
    const t = reducedMotion ? 1 : 1 - Math.exp(-delta * 4);
    mesh.position.x += (target[0] - mesh.position.x) * t;
    mesh.position.y += (target[1] - mesh.position.y) * t;
    mesh.position.z += (target[2] - mesh.position.z) * t;
  });
  return (
    <mesh ref={ref} position={[...(reducedMotion ? to : from)]} castShadow>
      <boxGeometry args={[SIZE, SIZE, SIZE]} />
      <meshStandardMaterial
        color={palette.violet}
        emissive={highlighted ? HIGHLIGHT_EMISSIVE : '#000000'}
        emissiveIntensity={highlighted ? 0.45 : 0}
        roughness={0.55}
      />
    </mesh>
  );
}

interface RowProps {
  z: number;
  xs: readonly number[];
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
  opacity?: number;
  size?: number;
}

/** A row of commit cubes at depth `z`. */
function CommitRow({ z, xs, color, highlighted, reducedMotion, opacity = 1, size = SIZE }: RowProps) {
  return (
    <>
      {xs.map((x) => (
        <Block
          key={x}
          position={[x, 0.1 + size / 2, z]}
          size={[size, size, size]}
          color={color}
          opacity={opacity}
          highlighted={highlighted}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

/** A thin grey track joining commits, from x `x1` to `x2` at depth `z`. */
function Track({ x1, x2, z, reducedMotion }: { x1: number; x2: number; z: number; reducedMotion: boolean }) {
  return (
    <Block
      position={[(x1 + x2) / 2, 0.05, z]}
      size={[x2 - x1, 0.1, 0.18]}
      color={palette.slate}
      reducedMotion={reducedMotion}
    />
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const replaying = stepId === 'replay-the-commits';
  const rebased = replaying || stepId === 'new-commit-ids' || stepId === 'rebase-or-merge';
  const fastForwarded = stepId === 'new-commit-ids' || stepId === 'rebase-or-merge';
  const comparing = stepId === 'rebase-or-merge';
  const stopped = stepId === 'stop-and-abort';
  const line = highlight.has('straight-line');
  const tipX = rebased ? REPLAYED_XS[1] : MAIN_XS[2];
  const branchFlag: Vec3 = rebased ? [REPLAYED_XS[1], 1.45, 0] : [BRANCH_XS[1], 1.1, BACK_Z];
  const mainFlag: Vec3 = [fastForwarded ? REPLAYED_XS[1] : MAIN_XS[2], 1.1, 0];

  return (
    <>
      <Lights />
      <Floor size={16} />
      {/* main: the base, then the newer main commits along the front row */}
      <Track x1={BASE_X} x2={tipX} z={0} reducedMotion={reducedMotion} />
      <Block
        position={[BASE_X, Y, 0]}
        size={[SIZE, SIZE, SIZE]}
        color={palette.slate}
        highlighted={highlight.has('base') || line}
        reducedMotion={reducedMotion}
      />
      <CommitRow z={0} xs={MAIN_XS} color={palette.teal} highlighted={line} reducedMotion={reducedMotion} />
      {/* The branch's original commits on the back row: solid, then faded ghosts once replayed */}
      {comparing ? null : (
        <>
          <Block
            position={[BASE_X, 0.05, BACK_Z / 2]}
            size={[0.18, 0.1, -BACK_Z]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <Track x1={BASE_X} x2={BRANCH_XS[1]} z={BACK_Z} reducedMotion={reducedMotion} />
          <CommitRow
            z={BACK_Z}
            xs={BRANCH_XS}
            color={rebased ? palette.slate : palette.orange}
            opacity={rebased ? 0.3 : 1}
            highlighted={highlight.has('branch')}
            reducedMotion={reducedMotion}
          />
        </>
      )}
      {/* The replayed commits, landing one at a time on the tip of main */}
      {rebased
        ? BRANCH_XS.map((x, i) => (
            <ReplayedCommit
              key={x}
              from={[x, Y, BACK_Z]}
              to={[REPLAYED_XS[i]!, Y, 0]}
              delay={replaying ? 0.6 + i * 1.2 : 0}
              highlighted={highlight.has('replayed') || line}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {/* Branch labels: yellow for main, pink for the loyalty card branch */}
      {comparing || stopped ? null : (
        <>
          <Block
            position={mainFlag}
            size={[0.7, 0.22, 0.12]}
            color={palette.yellow}
            highlighted={highlight.has('main')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={branchFlag}
            size={[0.7, 0.22, 0.12]}
            color={palette.pink}
            highlighted={highlight.has('branch')}
            reducedMotion={reducedMotion}
          />
        </>
      )}
      {/* "Rebase or merge?": the same work joined by a merge commit, further back */}
      {comparing ? (
        <>
          <Track x1={BASE_X} x2={1} z={MERGE_Z} reducedMotion={reducedMotion} />
          <Track x1={BASE_X} x2={1} z={MERGE_BACK_Z} reducedMotion={reducedMotion} />
          <Block
            position={[BASE_X, Y, MERGE_Z]}
            size={[SIZE, SIZE, SIZE]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <CommitRow z={MERGE_Z} xs={MAIN_XS} color={palette.teal} highlighted={false} reducedMotion={reducedMotion} />
          <CommitRow
            z={MERGE_BACK_Z}
            xs={BRANCH_XS}
            color={palette.orange}
            highlighted={false}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1, 0.1 + 0.45, (MERGE_Z + MERGE_BACK_Z) / 2]}
            size={[0.9, 0.9, -MERGE_BACK_Z + MERGE_Z + 0.9]}
            color={palette.pink}
            highlighted={highlight.has('merge-commit')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* A replay that has stopped: a commit blocked above the line by a conflict */}
      {stopped ? (
        <>
          <Block
            position={[1, 1.9, 0]}
            size={[SIZE, SIZE, SIZE]}
            color={palette.pink}
            highlighted={highlight.has('conflict')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1, 1.1, 0]}
            size={[1.1, 0.14, 1.1]}
            color={palette.yellow}
            highlighted={highlight.has('conflict')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
