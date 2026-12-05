#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { AwsSolutionsChecks } from 'cdk-nag';
import { TablesNeedPointInTimeRecovery } from '../lib/aspects';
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

// Our own Aspect checks every table in the app.
cdk.Aspects.of(app).add(new TablesNeedPointInTimeRecovery());
// cdk-nag checks the synthesised templates against the AWS Solutions rules, and stops the synth on any finding
// that hasn't been fixed or acknowledged with a reason.
cdk.Validations.of(app).addPlugins(new AwsSolutionsChecks(app));
