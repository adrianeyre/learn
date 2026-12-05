import * as cdk from 'aws-cdk-lib/core';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { IConstruct } from 'constructs';

// An Aspect visits every construct in the tree, just before the app is synthesised. This one checks that every
// DynamoDB table has point-in-time recovery turned on, so a mistake can be undone by restoring the table to any
// second in the last 35 days. cdk-nag's own rule for this (DDB3) doesn't look at TableV2's tables.
export class TablesNeedPointInTimeRecovery implements cdk.IAspect {
  public visit(node: IConstruct): void {
    // Aspects see every construct, so act only on the ones you care about: here, TableV2's L1 resource.
    if (!(node instanceof dynamodb.CfnGlobalTable)) {
      return;
    }
    // TableV2 fills in its replicas late, so resolve them to plain values before reading them.
    const replicas = cdk.Stack.of(node).resolve(
      node.replicas,
    ) as dynamodb.CfnGlobalTable.ReplicaSpecificationProperty[];
    const covered = replicas.every((replica) => {
      const pitr = replica.pointInTimeRecoverySpecification as
        dynamodb.CfnGlobalTable.PointInTimeRecoverySpecificationProperty | undefined;
      return pitr?.pointInTimeRecoveryEnabled === true;
    });
    if (!covered) {
      cdk.Annotations.of(node).addError('Turn on point-in-time recovery: pointInTimeRecoverySpecification');
    }
  }
}
