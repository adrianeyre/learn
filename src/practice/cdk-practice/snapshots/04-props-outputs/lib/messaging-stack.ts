import * as cdk from 'aws-cdk-lib/core';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { Construct } from 'constructs';

// The café's messages, in a stack of their own so other teams (the kitchen, the loyalty scheme) can use them too.
export class MessagingStack extends cdk.Stack {
  // public and readonly, so the app can hand the queue to other stacks, but nothing can swap it for another.
  public readonly orderPlacedQueue: sqs.IQueue;

  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // An "order placed" message goes here for every order, for the kitchen to pick up.
    this.orderPlacedQueue = new sqs.Queue(this, 'OrderPlacedQueue', {
      enforceSSL: true,
    });
  }
}
