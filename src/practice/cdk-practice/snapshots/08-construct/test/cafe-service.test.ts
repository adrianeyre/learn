import * as cdk from 'aws-cdk-lib/core';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { CafeService, CafeServiceProps } from '../lib/cafe-service';

// Tests a construct on its own: put it in an empty stack, with only what it needs.
function serviceTemplate(props: Partial<CafeServiceProps> = {}): Template {
  const stack = new cdk.Stack();
  const api = new apigateway.RestApi(stack, 'Api');
  new CafeService(stack, 'Service', {
    api,
    path: 'feedback',
    method: 'POST',
    entry: 'lambda/leave-feedback.ts',
    access: 'write',
    ...props,
  });
  return Template.fromStack(stack);
}

test('makes one table, one function and one route', () => {
  const template = serviceTemplate();
  template.resourceCountIs('AWS::DynamoDB::GlobalTable', 1);
  template.resourceCountIs('AWS::Lambda::Function', 1);
  template.hasResourceProperties('AWS::ApiGateway::Resource', { PathPart: 'feedback' });
  template.hasResourceProperties('AWS::ApiGateway::Method', { HttpMethod: 'POST' });
});

test("keys the table on 'id' unless told otherwise", () => {
  serviceTemplate().hasResourceProperties('AWS::DynamoDB::GlobalTable', {
    KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
  });
  serviceTemplate({ partitionKey: 'day' }).hasResourceProperties('AWS::DynamoDB::GlobalTable', {
    KeySchema: [{ AttributeName: 'day', KeyType: 'HASH' }],
  });
});

test('a read service may read the table but not write to it', () => {
  const template = serviceTemplate({ access: 'read', method: 'GET' });
  template.hasResourceProperties('AWS::IAM::Policy', {
    PolicyDocument: {
      Statement: Match.arrayWith([
        Match.objectLike({ Action: Match.arrayWith(['dynamodb:GetItem', 'dynamodb:Scan']), Effect: 'Allow' }),
      ]),
    },
  });
  expect(JSON.stringify(template.findResources('AWS::IAM::Policy'))).not.toContain('dynamodb:PutItem');
});

test('refuses a path that is not lower-case words and hyphens', () => {
  expect(() => serviceTemplate({ path: 'Feedback Form' })).toThrow(
    "CafeService path must be lower-case words joined by hyphens, but got 'Feedback Form'",
  );
});
