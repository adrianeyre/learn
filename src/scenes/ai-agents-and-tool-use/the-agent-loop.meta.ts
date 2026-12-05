import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AI Agents & Tool Use · The Agent Loop — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'The agent loop as a track joining three stations, the model, the tools and the conversation, with the conversation growing on every lap, a context window ceiling above it, and a step counter and a stop gate that make the loop end',
  fallback: {
    image: '/scenes/ai-agents-and-tool-use-the-agent-loop.svg',
    alt: 'A diagram titled "The agent loop". Three boxes sit on a loop of arrows that runs clockwise. Top left, a purple box, "Model: decides", has an arrow labelled "tool call, e.g. stock {item: lemon cake}" to the top right, an orange box, "Tools: act", holding stock, tables and order. An arrow labelled "result, e.g. {left: 3}" runs down to the bottom, a teal box, "Conversation: grows every step", drawn as a stack of message slabs under a dashed red line marked "context window: 2,600 tokens". An arrow labelled "the whole conversation, sent again" runs back up to the model. Under the loop is a row of six numbered step boxes, 1 to 6, with a red gate after box 6. Two exits leave the loop: from the model, "no tool calls: stop, answered"; from the gate, "step 6 used: stop, step limit". A caption at the bottom reads "The model decides, a tool acts, the result comes back, until a stop condition ends the loop."',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.6, -0.4] },
    description:
      'Three stations sit on a rectangular track: a purple block for the model at the front left, three orange blocks for the tools at the front right, and at the back a single teal slab, the conversation, holding only the customer’s goal.',
  },
  steps: {
    'round-and-round': {
      camera: { position: [0, 6, 10], target: [0, 0.6, -0.4] },
      highlight: ['model', 'tools', 'conversation', 'track'],
      keyTerm: 'Decide, act, result',
      description:
        'The track lights up as one lap: the purple model decides and asks for a tool, the orange tools act, and the result is added to the teal conversation at the back, which goes back to the model. The conversation stack is now three slabs high.',
    },
    'the-loop-in-code': {
      camera: { position: [-1.5, 5, 8], target: [-1, 0.6, -0.4] },
      highlight: ['track', 'model'],
      keyTerm: 'while True',
      description:
        'The camera moves to the model. The track has no gate and no counter: the only way off it is for the model to answer. As long as it keeps asking for tools, the yellow marker keeps going round.',
    },
    'without-a-limit': {
      camera: { position: [1.5, 5, 9], target: [0, 1.6, -2] },
      highlight: ['conversation', 'ceiling'],
      keyTerm: 'Context window',
      description:
        'Lap after lap, the teal conversation stack grows taller, two messages every step, until it presses against the red ceiling above it: the 2,600-token context window. The model refuses the request, and the run ends in an error.',
    },
    'add-a-step-limit': {
      camera: { position: [0, 5, 10], target: [0, 0.4, 0.6] },
      highlight: ['counter', 'gate'],
      keyTerm: 'Step limit',
      description:
        'A row of six step boxes appears at the front, all lit yellow, and a red gate drops across the track. After six laps the loop can’t go round again, so the conversation stays well under the ceiling.',
    },
    'clear-stop-conditions': {
      camera: { position: [0, 6, 10], target: [0, 0.6, -0.4] },
      highlight: ['answer', 'gate'],
      keyTerm: 'Stop conditions',
      description:
        'Two exits glow: a teal exit by the model for "answered", taken when the model replies with no tool calls, and the red gate for "step limit". An ordinary question uses only two of the six step boxes and leaves by the answer exit.',
    },
  },
  hotspots: [],
});
