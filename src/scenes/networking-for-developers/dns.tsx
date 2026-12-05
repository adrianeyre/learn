import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './dns.meta';

/**
 * Networking for Developers · DNS — the toolbox (teal) asks Docker's resolver (violet), which asks the café's DNS
 * server (orange), for the proxy's (yellow) address. A grey block is the question and then the answer. Record cards
 * stack on the DNS server, a cache grows on the resolver, and /etc/hosts (pink) sends the name to menu-1 instead.
 */

const STEPS = [
  'names-to-addresses',
  'resolving-a-name',
  'reading-dig',
  'a-and-aaaa',
  'cname-mx-txt',
  'ttl-and-caching',
  'etc-hosts',
] as const;

const TOOLBOX_X = -4.5;
const RESOLVER_X = -1.5;
const DNS_X = 1.5;
const PROXY_X = 4.5;
const HIDDEN = -1.5;
const LINK_Y = 0.5;

/** Moves a position below the floor when it shouldn't be seen, so Blocks slide in and out. */
function shown(position: Vec3, visible: boolean): Vec3 {
  return visible ? position : [position[0], HIDDEN, position[2]];
}

/** A thin bar lying along the x axis between two points, for a network link. */
function link(from: number, to: number, visible: boolean, z = 0): { position: Vec3; size: Vec3 } {
  return { position: shown([(from + to) / 2, LINK_Y, z], visible), size: [Math.abs(to - from), 0.1, 0.1] };
}

const RECORDS = [
  { id: 'record-a', color: palette.yellow, from: 3 },
  { id: 'record-aaaa', color: palette.teal, from: 3 },
  { id: 'record-cname', color: palette.violet, from: 4 },
  { id: 'record-mx', color: palette.orange, from: 4 },
  { id: 'record-txt', color: palette.pink, from: 4 },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const servers = index >= 1;
  const hosts = index >= 6;

  // Where the grey question/answer block is: beside the toolbox, at the DNS server, or back home.
  let messageX = TOOLBOX_X + 1;
  if (index === 1) messageX = DNS_X - 1;
  const message: Vec3 = shown([messageX, 1.1, 0.9], index >= 0 && index <= 2);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The toolbox, where the question starts */}
      <Block
        position={[TOOLBOX_X, 0.6, 0]}
        size={[1.2, 1.2, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('toolbox')}
        reducedMotion={reducedMotion}
      />

      {/* Docker's resolver, 127.0.0.11, with its cache */}
      <Block
        position={shown([RESOLVER_X, 0.5, 0], servers)}
        size={[1.1, 1, 1.1]}
        color={palette.violet}
        highlighted={highlight.has('resolver')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([RESOLVER_X, 1.35, 0], index >= 5)}
        size={[0.8, 0.7, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('cache')}
        reducedMotion={reducedMotion}
      />

      {/* The café's DNS server, 172.30.80.53, with a card per record */}
      <Block
        position={shown([DNS_X, 0.5, 0], servers)}
        size={[1.3, 1, 1.3]}
        color={palette.orange}
        highlighted={highlight.has('dns-server')}
        reducedMotion={reducedMotion}
      />
      {RECORDS.map((record, i) => (
        <Block
          key={record.id}
          position={shown([DNS_X, 1.1 + i * 0.18, 0], index >= record.from)}
          size={[1.1, 0.14, 1.1]}
          color={record.color}
          highlighted={highlight.has(record.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The proxy, 172.30.80.10: what the name really points at */}
      <Block
        position={[PROXY_X, 0.6, 0]}
        size={[1.2, 1.2, 1.2]}
        color={palette.yellow}
        highlighted={highlight.has('proxy')}
        reducedMotion={reducedMotion}
      />

      {/* Links: toolbox to resolver to DNS server */}
      <Block
        {...link(TOOLBOX_X + 0.6, RESOLVER_X - 0.55, servers)}
        color={palette.slate}
        highlighted={highlight.has('links')}
        reducedMotion={reducedMotion}
      />
      <Block
        {...link(RESOLVER_X + 0.55, DNS_X - 0.65, servers)}
        color={palette.slate}
        highlighted={highlight.has('links')}
        reducedMotion={reducedMotion}
      />

      {/* The question, then the answer */}
      <Block
        position={message}
        size={[0.45, 0.45, 0.45]}
        color={palette.slate}
        highlighted={highlight.has('message')}
        reducedMotion={reducedMotion}
      />

      {/* /etc/hosts beside the toolbox, sending the name straight to menu-1 */}
      <Block
        position={shown([TOOLBOX_X, 0.15, 1.6], hosts)}
        size={[0.9, 0.3, 0.7]}
        color={palette.pink}
        highlighted={highlight.has('hosts')}
        reducedMotion={reducedMotion}
      />
      <Block
        {...link(TOOLBOX_X + 0.45, PROXY_X - 0.5, hosts, 2.4)}
        color={palette.pink}
        highlighted={highlight.has('hosts')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([PROXY_X, 0.5, 2.4], hosts)}
        size={[1, 1, 1]}
        color={palette.orange}
        highlighted={highlight.has('menu-1')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
