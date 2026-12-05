#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { CafeStack } from '../lib/cafe-stack';

// The App is the root of the construct tree. Every stack in it becomes one CloudFormation template.
const app = new cdk.App();
new CafeStack(app, 'Cafe');
