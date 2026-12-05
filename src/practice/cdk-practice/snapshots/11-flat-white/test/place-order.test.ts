import type { APIGatewayProxyEvent } from 'aws-lambda';
import { handler } from '../lambda/place-order';

// The handler is ordinary TypeScript, so it can be tested without AWS. These cases return before it uses AWS.
const post = (body: string | null) => handler({ body } as APIGatewayProxyEvent);

test('refuses an item that is not on the menu', async () => {
  const response = await post(JSON.stringify({ item: 'tea' }));
  expect(response.statusCode).toBe(400);
  expect(JSON.parse(response.body)).toEqual({ error: 'Choose one of: espresso, latte, flat white, cheese toastie' });
});

test('refuses an order with no item', async () => {
  expect((await post(null)).statusCode).toBe(400);
});
