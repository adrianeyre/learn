import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AI Agents & Tool Use · The Model Context Protocol (MCP) — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'An MCP host on the left, holding one client for each of three café MCP servers on the right, for the menu, the stock and the bookings, with the tools, resources and prompt each server offers',
  fallback: {
    image: '/scenes/ai-agents-and-tool-use-the-model-context-protocol-mcp.svg',
    alt: 'A diagram titled "One host, three café MCP servers". On the left, a tall box labelled "Host: the Ask the Café agent (runs the model and the loop)". Down its right-hand edge are three small boxes labelled "client", one for each server. A line labelled "stdio" runs from each client to a server box on the right. The top server, "menu server", offers the tool get_menu and two resources, cafe://menu and cafe://opening-hours. The middle server, "stock server", offers the tools check_stock and place_order. The bottom server, "bookings server", offers the tools find_table and book_table and the prompt party_order. A key says tools are actions the model decides to take, resources are read-only data the app chooses to show, and prompts are ready-made requests a person picks. Below, a dashed box labelled "unknown server, not connected" sits apart, with a note: "only connect servers you trust".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [-0.5, 0.8, 0.5] },
    description:
      'Three orange boxes stand in a row on the right: the café MCP servers for the menu, the stock and the bookings.',
  },
  steps: {
    'why-a-protocol': {
      camera: { position: [3, 5, 9], target: [2, 0.8, 0] },
      highlight: ['sockets'],
      keyTerm: 'One standard way to connect',
      description:
        'Each of the three orange café servers gets the same grey socket on its left-hand side. That socket is MCP: one agreed way to connect, so any AI app that speaks MCP can plug into any of the servers without knowing their code.',
    },
    'hosts-clients-and-servers': {
      camera: { position: [0, 7, 12], target: [-0.5, 0.8, 0.5] },
      highlight: ['host', 'clients', 'links'],
      keyTerm: 'Host, client and server',
      description:
        'A tall purple host appears on the left: the AI app the person uses, running the model and the loop. Three small teal clients sit on its right-hand side, and a grey line runs from each to one server. One client for each server; the lines are the stdio transport.',
    },
    'tools-resources-and-prompts': {
      camera: { position: [5, 6, 8], target: [3, 1, 0] },
      highlight: ['tools', 'resources', 'prompts'],
      keyTerm: 'Tools, resources and prompts',
      description:
        'Each server shows what it offers on its top. Yellow cubes are tools, actions the model decides to take: five in all, such as check_stock. Pink tiles on the menu server are resources, read-only data such as the opening hours. The purple tile on the bookings server is a prompt, party_order, which a person picks.',
    },
    'build-the-server': {
      camera: { position: [5, 5, 7], target: [3, 0.8, 0] },
      highlight: ['servers', 'tools'],
      keyTerm: 'MCPServer',
      description:
        'The camera moves in on the servers and their five yellow tools. In the Practice Repository they are one program, learn-cafe, built with the MCP Python SDK: plain functions marked as tools, resources and a prompt. Refunds, reviews and reordering are not offered at all.',
    },
    'connect-the-agent': {
      camera: { position: [0, 5, 9], target: [-0.5, 0.8, 0] },
      highlight: ['clients', 'links', 'message'],
      keyTerm: 'list_tools and call_tool',
      description:
        "A yellow message sits on the middle grey line, on its way from the host's client to the stock server: a call to check_stock for lemon cake. The answer comes back the same way: 3 slices left. The host listed the server's tools first, and gave them to the model.",
    },
    'trust-the-servers-you-connect': {
      camera: { position: [1, 7, 13], target: [0.5, 0.8, 1.5] },
      highlight: ['unknown'],
      keyTerm: 'Only connect servers you trust',
      description:
        'A see-through pink server appears in front of the others, with no line to the host. It is an unknown server, not connected. Everything a server returns reaches the model, and a stdio server runs on your computer, so the host only connects servers it trusts.',
    },
  },
  hotspots: [],
});
