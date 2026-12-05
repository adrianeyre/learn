import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { randomUUID } from 'node:crypto';

// What the café sells. An order for anything else is refused.
const MENU = ['espresso', 'latte', 'flat white', 'cheese toastie'];

// Made once, outside the handler, so every request after the first reuses them.
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const sqs = new SQSClient({});

// Lambda calls this function once for every POST /orders request that API Gateway passes on.
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { item } = JSON.parse(event.body ?? '{}') as { item?: string };
  if (!item || !MENU.includes(item)) {
    return { statusCode: 400, body: JSON.stringify({ error: `Choose one of: ${MENU.join(', ')}` }) };
  }
  const order = { orderId: randomUUID(), item, placedAt: new Date().toISOString() };
  // CDK set TABLE_NAME and QUEUE_URL when it made the function.
  await db.send(new PutCommand({ TableName: process.env.TABLE_NAME, Item: order }));
  await sqs.send(new SendMessageCommand({ QueueUrl: process.env.QUEUE_URL, MessageBody: JSON.stringify(order) }));
  return { statusCode: 201, body: JSON.stringify(order) };
};
