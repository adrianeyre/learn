#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { CafeStack } from '../lib/cafe-stack';
import { MessagingStack } from '../lib/messaging-stack';

// The App is the root of the construct tree. Every stack in it becomes one CloudFormation template.
const app = new cdk.App();

const messaging = new MessagingStack(app, 'CafeMessaging');
new CafeStack(app, 'Cafe', {
  cafeName: 'Learn Café',
  // Passing a resource from one stack to another makes a cross-stack reference.
  orderPlacedQueue: messaging.orderPlacedQueue,
});
