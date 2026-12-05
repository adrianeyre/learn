import * as cdk from 'aws-cdk-lib/core';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

// The Learn Café on AWS. For now it is one S3 bucket, which will hold the café's menu page.
export class CafeStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // An L2 construct: one line, with safe defaults. CDK encrypts the bucket and blocks public access.
    // enforceSSL adds a bucket policy that refuses any request not made over HTTPS.
    new s3.Bucket(this, 'MenuBucket', {
      enforceSSL: true,
    });
  }
}
