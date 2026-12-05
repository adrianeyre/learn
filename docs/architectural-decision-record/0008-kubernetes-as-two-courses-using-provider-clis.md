---
status: accepted
date: 2026-12-02
---

# Kubernetes content as two Courses, taught with provider CLIs

Kubernetes is split into **Kubernetes Fundamentals** (provider-agnostic) and **Kubernetes in the Cloud** (GKE, EKS, AKS plus shared cloud concepts), rather than one large Course or one Course per provider. A single Course would force GKE and AKS Questions on a Learner who only cares about AWS in the Course Quiz; four Courses would fragment shared cloud concepts. Cloud Lessons use the providers' CLIs (`gcloud`, `eksctl`/`aws`, `az`) rather than web consoles or Terraform, because commands are copyable, reproducible and change less often than console UIs.

## Consequences

- All Lessons build on the shared Python Sample App introduced in the Docker Course, which both Kubernetes Courses list as a Recommended Course.
- Kubernetes Fundamentals opens with a short "Containers in 5 Minutes" recap rather than duplicating the Docker Course.
- Every Cloud Lesson carries a Cost Callout and a Clean-up Step, and every Lesson a Last Verified date, enforced at build ([ADR 0004](0004-content-as-files-with-build-time-validation.md)).
- Terraform is mentioned as a next step only. Vendor logos are not used. (Terraform later got its own Course: see [ADR 0021](0021-terraform-taught-with-the-docker-provider.md). These Cloud Lessons still use the provider CLIs.)
