import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './configmaps-and-secrets.meta';

/**
 * Kubernetes Fundamentals · ConfigMaps & Secrets — the cluster as a platform.
 * Configuration cards (a teal ConfigMap and a yellow Secret) stand at the back;
 * lines carry them into the café Pods at the front as environment variables,
 * and into a third Pod as files. Changing the ConfigMap turns its card orange.
 */

const STEPS = [
  'settings-outside',
  'create-config',
  'env-vars',
  'secret-in-action',
  'mount-as-files',
  'change-a-setting',
  'tidy-up',
] as const;

const CARD_Z = -1.5;
const POD_Z = 1.3;
const CONFIG_X = -2.6;
const SECRET_X = -0.6;
const POD_A_X = -2.6;
const POD_B_X = -0.6;
const FILES_X = 3;

interface LineProps {
  highlighted: boolean;
  reducedMotion: boolean;
  color: string;
  y: number;
}

/** A thin bar running front to back (along z) at a given x. */
function LineZ({ x, from, to, ...rest }: LineProps & { x: number; from: number; to: number }) {
  return (
    <Block
      position={[x, rest.y, (from + to) / 2]}
      size={[0.1, 0.1, Math.abs(to - from)]}
      color={rest.color}
      highlighted={rest.highlighted}
      reducedMotion={rest.reducedMotion}
    />
  );
}

/** A thin bar running left to right (along x) at a given z. */
function LineX({ z, from, to, ...rest }: LineProps & { z: number; from: number; to: number }) {
  return (
    <Block
      position={[(from + to) / 2, rest.y, z]}
      size={[Math.abs(to - from), 0.1, 0.1]}
      color={rest.color}
      highlighted={rest.highlighted}
      reducedMotion={rest.reducedMotion}
    />
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const tidy = stepId === 'tidy-up';
  const showImage = index <= 1 || tidy;
  const cards = index >= 1 && !tidy;
  const pods = index >= 2 && !tidy;
  const secretLinks = index >= 3 && !tidy;
  const filesPod = index >= 4 && !tidy;
  const changed = stepId === 'change-a-setting';
  const configColor = changed ? palette.orange : palette.teal;
  const r = { reducedMotion };

  return (
    <>
      <Lights />
      <Floor />
      {/* The cluster */}
      <Block
        position={[0, 0.15, 0]}
        size={[10, 0.3, 5]}
        color={palette.slate}
        highlighted={highlight.has('cluster')}
        {...r}
      />
      {/* The image: code only, no settings */}
      {showImage ? (
        <Block
          position={[0, 0.8, 0.6]}
          size={[1, 1, 1]}
          color={palette.pink}
          highlighted={highlight.has('image')}
          {...r}
        />
      ) : null}
      {cards ? (
        <>
          {/* ConfigMap card: cafe-config */}
          <Block
            position={[CONFIG_X, 1.1, CARD_Z]}
            size={[1.4, 1.6, 0.12]}
            color={configColor}
            highlighted={highlight.has('configmap')}
            {...r}
          />
          {/* Secret card: cafe-secret, with a padlock */}
          <Block
            position={[SECRET_X, 1.1, CARD_Z]}
            size={[1.4, 1.6, 0.12]}
            color={palette.yellow}
            highlighted={highlight.has('secret')}
            {...r}
          />
          <Block
            position={[SECRET_X, 1, CARD_Z + 0.1]}
            size={[0.35, 0.35, 0.1]}
            color={palette.slate}
            highlighted={highlight.has('secret')}
            {...r}
          />
          {/* Made from the command line: cafe-specials and cafe-wifi */}
          <Block
            position={[-4.2, 0.8, CARD_Z]}
            size={[0.8, 1, 0.1]}
            color={palette.teal}
            highlighted={highlight.has('specials')}
            {...r}
          />
          <Block
            position={[1, 0.8, CARD_Z]}
            size={[0.8, 1, 0.1]}
            color={palette.yellow}
            highlighted={highlight.has('wifi')}
            {...r}
          />
        </>
      ) : null}
      {pods ? (
        <>
          {/* Two café Pods from the Deployment */}
          <Block
            position={[POD_A_X, 0.8, POD_Z]}
            size={[1, 1, 1]}
            color={palette.pink}
            highlighted={highlight.has('pod-a')}
            {...r}
          />
          <Block
            position={[POD_B_X, 0.8, POD_Z]}
            size={[1, 1, 1]}
            color={palette.pink}
            highlighted={highlight.has('pod-b')}
            {...r}
          />
          {/* ConfigMap → environment variables (envFrom): stay teal, because env vars keep the old value until a restart */}
          <LineZ
            x={CONFIG_X}
            from={CARD_Z + 0.06}
            to={-0.7}
            y={0.45}
            color={palette.teal}
            highlighted={highlight.has('configmap')}
            {...r}
          />
          <LineX
            z={-0.7}
            from={POD_A_X - 0.2}
            to={POD_B_X - 0.2}
            y={0.45}
            color={palette.teal}
            highlighted={highlight.has('configmap')}
            {...r}
          />
          <LineZ
            x={POD_A_X - 0.2}
            from={-0.7}
            to={POD_Z - 0.5}
            y={0.45}
            color={palette.teal}
            highlighted={highlight.has('env-a')}
            {...r}
          />
          <LineZ
            x={POD_B_X - 0.2}
            from={-0.7}
            to={POD_Z - 0.5}
            y={0.45}
            color={palette.teal}
            highlighted={highlight.has('env-b')}
            {...r}
          />
        </>
      ) : null}
      {secretLinks ? (
        <>
          {/* Secret → ADMIN_TOKEN (secretKeyRef) */}
          <LineZ
            x={SECRET_X}
            from={CARD_Z + 0.06}
            to={-0.3}
            y={0.55}
            color={palette.yellow}
            highlighted={highlight.has('secret')}
            {...r}
          />
          <LineX
            z={-0.3}
            from={POD_A_X + 0.2}
            to={POD_B_X + 0.2}
            y={0.55}
            color={palette.yellow}
            highlighted={highlight.has('secret')}
            {...r}
          />
          <LineZ
            x={POD_A_X + 0.2}
            from={-0.3}
            to={POD_Z - 0.5}
            y={0.55}
            color={palette.yellow}
            highlighted={highlight.has('secret-a')}
            {...r}
          />
          <LineZ
            x={POD_B_X + 0.2}
            from={-0.3}
            to={POD_Z - 0.5}
            y={0.55}
            color={palette.yellow}
            highlighted={highlight.has('secret-b')}
            {...r}
          />
        </>
      ) : null}
      {filesPod ? (
        <>
          {/* cafe-files: the ConfigMap mounted as files in /etc/cafe */}
          <Block
            position={[FILES_X, 0.8, POD_Z]}
            size={[1.1, 1.1, 1.1]}
            color={palette.violet}
            opacity={0.55}
            highlighted={highlight.has('files-pod')}
            {...r}
          />
          <Block position={[FILES_X - 0.2, 0.8, POD_Z]} size={[0.05, 0.6, 0.5]} color={configColor} {...r} />
          <Block position={[FILES_X + 0.2, 0.8, POD_Z]} size={[0.05, 0.6, 0.5]} color={configColor} {...r} />
          <LineX
            z={-1.1}
            from={CONFIG_X}
            to={FILES_X}
            y={0.35}
            color={configColor}
            highlighted={highlight.has('files-link')}
            {...r}
          />
          <LineZ
            x={FILES_X}
            from={-1.1}
            to={POD_Z - 0.55}
            y={0.35}
            color={configColor}
            highlighted={highlight.has('files-link')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
