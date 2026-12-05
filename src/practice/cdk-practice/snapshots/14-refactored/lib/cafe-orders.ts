import * as cdk from 'aws-cdk-lib/core';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { Construct } from 'constructs';

export interface CafeOrdersProps {
  // The REST API to add /orders to.
  readonly api: apigateway.RestApi;
  // The queue that gets an "order placed" message for every order.
  readonly orderPlacedQueue: sqs.IQueue;
  // What happens to the orders table when the stack is destroyed.
  readonly removalPolicy: cdk.RemovalPolicy;
}

// Everything to do with orders, moved out of CafeStack into a construct of its own: the orders table, the
// place-order and list-orders functions, and the POST and GET /orders routes.
export class CafeOrders extends Construct {
  public readonly table: dynamodb.TableV2;

  constructor(scope: Construct, id: string, props: CafeOrdersProps) {
    super(scope, id);

    // The orders table. Every order has a unique orderId, its partition key. On-demand billing (the default for
    // TableV2) means no capacity to plan, and an idle table costs nothing but storage.
    this.table = new dynamodb.TableV2(this, 'Table', {
      partitionKey: { name: 'orderId', type: dynamodb.AttributeType.STRING },
      removalPolicy: props.removalPolicy,
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
    });
    // Moving the table into this construct changed its path from Cafe/OrdersTable to Cafe/Orders/Table, and so
    // its logical ID. CloudFormation would make a new, empty table and delete the old one, orders and all. Keep
    // the logical ID it was deployed with. (With an AWS account, `cdk refactor` can move it for you instead.)
    (this.table.node.defaultChild as cdk.CfnResource).overrideLogicalId('OrdersTable315BB997');

    const placeOrder = new NodejsFunction(this, 'PlaceOrderFunction', {
      entry: 'lambda/place-order.ts',
      runtime: lambda.Runtime.NODEJS_26_X,
      environment: {
        TABLE_NAME: this.table.tableName,
        QUEUE_URL: props.orderPlacedQueue.queueUrl,
      },
    });
    const listOrders = new NodejsFunction(this, 'ListOrdersFunction', {
      entry: 'lambda/list-orders.ts',
      runtime: lambda.Runtime.NODEJS_26_X,
      environment: { TABLE_NAME: this.table.tableName },
    });

    // Least privilege: each grant adds only the IAM actions that job needs, on only this table or queue.
    this.table.grantWriteData(placeOrder);
    props.orderPlacedQueue.grantSendMessages(placeOrder);
    this.table.grantReadData(listOrders);

    const orders = props.api.root.addResource('orders');
    orders.addMethod('POST', new apigateway.LambdaIntegration(placeOrder));
    orders.addMethod('GET', new apigateway.LambdaIntegration(listOrders));
  }
}
