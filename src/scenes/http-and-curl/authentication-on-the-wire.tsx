import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './authentication-on-the-wire.meta';

/**
 * HTTP & curl · Authentication on the Wire — three callers on the left (the partner app, a barista, the kitchen
 * screen), each on its own lane to the café's API on the right. Each request is a white box with its credential on
 * top: a yellow API key, a pink Basic auth card or a teal Bearer token. A glass tunnel over the lanes is HTTPS, and a
 * grey block beside the path is an eavesdropper. For OAuth 2.0, an orange authorisation server at the back hands a
 * teal token to a fourth caller, Speedy Bikes, on a lane at the front.
 */

const HIDDEN = -1.5;
const CALLER_X = -4.5;
const API_X = 4.5;
const LANE_LENGTH = 7.6;

type CredentialId = 'api-key' | 'basic' | 'bearer';

const LANES: { id: CredentialId; z: number; caller: string; credential: string }[] = [
  { id: 'api-key', z: -1.2, caller: palette.slate, credential: palette.yellow },
  { id: 'basic', z: 0, caller: palette.slate, credential: palette.pink },
  { id: 'bearer', z: 1.2, caller: palette.slate, credential: palette.teal },
];
const SPEEDY_Z = 2.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const travelling: Record<CredentialId, boolean> = {
    'api-key': ['api-keys', 'why-https', 'choosing-a-scheme'].includes(step),
    basic: ['basic-auth', 'why-https', 'choosing-a-scheme'].includes(step),
    bearer: ['bearer-tokens', 'why-https', 'choosing-a-scheme'].includes(step),
  };
  const showTunnel = step === 'why-https' || step === 'choosing-a-scheme';
  const showEavesdropper = step === 'why-https';
  const showOauth = step === 'where-oauth-fits' || step === 'choosing-a-scheme';
  // The access token: at the authorisation server, then with Speedy Bikes on its way to the API.
  const tokenX = step === 'where-oauth-fits' ? -1 : 2.6;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The café's API */}
      <Block position={[API_X, 1, 0.4]} size={[1.3, 2, 4.6]} color={palette.violet} reducedMotion={reducedMotion} />

      {LANES.map((lane) => {
        const x = travelling[lane.id] ? 2.6 : CALLER_X + 1;
        return (
          <group key={lane.id}>
            {/* The caller */}
            <Block
              position={[CALLER_X, 0.5, lane.z]}
              size={[0.8, 1, 0.8]}
              color={lane.caller}
              highlighted={highlight.has('callers')}
              reducedMotion={reducedMotion}
            />
            {/* The lane */}
            <Block
              position={[0.2, 0.02, lane.z]}
              size={[LANE_LENGTH, 0.04, 0.5]}
              color="#ffffff"
              reducedMotion={reducedMotion}
            />
            {/* The request, and its credential on top */}
            <Block position={[x, 0.2, lane.z]} size={[0.6, 0.36, 0.45]} color="#ffffff" reducedMotion={reducedMotion} />
            <Block
              position={[x, 0.45, lane.z]}
              size={[0.45, 0.12, 0.35]}
              color={lane.credential}
              highlighted={highlight.has(lane.id)}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* HTTPS: a glass tunnel over the three lanes */}
      <Block
        position={[0.2, showTunnel ? 0.5 : HIDDEN - 1, 0]}
        size={[LANE_LENGTH - 1.2, 1, 3.4]}
        color={palette.teal}
        opacity={0.25}
        highlighted={highlight.has('tunnel')}
        reducedMotion={reducedMotion}
      />

      {/* An eavesdropper beside the path */}
      <Block
        position={[0.2, showEavesdropper ? 0.45 : HIDDEN, -2.5]}
        size={[0.6, 0.9, 0.6]}
        color={palette.slate}
        highlighted={highlight.has('eavesdropper')}
        reducedMotion={reducedMotion}
      />

      {/* OAuth 2.0: Speedy Bikes, its lane, the authorisation server and the access token */}
      <Block
        position={[CALLER_X, showOauth ? 0.5 : HIDDEN, SPEEDY_Z]}
        size={[0.8, 1, 0.8]}
        color={palette.pink}
        highlighted={highlight.has('oauth') || highlight.has('callers')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.2, showOauth ? 0.02 : HIDDEN, SPEEDY_Z]}
        size={[LANE_LENGTH, 0.04, 0.5]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1, showOauth ? 0.6 : HIDDEN, SPEEDY_Z + 1.3]}
        size={[1, 1.2, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('oauth')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[tokenX, showOauth ? 0.3 : HIDDEN, SPEEDY_Z]}
        size={[0.45, 0.12, 0.35]}
        color={palette.teal}
        highlighted={highlight.has('oauth')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
