import { readFileSync } from 'node:fs';
import * as cdk from 'aws-cdk-lib/core';
import { Template } from 'aws-cdk-lib/assertions';
import { CafeStage } from '../lib/cafe-stage';

const { context } = JSON.parse(readFileSync('cdk.json', 'utf8'));
const env = { account: '111111111111', region: 'eu-west-2' };

function cafeTemplate(keepData: boolean): Template {
  const app = new cdk.App({ context });
  const stage = new CafeStage(app, keepData ? 'Prod' : 'Dev', { env, cafeName: 'Test Café', keepData });
  return Template.fromStack(stage.cafe);
}

test("prod keeps its tables when its stack is destroyed, and dev doesn't", () => {
  const prodTables = Object.values(cafeTemplate(true).findResources('AWS::DynamoDB::GlobalTable'));
  const devTables = Object.values(cafeTemplate(false).findResources('AWS::DynamoDB::GlobalTable'));
  expect(prodTables.map((table) => table.DeletionPolicy)).toEqual(['Retain', 'Retain', 'Retain']);
  expect(devTables.map((table) => table.DeletionPolicy)).toEqual(['Delete', 'Delete', 'Delete']);
});

test('stacks in a Stage are named after it', () => {
  const app = new cdk.App({ context });
  const stage = new CafeStage(app, 'Dev', { env, cafeName: 'Test Café', keepData: false });
  expect(stage.cafe.stackName).toBe('Dev-Cafe');
  expect(stage.messaging.stackName).toBe('Dev-Messaging');
});

test('each Stage runs the café checks', () => {
  const app = new cdk.App({ context });
  new CafeStage(app, 'Dev', { env, cafeName: 'Test Café', keepData: false });
  expect(() => app.synth()).not.toThrow();
});
