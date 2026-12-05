import * as cdk from 'aws-cdk-lib/core';
import { AwsSolutionsChecks } from 'cdk-nag';
import { Construct } from 'constructs';
import { TablesNeedPointInTimeRecovery } from './aspects';
import { CafeStack } from './cafe-stack';
import { MessagingStack } from './messaging-stack';

// The settings for one copy of the café. StageProps brings env (the account and Region) with it.
export interface CafeStageProps extends cdk.StageProps {
  readonly cafeName: string;
  // Keep the café's tables (and their orders) if the stack is destroyed. True for prod.
  readonly keepData: boolean;
}

// A Stage is one complete copy of the café: its messaging and café stacks, deployed together. The app makes one
// Stage for dev and one for prod from the same code, each with its own settings.
export class CafeStage extends cdk.Stage {
  public readonly messaging: MessagingStack;
  public readonly cafe: CafeStack;

  constructor(scope: Construct, id: string, props: CafeStageProps) {
    super(scope, id, props);

    // Inside a Stage, stacks are named after it: these become Dev-Messaging and Dev-Cafe, or Prod-….
    this.messaging = new MessagingStack(this, 'Messaging');
    this.cafe = new CafeStack(this, 'Cafe', {
      cafeName: props.cafeName,
      keepData: props.keepData,
      orderPlacedQueue: this.messaging.orderPlacedQueue,
    });

    // Aspects and validation plugins stop at a Stage's edge, so each Stage adds its own: our Aspect checks every
    // table, and cdk-nag stops the synth on any finding that hasn't been fixed or acknowledged with a reason.
    cdk.Aspects.of(this).add(new TablesNeedPointInTimeRecovery());
    cdk.Validations.of(this).addPlugins(new AwsSolutionsChecks(this));
  }
}
