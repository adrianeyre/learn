import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Building with LLMs · Tool Calling — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A slate café app block stands in the middle, a violet model block on the right, an orange
 * customer on the left and a teal menu_price till in front of the app. One small block, the message, travels the
 * round trip: an orange question from the customer to the app and on to the model, a yellow tool call back from the
 * model to the app, a yellow call from the app down to the till (which lights up), a teal £3.30 result from the app
 * to the model, and finally an orange answer from the model back through the app to the customer.
 */
export default defineSceneMeta({
  title:
    'The tool-calling round trip in the Ask the Café assistant: a question goes from the café app to the model, the model asks for the menu_price tool, the app runs it against the till’s menu, the £3.30 result goes back to the model, and the model answers',
  fallback: {
    image: '/scenes/building-with-llms-tool-calling.svg',
    alt: 'A diagram of the tool-calling round trip, in five numbered arrows. On the left is the customer, in the middle the café app, on the right the model, and below the café app the menu_price tool, which reads the till’s menu. Arrow 1, from the customer through the café app to the model: "How much is a flat white?", sent with the menu_price tool on offer. Arrow 2, from the model back to the café app: a tool call, menu_price with item "flat white", finish reason tool_calls. Arrow 3, from the café app down to the menu_price tool: the app runs the tool, which finds Flat white at £3.30 on the menu. Arrow 4, from the café app to the model: a tool message carrying the result, price £3.30. Arrow 5, from the model back through the café app to the customer: "A flat white is £3.30." A note says the model never runs code: the app decides.',
  },
  initial: {
    camera: { position: [0, 5.5, 11], target: [0, 0.8, 0.6] },
    description:
      'Three blocks stand in a row: on the left an orange customer, in the middle the slate café app, and on the right the violet model. In front of the café app is a teal till: the menu_price tool, which reads the café’s menu. The model can’t reach the till; only the app can.',
  },
  steps: {
    'question-in': {
      camera: { position: [0, 5.5, 11], target: [0, 0.8, 0.6] },
      highlight: ['message', 'app'],
      keyTerm: 'Question in, tools on offer',
      description:
        'An orange block, the customer’s question "How much is a flat white?", travels to the café app and on to the model. The app sends it with a list of tools on offer: one, menu_price, with a name, a description and a schema for its input.',
    },
    'model-asks-for-a-tool': {
      camera: { position: [1.5, 5, 9.5], target: [1.5, 0.8, 0.4] },
      highlight: ['message', 'model'],
      keyTerm: 'Tool call',
      description:
        'The model doesn’t guess the price. A yellow block comes back from the model to the café app: a tool call asking for menu_price with the item "flat white", and the finish reason tool_calls. It is only a request; the model can’t run anything itself.',
    },
    'app-runs-the-tool': {
      camera: { position: [-0.5, 5, 9.5], target: [-0.5, 0.6, 1.4] },
      highlight: ['message', 'tool'],
      keyTerm: 'Your app runs the tool',
      description:
        'The café app checks the tool’s name and arguments, then runs menu_price itself. The yellow block drops down to the teal till, which lights up as it looks the flat white up on the real menu: £3.30.',
    },
    'result-goes-back': {
      camera: { position: [1.5, 5, 9.5], target: [1.5, 0.8, 0.4] },
      highlight: ['message', 'model'],
      keyTerm: 'Tool result',
      description:
        'A teal block, the result, travels from the café app to the model: a tool message holding the price, £3.30, with the same id as the call it answers. The app sends the whole conversation again, because the model remembers nothing between calls.',
    },
    'model-answers': {
      camera: { position: [0, 5.5, 11], target: [0, 0.8, 0.6] },
      highlight: ['message', 'customer'],
      keyTerm: 'Answer',
      description:
        'With the real price in front of it, the model answers in words. An orange block travels back through the café app to the customer: "A flat white is £3.30." Two model calls, one tool run by the app, and no guessing.',
    },
  },
  hotspots: [],
});
