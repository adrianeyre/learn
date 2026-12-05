import { Capture, Match, Template } from 'aws-cdk-lib/assertions';
import { buildCafe } from './app';

const template = Template.fromStack(buildCafe().cafe);

// Fine-grained assertions: each checks one thing that matters, and ignores everything else in the template.
describe('the menu bucket', () => {
  test('refuses requests that are not made over HTTPS', () => {
    template.hasResourceProperties('AWS::S3::BucketPolicy', {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({ Effect: 'Deny', Condition: { Bool: { 'aws:SecureTransport': 'false' } } }),
        ]),
      },
    });
  });

  test('is deleted with the stack', () => {
    template.hasResource('AWS::S3::Bucket', { DeletionPolicy: 'Delete', UpdateReplacePolicy: 'Delete' });
  });
});

describe('the orders table', () => {
  test('is keyed on orderId, with on-demand billing', () => {
    template.hasResourceProperties('AWS::DynamoDB::GlobalTable', {
      KeySchema: [{ AttributeName: 'orderId', KeyType: 'HASH' }],
      BillingMode: 'PAY_PER_REQUEST',
    });
  });

  // Renaming or moving the table's construct changes its logical ID, and CloudFormation would then make a new,
  // empty table and delete the old one, orders and all. This test fails before that can be deployed.
  test('keeps its logical ID', () => {
    expect(Object.keys(template.findResources('AWS::DynamoDB::GlobalTable'))).toContain('OrdersTable315BB997');
  });
});

describe('the orders API', () => {
  test('has POST /orders and GET /orders', () => {
    template.hasResourceProperties('AWS::ApiGateway::Method', { HttpMethod: 'POST' });
    template.hasResourceProperties('AWS::ApiGateway::Method', { HttpMethod: 'GET' });
  });
});

describe('the café services', () => {
  test('are feedback and specials, each with a table of its own', () => {
    template.resourceCountIs('AWS::DynamoDB::GlobalTable', 3);
    template.hasResourceProperties('AWS::ApiGateway::Resource', { PathPart: 'feedback' });
    template.hasResourceProperties('AWS::ApiGateway::Resource', { PathPart: 'specials' });
  });
});

describe('the place-order function', () => {
  test('runs on Node.js 26 and is told where the table is', () => {
    template.hasResourceProperties('AWS::Lambda::Function', {
      Runtime: 'nodejs26.x',
      Environment: { Variables: { TABLE_NAME: { Ref: 'OrdersTable315BB997' } } },
    });
  });

  test('may write orders but not read them', () => {
    // Capture the policy's statements, then check them with ordinary Jest matchers.
    const statements = new Capture();
    template.hasResourceProperties('AWS::IAM::Policy', {
      PolicyName: Match.stringLikeRegexp('^PlaceOrderFunction'),
      PolicyDocument: { Statement: statements },
    });
    const actions = statements.asArray().flatMap((statement) => [statement.Action].flat());
    expect(actions).toContain('dynamodb:PutItem');
    expect(actions).not.toContain('dynamodb:Scan');
    expect(actions).not.toContain('dynamodb:GetItem');
  });
});
