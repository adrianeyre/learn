import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { randomUUID } from 'node:crypto';

// What the café sells. An order for anything else is refused.
const MENU = ['espresso', 'latte', 'cheese toastie'];

// Lambda calls this function once for every POST /orders request that API Gateway passes on.
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { item } = JSON.parse(event.body ?? '{}') as { item?: string };
  if (!item || !MENU.includes(item)) {
    return { statusCode: 400, body: JSON.stringify({ error: `Choose one of: ${MENU.join(', ')}` }) };
  }
  const order = { orderId: randomUUID(), item, placedAt: new Date().toISOString() };
  return { statusCode: 201, body: JSON.stringify(order) };
};
