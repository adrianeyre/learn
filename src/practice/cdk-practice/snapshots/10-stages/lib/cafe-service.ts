import * as cdk from 'aws-cdk-lib/core';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';

// The settings for one café service. Every property is readonly: a construct reads its props once, when it's made.
export interface CafeServiceProps {
  // The REST API to add the service's route to.
  readonly api: apigateway.RestApi;
  // The route's path, such as 'feedback'. Lower-case letters and hyphens only.
  readonly path: string;
  // The HTTP method the route answers.
  readonly method: 'GET' | 'POST';
  // The TypeScript file with the service's Lambda handler, such as 'lambda/leave-feedback.ts'.
  readonly entry: string;
  // Whether the function reads the table or writes to it. It gets only that access.
  readonly access: 'read' | 'write';
  // The table's partition key. Optional: it defaults to 'id'.
  readonly partitionKey?: string;
  // What happens to the table when the stack is destroyed. Optional: it defaults to DESTROY.
  readonly removalPolicy?: cdk.RemovalPolicy;
}

// An L3 construct: a small café service made of a DynamoDB table, a Lambda function that may read it or write to
// it (never both), and an API route that runs the function. One construct, used for every service like it.
export class CafeService extends Construct {
  public readonly table: dynamodb.TableV2;
  public readonly handler: NodejsFunction;

  constructor(scope: Construct, id: string, props: CafeServiceProps) {
    super(scope, id);

    // Check the props early, with a message that says what's wrong, instead of failing later in AWS.
    if (!/^[a-z]+(-[a-z]+)*$/.test(props.path)) {
      throw new Error(`CafeService path must be lower-case words joined by hyphens, but got '${props.path}'`);
    }

    this.table = new dynamodb.TableV2(this, 'Table', {
      partitionKey: { name: props.partitionKey ?? 'id', type: dynamodb.AttributeType.STRING },
      removalPolicy: props.removalPolicy ?? cdk.RemovalPolicy.DESTROY,
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
    });

    this.handler = new NodejsFunction(this, 'Function', {
      entry: props.entry,
      runtime: lambda.Runtime.NODEJS_26_X,
      environment: { TABLE_NAME: this.table.tableName },
    });

    if (props.access === 'read') {
      this.table.grantReadData(this.handler);
    } else {
      this.table.grantWriteData(this.handler);
    }

    props.api.root.addResource(props.path).addMethod(props.method, new apigateway.LambdaIntegration(this.handler));
  }
}
