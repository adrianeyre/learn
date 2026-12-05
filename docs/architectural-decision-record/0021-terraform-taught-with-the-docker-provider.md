# 21. Terraform taught as its own Course, with the Docker provider and one AWS Cloud Lesson

Date: 2026-12-03

## Status

Accepted. Changes one consequence of [ADR 0008](0008-kubernetes-as-two-courses-using-provider-clis.md): Terraform
is no longer "mentioned as a next step only". The Kubernetes in the Cloud Lessons still use the providers' CLIs.

## Context

Version 1 left Terraform out on purpose (PRD §3), and ADR 0008 chose provider CLIs over Terraform for the
Kubernetes Cloud Lessons, because commands are easy to copy and change less than consoles. Since then, Learners
who finish Docker keep meeting Terraform at work: it is how most teams describe their infrastructure, review changes
to it and keep it the same across environments. It is the natural next step after Docker, and the
Development Fundamentals and Technology Courses now cover everything around it (the command line, Git, Docker).

Teaching Terraform raises three questions:

1. **What does a Learner run it against?** Most Terraform examples make cloud resources, which need an account,
   a credit card and care to avoid a bill. Learn's rule is that hands-on work is free unless a Lesson is a Cloud
   Lesson with a Cost Callout and a Clean-up Step (PRD §5.3, §10.1).
2. **Which cloud?** Kubernetes in the Cloud covers three providers because comparing managed Kubernetes is its
   subject. Terraform's ideas (providers, state, plans) are the same for every cloud.
3. **Terraform or OpenTofu?** In 2023 HashiCorp moved Terraform to the Business Source License (BSL 1.1), which
   isn't an open-source licence. OpenTofu, a fork run by the Linux Foundation, stays under MPL 2.0 and reads the
   same `.tf` files with the same commands.

## Decision

- **Terraform gets its own Course** in the Technology Subject (PRD §10.32), recommending Docker.
- **Every Lesson but one uses the Docker provider** (`kreuzwerker/docker`) against the Learner's own Docker, through
  the `learn-terraform-practice` Practice Repository. Containers, networks and volumes are real resources with real
  state, real plans and real drift, made and destroyed in seconds, at no cost and with no account.
- **One Lesson, Terraform in the Cloud, is a Cloud Lesson, on AWS only**: a private S3 bucket, one file and an
  on-demand DynamoDB table, which cost well under a penny, with a Cost Callout and a Clean-up Step. AWS is the most
  widely used cloud and one provider is enough to show that the workflow is unchanged.
- **Remote state and locking are practised locally**, with Terraform's `pg` backend and a PostgreSQL container, so
  locking can be seen for real without a cloud account. The Lesson explains the S3 backend (with `use_lockfile`)
  that a team on AWS would use, and the CI/CD Lesson's workflow uses it.
- **Terraform is taught, and OpenTofu is explained.** Lesson 1 says what the licence change means and shows that
  OpenTofu is a drop-in alternative (`tofu` in place of `terraform`); the Practice Repository works with both.
  Terraform is still what most job adverts, documentation and existing code use.
- Cloud consoles are still not taught.

## Consequences

- Learners practise the whole Terraform workflow (init, plan, apply, destroy, state, modules, workspaces, import and
  refactoring) for free, on any computer with Docker, and CI can run every exercise.
- The Docker provider is a partner provider, not one HashiCorp writes, and it's less familiar than the cloud ones.
  Lessons say so, and the Cloud Lesson shows the same ideas with the AWS provider.
- Docker resources have fewer settings than cloud ones, so some topics (such as IAM, or sensitive values in a
  provider's write-only arguments) are explained rather than practised. The Docker provider has no write-only
  arguments, so Lesson 7 keeps a secret out of state by giving Terraform a file path instead of the secret.
- The Cloud Lesson's commands need an AWS account to run end to end, like Kubernetes in the Cloud. The Course was
  released without that run, because no AWS account could be used: the Lesson's signed-in, apply and destroy output
  is written by hand in Terraform's and the AWS CLI's real formats, and its Labs file lists each such Step. Whoever
  first runs the Lesson in an AWS account swaps in the real output.
- If the licence or the two tools drift apart, Lesson 1's OpenTofu note and the Practice Repository's README are the
  places to update.
