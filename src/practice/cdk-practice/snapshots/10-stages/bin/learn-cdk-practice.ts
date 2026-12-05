#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { CafeStage } from '../lib/cafe-stage';

// The App is the root of the construct tree. Every stack in it becomes one CloudFormation template.
const app = new cdk.App();

// Settings come from the context in cdk.json, not from the code. Change one for a single command with -c, for
// example: npx cdk synth -c cafe:account=123456789012
const account: string = app.node.getContext('cafe:account');
const region: string = app.node.getContext('cafe:region');
const stages = app.node.getContext('cafe:stages');

// Giving every stack an env (account and Region) makes it environment-specific: it can only be deployed there.
new CafeStage(app, 'Dev', { env: { account, region }, ...stages.dev });
new CafeStage(app, 'Prod', { env: { account, region }, ...stages.prod });
// The Aspect and cdk-nag checks now live in CafeStage: added to the App, they would not reach inside a Stage.
