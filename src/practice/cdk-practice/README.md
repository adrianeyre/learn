# AWS CDK practice repository

The AWS CDK in TypeScript Course's Lessons use a small **Practice Repository**: a TypeScript CDK app for the Learn
Café on AWS (PRD §10.42). It grows Lesson by Lesson, from an S3 bucket for the menu page to an orders API (API Gateway,
TypeScript Lambda functions and DynamoDB), an "order placed" queue, a café-service construct of its own, cdk-nag
checks, `dev` and `prod` Stages and a GitHub Actions workflow, all with a Jest test suite.

**You don't need an AWS account for 11 of the 13 Lessons.** `npx cdk synth`, `npx cdk diff` against a saved template
and `npm test` all run on your own computer, for free. Only Lesson 3 (Bootstrap & First Deploy) and Lesson 11 (The
Café in the Cloud) deploy to AWS. They're **Cloud Lessons**: each starts with a cost warning and ends by deleting
everything it made.

## Set it up

You need Git 2.28 or newer and [Node.js](https://nodejs.org/) 24 or newer with npm (the Course was checked with
Node.js 26.14). It works on macOS, Linux and Windows (in WSL), and never changes your global Git settings. The script
runs `npm ci`, which downloads the pinned packages (about 340 MB, once).

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/cdk-practice/setup.sh                   # creates ./learn-cdk-practice and installs its packages
cd learn-cdk-practice
git switch --create lesson-2 lesson-2-start        # start a Lesson from its tag
npx cdk synth                                      # turn the app into a CloudFormation template
npm test                                           # run the Jest tests
```

**Start any Lesson in one command**, from the folder above `learn-cdk-practice`. It makes a fresh copy at that
Lesson's starting point and installs the packages:

```sh
bash learn/src/practice/cdk-practice/setup.sh --force --lesson 9
```

For the two Cloud Lessons you also need the [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html),
signed in to an AWS account you're allowed to use, with the Region set to `eu-west-2` (London). Lesson 3 shows how.

| Lesson                                     | Starting point    | What the Lesson uses                                                                           |
| ------------------------------------------ | ----------------- | ---------------------------------------------------------------------------------------------- |
| 1. What Is the AWS CDK?                    | `lesson-1-start`  | `cdk init app --language typescript`, the empty `LearnCdkPracticeStack`, `npx cdk synth`       |
| 2. Apps, Stacks & Constructs               | `lesson-2-start`  | `CafeStack` and its menu bucket, L1 and L2 constructs, `cdk ls`, `cdk.out`, logical IDs        |
| 3. Bootstrap & First Deploy ☁              | `lesson-3-start`  | `cdk bootstrap`, `cdk deploy`, `cdk diff`, `BucketDeployment`, RemovalPolicy, `cdk destroy`    |
| 4. Props, Outputs & Cross-Stack References | `lesson-4-start`  | `CafeStackProps`, `CfnOutput`, the `CafeMessaging` stack's queue shared with `Cafe`            |
| 5. Lambda Functions & API Gateway          | `lesson-5-start`  | `lambda/place-order.ts`, `NodejsFunction` and esbuild, `RestApi`, `scripts/invoke.ts`          |
| 6. DynamoDB & Permissions                  | `lesson-6-start`  | `TableV2`, `grantWriteData` and friends, the IAM policies in the template, `cdk diff`          |
| 7. Testing Your Infrastructure             | `lesson-7-start`  | `aws-cdk-lib/assertions`, `Match`, `Capture`, snapshots, the risky `lesson-7-risky`            |
| 8. Writing Your Own Constructs             | `lesson-8-start`  | `lib/cafe-service.ts`: one construct for the feedback and specials services, and its tests     |
| 9. Aspects & cdk-nag                       | `lesson-9-start`  | `lib/aspects.ts`, `cdk-nag`'s AWS Solutions checks, `Validations.of(…).acknowledge`            |
| 10. Environments & Configuration           | `lesson-10-start` | context in `cdk.json`, `-c`, `env`, `lib/cafe-stage.ts` for `Dev` and `Prod`                   |
| 11. The Café in the Cloud ☁                | `lesson-11-start` | `cdk deploy 'Dev/*'`, `curl`, the menu change, the deploy that rolls back (`lesson-11-broken`) |
| 12. CDK in CI/CD                           | `lesson-12-start` | `.github/workflows/cdk.yml`: synth, cdk-nag and tests on every pull request; OIDC              |
| 13. Refactoring & Importing                | `lesson-13-start` | `deployed/` (a saved template), `overrideLogicalId`, `cdk migrate` on `legacy/till.yaml`       |

`lesson-2-done` to `lesson-13-done` show how each Lesson ends, and `main` is the café after every Lesson (the same
as `lesson-13-done`). `lesson-7-risky` renames the orders table's construct, which looks harmless but would replace
the table, and `lesson-11-broken` passes every check but is refused by AWS. Every commit has a fixed author and date,
so commit ids are the same on every computer. Every Lesson uses the same packages, so `npm ci` once is enough.

## What's inside (at `main`)

| Path                        | What it is                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------ |
| `bin/learn-cdk-practice.ts` | The app: reads the settings in `cdk.json` and makes the `Dev` and `Prod` Stages                  |
| `lib/cafe-stage.ts`         | One copy of the café: the `Messaging` and `Cafe` stacks, with the Aspect and cdk-nag checks      |
| `lib/cafe-stack.ts`         | The menu bucket and page, the orders API, and the feedback and specials services                 |
| `lib/messaging-stack.ts`    | The "order placed" queue and its dead-letter queue                                               |
| `lib/cafe-orders.ts`        | The orders table, the place-order and list-orders functions and their routes                     |
| `lib/cafe-service.ts`       | `CafeService`: a reusable construct of a table, a function and a route                           |
| `lib/aspects.ts`            | An Aspect that checks every DynamoDB table has point-in-time recovery                            |
| `lambda/*.ts`               | The Lambda handlers, in TypeScript                                                               |
| `menu/index.html`           | The café's menu page, uploaded to the menu bucket                                                |
| `test/*.test.ts`            | Jest tests: fine-grained assertions, snapshots, the construct on its own, cdk-nag and the Stages |
| `.github/workflows/cdk.yml` | Synth and test on every pull request; diff and deploy with OIDC once AWS is set up               |

The packages are pinned to exact versions in `package.json` and `package-lock.json`: `aws-cdk-lib` 2.278.0,
`constructs` 10.8.1, the `aws-cdk` CLI 2.1149.0, TypeScript 7.0.2, esbuild 0.28.2, Jest 30.5.2 with `@swc/jest`
(which `cdk init` now sets up), `tsx` and `cdk-nag` 3.1.0. The Lambda functions run on Node.js 26.

## How it's tested

`bash src/practice/cdk-practice/test.sh` builds the repository from scratch and checks, with real commands and no AWS account,
that every Lesson's starting point and end synthesise and pass `npm test`, and that each Lesson's exercise works:
the cross-stack reference, the local handler, the risky rename failing its tests, cdk-nag stopping the synth, the
Stages, the saved-template diff after the refactor, and `cdk migrate`. CI runs it on every change to this folder.
