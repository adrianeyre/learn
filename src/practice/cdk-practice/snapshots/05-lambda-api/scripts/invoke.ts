// Runs a Lambda handler on your own computer with a pretend API Gateway event, so you can try it without AWS.
//   npx tsx scripts/invoke.ts place-order '{"item":"latte"}'
import type { APIGatewayProxyEvent } from 'aws-lambda';

async function main(): Promise<void> {
  const [name, body] = process.argv.slice(2);
  if (!name) {
    console.error('Usage: npx tsx scripts/invoke.ts <handler in lambda/> [JSON body]');
    process.exit(2);
  }
  const { handler } = await import(`../lambda/${name}`);
  const event = { body: body ?? null, httpMethod: body ? 'POST' : 'GET' } as APIGatewayProxyEvent;
  console.log(JSON.stringify(await handler(event), null, 2));
}

main();
