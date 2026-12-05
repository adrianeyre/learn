import * as cdk from 'aws-cdk-lib/core';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import { Construct } from 'constructs';

// The Learn Café on AWS: an S3 bucket holding the café's menu page.
export class CafeStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const menuBucket = new s3.Bucket(this, 'MenuBucket', {
      enforceSSL: true,
      // By default a bucket is kept (RETAIN) when its stack is destroyed, so no data is lost by accident.
      // The menu can be uploaded again at any time, so delete the bucket, and every file in it, with the stack.
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // Uploads everything in the menu/ folder to the bucket on every deploy.
    new s3deploy.BucketDeployment(this, 'MenuDeployment', {
      sources: [s3deploy.Source.asset('menu')],
      destinationBucket: menuBucket,
    });
  }
}
