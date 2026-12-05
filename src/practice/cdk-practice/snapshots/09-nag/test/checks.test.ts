import * as cdk from 'aws-cdk-lib/core';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Annotations, Match } from 'aws-cdk-lib/assertions';
import { TablesNeedPointInTimeRecovery } from '../lib/aspects';
import { buildCafe } from './app';

// cdk-nag stops the synth with an error for any finding that is neither fixed nor acknowledged.
test('the café passes the AWS Solutions checks', () => {
  const { app } = buildCafe({ checks: true });
  expect(() => app.synth()).not.toThrow();
});

test('every table in the café has point-in-time recovery', () => {
  const { cafe } = buildCafe({ checks: true });
  Annotations.fromStack(cafe).hasNoError('*', Match.anyValue());
});

// Test the Aspect on its own, with a table that breaks its rule.
test('the Aspect reports a table without point-in-time recovery', () => {
  const stack = new cdk.Stack();
  new dynamodb.TableV2(stack, 'Careless', { partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING } });
  cdk.Aspects.of(stack).add(new TablesNeedPointInTimeRecovery());
  Annotations.fromStack(stack).hasError(
    '/Default/Careless/Resource',
    'Turn on point-in-time recovery: pointInTimeRecoverySpecification',
  );
});
