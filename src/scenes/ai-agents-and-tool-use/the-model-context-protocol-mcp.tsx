import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './the-model-context-protocol-mcp.meta';

/**
 * AI Agents & Tool Use · The Model Context Protocol (MCP) — an MCP host holding one client for each of three café
 * servers (menu, stock and bookings). First only the servers show, then each gets the same MCP socket; the host and
 * its clients appear, joined to the servers by stdio lines; the tools, resources and prompt sit on top of the
 * servers; a message travels to the stock server; and an unknown server stands apart, not connected.
 */

const HIDDEN_Y = -2;
const MENU_Z = -2.4;
const STOCK_Z = 0;
const BOOKINGS_Z = 2.4;
const ROWS = [MENU_Z, STOCK_Z, BOOKINGS_Z]; // z of the menu, stock and bookings servers
const SERVER_X = 3;
const SERVER_SIZE: Vec3 = [1.6, 1.4, 1.6];
const SERVER_TOP = SERVER_SIZE[1];
const HOST_X = -4.5;
const CLIENT_X = -3.45;
const LINK_Y = 0.8;
const LINK_START = CLIENT_X + 0.3;
const LINK_END = SERVER_X - SERVER_SIZE[0] / 2 - 0.25;

/** What sits on top of each server: tools (yellow cubes), resources (pink tiles) and prompts (purple tiles). */
const TOOLS: Vec3[] = [
  [2.6, SERVER_TOP + 0.2, MENU_Z], // menu: get_menu
  [2.7, SERVER_TOP + 0.2, STOCK_Z], // stock: check_stock
  [3.3, SERVER_TOP + 0.2, STOCK_Z], // stock: place_order
  [2.6, SERVER_TOP + 0.2, BOOKINGS_Z], // bookings: find_table
  [3.1, SERVER_TOP + 0.2, BOOKINGS_Z], // bookings: book_table
];
const RESOURCES: Vec3[] = [
  [3.15, SERVER_TOP + 0.06, MENU_Z], // cafe://menu
  [3.55, SERVER_TOP + 0.06, MENU_Z], // cafe://opening-hours
];
const PROMPTS: Vec3[] = [[3.55, SERVER_TOP + 0.06, BOOKINGS_Z]]; // party_order

const at = (show: boolean, [x, y, z]: Vec3): Vec3 => (show ? [x, y, z] : [x, HIDDEN_Y, z]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const afterSockets = stepId !== null;
  const showHost = afterSockets && stepId !== 'why-a-protocol';
  const showOffers = showHost && stepId !== 'hosts-clients-and-servers';
  const showMessage = stepId === 'connect-the-agent';
  const showUnknown = stepId === 'trust-the-servers-you-connect';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The three café MCP servers: menu, stock and bookings */}
      {ROWS.map((z) => (
        <Block
          key={`server-${z}`}
          position={[SERVER_X, SERVER_SIZE[1] / 2, z]}
          size={SERVER_SIZE}
          color={palette.orange}
          highlighted={highlight.has('servers')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The same MCP socket on the front of every server */}
      {ROWS.map((z) => (
        <Block
          key={`socket-${z}`}
          position={at(afterSockets, [LINK_END + 0.1, LINK_Y, z])}
          size={[0.2, 0.5, 0.5]}
          color={palette.slate}
          highlighted={highlight.has('sockets')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The host: the AI app the person uses */}
      <Block
        position={at(showHost, [HOST_X, 1, 0])}
        size={[1.6, 2, 6.4]}
        color={palette.violet}
        highlighted={highlight.has('host')}
        reducedMotion={reducedMotion}
      />

      {/* One client for each server, on the host's right-hand side */}
      {ROWS.map((z) => (
        <Block
          key={`client-${z}`}
          position={at(showHost, [CLIENT_X, LINK_Y, z])}
          size={[0.5, 0.6, 0.6]}
          color={palette.teal}
          highlighted={highlight.has('clients')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The stdio links, from each client to its server */}
      {ROWS.map((z) => (
        <Block
          key={`link-${z}`}
          position={at(showHost, [(LINK_START + LINK_END) / 2, LINK_Y, z])}
          size={[LINK_END - LINK_START, 0.1, 0.1]}
          color={palette.slate}
          highlighted={highlight.has('links')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* What each server offers */}
      {TOOLS.map((position, i) => (
        <Block
          key={`tool-${i}`}
          position={at(showOffers, position)}
          size={[0.35, 0.35, 0.35]}
          color={palette.yellow}
          highlighted={highlight.has('tools')}
          reducedMotion={reducedMotion}
        />
      ))}
      {RESOURCES.map((position, i) => (
        <Block
          key={`resource-${i}`}
          position={at(showOffers, position)}
          size={[0.3, 0.12, 0.5]}
          color={palette.pink}
          highlighted={highlight.has('resources')}
          reducedMotion={reducedMotion}
        />
      ))}
      {PROMPTS.map((position, i) => (
        <Block
          key={`prompt-${i}`}
          position={at(showOffers, position)}
          size={[0.3, 0.12, 0.5]}
          color={palette.violet}
          highlighted={highlight.has('prompts')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A call to check_stock, travelling to the stock server */}
      <Block
        position={at(showMessage, [0.4, LINK_Y + 0.3, STOCK_Z])}
        size={[0.45, 0.3, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('message')}
        reducedMotion={reducedMotion}
      />

      {/* An unknown server, standing apart and not connected */}
      <Block
        position={at(showUnknown, [SERVER_X, SERVER_SIZE[1] / 2, 5])}
        size={SERVER_SIZE}
        color={palette.pink}
        opacity={0.55}
        highlighted={highlight.has('unknown')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
