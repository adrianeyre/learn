import * as cdk from 'aws-cdk-lib/core';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { Construct } from 'constructs';
import { CafeOrders } from './cafe-orders';
import { CafeService } from './cafe-service';

// The settings a CafeStack needs. It extends StackProps, so it also takes env, description and the rest.
export interface CafeStackProps extends cdk.StackProps {
  // The café's name, shown in its tags.
  readonly cafeName: string;
  // The queue that gets an "order placed" message for every order. It lives in the MessagingStack.
  readonly orderPlacedQueue: sqs.IQueue;
  // Keep the tables, and the data in them, if the stack is destroyed. Optional: by default they are deleted.
  readonly keepData?: boolean;
}

// The Learn Café on AWS: the menu page in S3, and an API for orders, feedback and today's specials.
export class CafeStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: CafeStackProps) {
    super(scope, id, props);

    // Tags every resource in this stack that can be tagged.
    cdk.Tags.of(this).add('Cafe', props.cafeName);

    // Prod keeps its tables when its stack is destroyed; dev deletes them, so it costs nothing afterwards.
    const tableRemovalPolicy = props.keepData ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY;

    const menuBucket = new s3.Bucket(this, 'MenuBucket', {
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // cdk-nag finding S1 asks for server access logs. Acknowledge it, and say why, where everyone will see it.
    cdk.Validations.of(menuBucket).acknowledge({
      id: 'AwsSolutions-S1',
      reason: 'The menu is public information, and access logs would cost more than they would tell us.',
    });

    const menuDeployment = new s3deploy.BucketDeployment(this, 'MenuDeployment', {
      sources: [s3deploy.Source.asset('menu')],
      destinationBucket: menuBucket,
    });
    // BucketDeployment's copying function and its role are written by CDK, not by us.
    cdk.Validations.of(menuDeployment.handlerRole).acknowledge(
      {
        id: 'AwsSolutions-IAM4',
        reason: "CDK's BucketDeployment role only uses AWSLambdaBasicExecutionRole, to write its logs.",
      },
      {
        id: 'AwsSolutions-IAM5',
        reason: "CDK's BucketDeployment needs these to copy the menu from the assets bucket to the menu bucket.",
      },
    );
    cdk.Validations.of(menuDeployment.handlerRole.node.scope!).acknowledge({
      id: 'AwsSolutions-L1',
      reason: "CDK's BucketDeployment chooses its function's runtime; our own functions use the latest.",
    });

    // Each function's role uses AWSLambdaBasicExecutionRole, AWS's policy for writing its own logs.
    cdk.Validations.of(this).acknowledge({
      id: 'AwsSolutions-IAM4[Policy::arn:<AWS::Partition>:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole]',
      reason: 'AWSLambdaBasicExecutionRole only lets a function write its own logs to CloudWatch.',
    });

    // A REST API. POST /orders places an order and GET /orders lists them.
    const api = new apigateway.RestApi(this, 'OrdersApi', {
      description: 'The Learn Café orders API',
    });
    cdk.Validations.of(api).acknowledge(
      { id: 'AwsSolutions-APIG1', reason: 'Access logs cost money, so they are for production only.' },
      { id: 'AwsSolutions-APIG2', reason: 'Every Lambda function checks the request body itself, and answers 400.' },
      { id: 'AwsSolutions-APIG3', reason: 'A web application firewall costs money every month.' },
      { id: 'AwsSolutions-APIG4', reason: 'Anyone can order at the café counter, so the API is open on purpose.' },
      { id: 'AwsSolutions-APIG6', reason: 'Execution logs cost money, so they are for production only.' },
      { id: 'AwsSolutions-COG4', reason: 'Anyone can order at the café counter, so there is no Cognito sign-in.' },
    );
    // The orders table, functions and routes, together in one construct (Lesson 13).
    new CafeOrders(this, 'Orders', {
      api,
      orderPlacedQueue: props.orderPlacedQueue,
      removalPolicy: tableRemovalPolicy,
    });

    // Two more services, each made by our own CafeService construct: a table, a function and a route.
    new CafeService(this, 'Feedback', {
      api,
      path: 'feedback',
      method: 'POST',
      entry: 'lambda/leave-feedback.ts',
      access: 'write',
      removalPolicy: tableRemovalPolicy,
    });
    new CafeService(this, 'Specials', {
      api,
      path: 'specials',
      method: 'GET',
      entry: 'lambda/list-specials.ts',
      access: 'read',
      partitionKey: 'day',
      removalPolicy: tableRemovalPolicy,
    });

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
