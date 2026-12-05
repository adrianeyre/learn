import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · DynamoDB & Permissions — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's orders table, the two functions that use it, and the IAM role and grant policy that let each function do only its own job",
  fallback: {
    image: '/scenes/aws-cdk-dynamodb-permissions.svg',
    alt: 'On the left, a grey block labelled OrdersApi with two routes, POST /orders and GET /orders. In the middle, two orange function blocks: PlaceOrderFunction at the back and ListOrdersFunction at the front, each wearing a small purple role badge. On the right, a teal stack of three flat slabs labelled OrdersTable (AWS::DynamoDB::GlobalTable), and behind it a yellow queue from the messaging stack. A cream TABLE_NAME line runs from each function to the table. On each line sits a pink policy card: the back one reads grantWriteData, PutItem, UpdateItem, DeleteItem; the front one reads grantReadData, GetItem, Query, Scan. A third pink card, grantSendMessages, joins PlaceOrderFunction to the queue. A see-through grey wall stands between the two functions, labelled one role each.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description:
      "The café's orders API on the left, and the place-order function it runs. There's nowhere to keep an order yet.",
  },
  steps: {
    'add-a-table': {
      camera: { position: [3, 6, 10], target: [3, 0.6, 0] },
      highlight: ['table'],
      keyTerm: 'TableV2',
      description:
        'A teal stack of slabs rises on the right: the orders table, made by TableV2 and synthesised as an AWS::DynamoDB::GlobalTable, keyed on orderId. Behind it waits the yellow queue from the messaging stack.',
    },
    'tell-the-functions': {
      camera: { position: [0, 7, 11], target: [0.5, 0.5, 0.2] },
      highlight: ['list-orders', 'env'],
      keyTerm: 'Environment variable',
      description:
        "A second orange function, list-orders, appears in front, with its own GET /orders route. A cream line runs from each function to the table: the TABLE_NAME environment variable, a token that becomes the table's real name when it's deployed.",
    },
    'grant-access': {
      camera: { position: [0, 6.5, 9.5], target: [0.5, 0.8, 0] },
      highlight: ['roles', 'policies'],
      keyTerm: 'Grant',
      description:
        "A purple role badge sits on each function: the identity AWS checks on every call. Pink policy cards appear on the lines: grantWriteData on place-order's line, grantReadData on list-orders' line, and grantSendMessages from place-order to the queue.",
    },
    'read-the-policy': {
      camera: { position: [-1, 5, 7], target: [0.5, 1.4, -0.4] },
      highlight: ['policies'],
      keyTerm: 'IAM policy',
      description:
        "The pink cards lift up to be read, like the IAM Statement Changes table in cdk diff. Each names one role, the actions it may take, and one resource: the orders table's ARN, or the queue's.",
    },
    'least-privilege': {
      camera: { position: [0, 7, 12], target: [0.5, 0.6, 0] },
      highlight: ['wall', 'read-card'],
      keyTerm: 'Least privilege',
      description:
        "A see-through wall stands between the two functions: each has its own role, so one's grants give nothing to the other. List-orders' card holds read actions only, so the worst a bug there could do is read orders, never delete them.",
    },
  },
  hotspots: [],
});
