import type { APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

// GET /orders: every order, for the counter's screen. (A Scan reads the whole table, which is fine for a café.)
export const handler = async (): Promise<APIGatewayProxyResult> => {
  const { Items } = await db.send(new ScanCommand({ TableName: process.env.TABLE_NAME }));
  return { statusCode: 200, body: JSON.stringify(Items ?? []) };
};
