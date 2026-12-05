# 22. AWS CDK taught synth-first in TypeScript, with two Cloud Lessons

Date: 2026-12-04

## Status

Accepted. Adds an exception to [ADR 0020](0020-third-party-libraries-in-practice-repositories.md): the AWS CDK
Practice Repository is TypeScript on Node.js, not Python. Follows the pattern of
[ADR 0021](0021-terraform-taught-with-the-docker-provider.md) for keeping hands-on work free.

## Context

Learners who finish Terraform often join teams that describe their AWS infrastructure with the **AWS Cloud
Development Kit (CDK)** instead: real code, in a real programming language, that _synthesises_ CloudFormation
templates. TypeScript is the language CDK itself is written in, and the one most CDK documentation and examples use.

Teaching it raises four questions:

1. **What does a Learner run it against?** Terraform's Course stays free by using the Docker provider. CDK has no
   such escape hatch: it only deploys to AWS, through CloudFormation. Learn's rule is that hands-on work is free
   unless a Lesson is a Cloud Lesson with a Cost Callout and a Clean-up Step (PRD §5.3, §10.1).
2. **Should an emulator stand in for AWS?** LocalStack (`cdklocal`) can deploy CDK apps without an account, but it
   is another tool to install, it behaves differently from AWS in places, and its free tier has been narrowing.
3. **Which language?** Every Practice Repository so far is Python (ADR 0020), but this Course is named for
   TypeScript, and the site has no TypeScript Course.
4. **Which test runner?** The site itself uses Vitest; `cdk init app --language typescript` generates Jest.

## Decision

- **AWS CDK in TypeScript gets its own Course** in the Technology Subject (PRD §10.42), recommending Terraform.
  Lesson 1 opens with a short infrastructure-as-code recap so a Learner who skipped Terraform can follow.
- **Synth-first.** Most Lessons run entirely on the Learner's own computer, at no cost and with no account:
  `cdk synth`, reading the generated CloudFormation template, `cdk diff` against a saved template, unit tests with
  `aws-cdk-lib/assertions`, snapshots and cdk-nag. Testing a synthesised template is a core CDK skill, not a
  stand-in for deploying.
- **Two Cloud Lessons, on AWS**: Lesson 3 (Bootstrap & First Deploy) and Lesson 11 (The Café in the Cloud), each
  with a Cost Callout and a Clean-up Step, using resources that stay inside the free tier or cost pennies.
- **LocalStack is mentioned, not taught.**
- **TypeScript everywhere**: the CDK app, and the Lambda handlers too (`NodejsFunction`, bundled with esbuild), so a
  Learner reads one language. No TypeScript is assumed: Lesson 1 has a "TypeScript in 5 minutes for CDK" Step and
  the Course has a TypeScript for CDK Cheatsheet.
- **Jest**, because it is what `cdk init` generates and what the CDK documentation shows.
- **The Practice Repository** (`learn-cdk-practice`) is a Node.js project with pinned `aws-cdk-lib`, `constructs`,
  the `aws-cdk` CLI, `typescript`, `esbuild`, `jest` (with `@swc/jest`, which `cdk init` now sets up instead of `ts-jest`) and `cdk-nag`, locked by `package-lock.json`.
  These are what the Course teaches, so ADR 0020's rule holds in spirit.
- **CI/CD is taught with GitHub Actions** (synth, test, cdk-nag and diff), matching the CI/CD with GitHub Actions
  Course. Deploying from Actions with OIDC is explained, and CDK Pipelines is compared in one Step but not built,
  because it would need a third Cloud Lesson.
- Cloud consoles are still not taught (PRD §3).

## Consequences

- Eleven of the thirteen Lessons, and every Cheatsheet, work for free on any computer with Node.js, and CI can run
  every Lesson's `cdk synth` and `npm test` from its tag.
- Learners add Node.js to their toolchain; the Practice Repository's README says which version.
- Some behaviour (rollbacks, drift, real IAM evaluation) is only seen in the two Cloud Lessons or explained.
- The Cloud Lessons need an AWS account to run end to end. As with Terraform's Lesson 8, the Course may be released
  with their signed-in, bootstrap, deploy and destroy output written by hand in CDK's and CloudFormation's real
  formats; the Labs files list each such Step, and whoever first runs them in an AWS account swaps in the real output.
- cdk-nag 3 is a policy validation plugin (`Validations.of(app).addPlugins(…)`, with findings acknowledged through
  `Validations.of(construct).acknowledge(…)`), not an Aspect, so Lesson 9 teaches Aspects with one of our own and
  cdk-nag as a plugin. New `cdk init` apps default to weak cross-stack references (`Fn::GetStackOutput`); Lesson 4
  teaches them beside the classic Export and `Fn::ImportValue`.
- CDK and its CLI release often, and the CLI is now versioned separately from `aws-cdk-lib`; ADR 0013 applies, and
  both versions are recorded in Last Verified.
