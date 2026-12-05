import { readFileSync } from 'node:fs';
import * as cdk from 'aws-cdk-lib/core';
import { CafeStack } from '../lib/cafe-stack';
import { MessagingStack } from '../lib/messaging-stack';

// A new App in a test doesn't read cdk.json, so pass its context (the feature flags) in. Then the tests see the
// same template that cdk synth writes.
const { context } = JSON.parse(readFileSync('cdk.json', 'utf8'));

// Builds the café's two stacks in a fresh App, exactly as bin/learn-cdk-practice.ts does.
export function buildCafe(): { cafe: CafeStack; messaging: MessagingStack } {
  const app = new cdk.App({ context });
  const messaging = new MessagingStack(app, 'CafeMessaging');
  const cafe = new CafeStack(app, 'Cafe', {
    cafeName: 'Learn Café',
    orderPlacedQueue: messaging.orderPlacedQueue,
  });
  return { cafe, messaging };
}
