import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · Lambda Functions & API Gateway — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The place-order handler in TypeScript, bundled by esbuild into cdk.out, run as a Lambda function, and reached through the orders API in API Gateway',
  fallback: {
    image: '/scenes/aws-cdk-lambda-functions-api-gateway.svg',
    alt: 'On the left, a grey block labelled OrdersApi with one route, POST /orders, and a small grey stage tag labelled prod. A dashed line runs from the route to an orange function block in the middle labelled PlaceOrderFunction, which wears a small purple role badge. On that line sits a pink card: Lambda permission, apigateway.amazonaws.com may invoke. At the front right, a cream sheet labelled lambda/place-order.ts has an arrow labelled esbuild, at synth, pointing to a small violet box labelled index.js, sitting on a flat grey tray labelled cdk.out/asset.c51728…. A second arrow labelled S3Key, the same hash, joins the violet box to the function. Beside the sheet, a small yellow card labelled pretend event, scripts/invoke.ts, with a reply reading 201 Created. At the back, the teal menu bucket from earlier Lessons.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description:
      'The café stack so far: the teal menu bucket at the back, and plenty of empty space where the orders will go.',
  },
  steps: {
    'write-a-handler': {
      camera: { position: [3, 4.5, 8.5], target: [2.6, 0.6, 2.6] },
      highlight: ['source'],
      keyTerm: 'Handler',
      description:
        'A cream sheet appears at the front: lambda/place-order.ts, the handler. It takes an event, the web request, and returns a status code and a body.',
    },
    'try-it-locally': {
      camera: { position: [3.5, 4.5, 8.5], target: [3.3, 0.5, 2.6] },
      highlight: ['event'],
      keyTerm: 'Pretend event',
      description:
        'A small yellow card slides up beside the sheet: a pretend API Gateway event from scripts/invoke.ts. The handler runs on your own computer and answers 201 Created, with no AWS at all.',
    },
    'nodejs-function': {
      camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
      highlight: ['function', 'role'],
      keyTerm: 'NodejsFunction',
      description:
        'An orange block rises in the middle: the place-order Lambda function, made by NodejsFunction. A purple badge on top is its own IAM role, and a thin grey slab beside it is its log group.',
    },
    bundling: {
      camera: { position: [2.5, 5.5, 8.5], target: [0.8, 0.4, 1.8] },
      highlight: ['bundle', 'tray'],
      keyTerm: 'Bundling',
      description:
        'At synth, esbuild turns the cream sheet into a small violet box, index.js: one JavaScript file with the types removed. It sits on a grey tray, an asset folder in cdk.out named by its hash. A cream line joins the box to the function: the S3Key that uses the same hash.',
    },
    'rest-api': {
      camera: { position: [-1, 6.5, 11], target: [-2, 0.7, 0.5] },
      highlight: ['api', 'route', 'permission'],
      keyTerm: 'REST API',
      description:
        'A grey block rises on the left: the orders API, made by RestApi, with its prod stage. A line runs from its POST /orders route to the function, and a pink card on the line is the Lambda permission that lets API Gateway run it.',
    },
  },
  hotspots: [],
});
