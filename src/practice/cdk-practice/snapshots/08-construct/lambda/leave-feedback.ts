import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'node:crypto';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

// POST /feedback: a star rating from 1 to 5, and an optional comment.
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { stars, comment } = JSON.parse(event.body ?? '{}') as { stars?: number; comment?: string };
  if (!Number.isInteger(stars) || stars! < 1 || stars! > 5) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Give the café 1 to 5 stars' }) };
  }
  const feedback = { id: randomUUID(), stars, comment: comment ?? '', leftAt: new Date().toISOString() };
  await db.send(new PutCommand({ TableName: process.env.TABLE_NAME, Item: feedback }));
  return { statusCode: 201, body: JSON.stringify(feedback) };
};
