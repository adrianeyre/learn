import * as cdk from 'aws-cdk-lib/core';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { Construct } from 'constructs';

// The settings a CafeStack needs. It extends StackProps, so it also takes env, description and the rest.
export interface CafeStackProps extends cdk.StackProps {
  // The café's name, shown in its tags.
  readonly cafeName: string;
  // The queue that gets an "order placed" message for every order. It lives in the MessagingStack.
  readonly orderPlacedQueue: sqs.IQueue;
}

// The Learn Café on AWS: the menu page in S3, and an orders API.
export class CafeStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: CafeStackProps) {
    super(scope, id, props);

    // Tags every resource in this stack that can be tagged.
    cdk.Tags.of(this).add('Cafe', props.cafeName);

    const menuBucket = new s3.Bucket(this, 'MenuBucket', {
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    new s3deploy.BucketDeployment(this, 'MenuDeployment', {
      sources: [s3deploy.Source.asset('menu')],
      destinationBucket: menuBucket,
    });

    // A Lambda function written in TypeScript. CDK bundles lambda/place-order.ts and what it imports into one
    // small JavaScript file with esbuild, on your own computer, when you synth.
    const placeOrder = new NodejsFunction(this, 'PlaceOrderFunction', {
      entry: 'lambda/place-order.ts',
      runtime: lambda.Runtime.NODEJS_26_X,
    });

    // A REST API. POST /orders runs the place-order function.
    const api = new apigateway.RestApi(this, 'OrdersApi', {
      description: 'The Learn Café orders API',
    });
    const orders = api.root.addResource('orders');
    orders.addMethod('POST', new apigateway.LambdaIntegration(placeOrder));

    // Outputs are printed by cdk deploy, and other stacks and tools can read them.
    new cdk.CfnOutput(this, 'MenuBucketName', {
      value: menuBucket.bucketName,
      description: 'The S3 bucket that holds the menu page',
    });
    // The queue belongs to another stack, so CDK makes a cross-stack reference for this value.
    new cdk.CfnOutput(this, 'OrderPlacedQueueUrl', {
      value: props.orderPlacedQueue.queueUrl,
      description: 'Where the kitchen reads "order placed" messages',
    });
  }
}
