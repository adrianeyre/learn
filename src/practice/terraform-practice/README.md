# Terraform practice repository

The Terraform Course's Lessons use a small **Practice Repository**: the Learn Café's containers, network and volume,
written in Terraform (PRD §10.32). It uses the **Docker provider**, so `terraform apply` makes real containers on
your own computer, for free: an nginx menu page, a Redis orders store on its own network with a volume, and later a
specials page and a hand-made till. A separate `aws/` folder holds the café's small AWS stack for the Cloud Lesson
(Lesson 8), which is the only part that can cost money.

## Set it up

You need Git 2.28 or newer, Docker (Docker Desktop on macOS and Windows, or Docker Engine on Linux) and
[Terraform](https://developer.hashicorp.com/terraform/install) 1.17 or newer. [OpenTofu](https://opentofu.org/docs/intro/install/)
1.13 or newer works too: type `tofu` wherever the Lessons say `terraform`. It works on macOS, Linux and Windows (in
WSL), and never changes your global Git settings.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/terraform-practice/setup.sh             # creates ./learn-terraform-practice
cd learn-terraform-practice
git switch --create lesson-2 lesson-2-start        # start a Lesson from its tag
terraform init                                     # download the Docker provider
terraform apply                                    # make the café's menu page: http://localhost:8080
terraform destroy                                  # remove everything when you've finished
```

**Start any Lesson in one command**, from the folder above `learn-terraform-practice`. It removes the café's
containers, networks and volumes (everything named `cafe-…`), makes a fresh copy at that Lesson's starting point
and, from Lesson 8 on, starts the state database:

```sh
bash learn/src/practice/terraform-practice/setup.sh --force --lesson 9
```

| Lesson                             | Starting point    | What the Lesson uses                                                                           |
| ---------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| 1. What Is Infrastructure as Code? | `lesson-1-start`  | `clickops.sh` (docker commands, one by one) beside `main.tf`; `terraform version`; `tofu`      |
| 2. Providers, Resources & State    | `lesson-2-start`  | `init`, `apply`, `state list`, `state show`, `terraform.tfstate`                               |
| 3. Plan & Apply                    | `lesson-3-start`  | `fmt` on an untidy `orders.tf`, `validate`, `plan -out`, the risky `lesson-3-risky`, `destroy` |
| 4. Variables, Outputs & Locals     | `lesson-4-start`  | `variables.tf` (a validation rule), `weekend.tfvars`, `outputs.tf`, `locals`, `templatefile`   |
| 5. Data Sources & Dependencies     | `lesson-5-start`  | `data "docker_registry_image"`, `depends_on`, `terraform graph`                                |
| 6. Modules                         | `lesson-6-start`  | `modules/cafe-site` called twice, and `hashicorp/dir/template` from the Registry               |
| 7. Remote State & Locking          | `lesson-7-start`  | a password in local state; `state-db/compose.yaml` (PostgreSQL); the `pg` backend; the lock    |
| 8. Terraform in the Cloud          | `lesson-8-start`  | `aws/`: an S3 bucket, the menu in it and a DynamoDB table (a **Cloud Lesson**)                 |
| 9. Workspaces & Environments       | `lesson-9-start`  | `terraform workspace new dev`; `envs/dev` and `envs/prod`                                      |
| 10. Terraform in CI/CD             | `lesson-10-start` | `fmt -check -recursive`, `plan -detailed-exitcode`; `.github/workflows/terraform.yml`          |
| 11. Drift, Import & Refactoring    | `lesson-11-start` | `plan -refresh-only`, `till.sh` and an `import` block, a `moved` block, `state rm`             |

`lesson-2-done` to `lesson-11-done` show how each Lesson ends, and `main` is the café after every Lesson (the same
as `lesson-11-done`). `lesson-3-risky` renames the orders volume, which looks harmless but replaces it, and
`lesson-11-import` has the import block before it's tidied away. Every commit has a fixed author and date, so commit
ids are the same on every computer.

## What's inside

| Name            | What it is                                                                     | On your computer      |
| --------------- | ------------------------------------------------------------------------------ | --------------------- |
| `cafe-menu`     | nginx 1.30, serving the menu page made from `site/menu.html.tmpl`              | http://localhost:8080 |
| `cafe-specials` | nginx 1.30, serving today's specials (from Lesson 6)                           | http://localhost:8081 |
| `cafe-orders`   | Redis 8.12, the orders store, on `cafe-net` with the `cafe-orders-data` volume | not published         |
| `cafe-till`     | nginx 1.30, made by hand by `till.sh` (Lesson 11)                              | not published         |
| `cafe-state-db` | PostgreSQL 19, holding the state from Lesson 7 on (`state-db/compose.yaml`)    | 127.0.0.1:15432       |

- **State is never committed.** `.gitignore` leaves out `terraform.tfstate`, `.terraform/` and saved plans, so
  switching between tags keeps your state, and `terraform plan` shows how the new tag differs from what you made.
  Commit or undo your own changes before you switch.
- **The orders password** is made by `setup.sh` and kept in `secrets/orders.conf`, which Git ignores. From Lesson 7
  on, Terraform only knows the file's path, so the password never reaches the state.
- **The state database** has no password and only listens on your own computer. That's fine for practice, never for
  a real team, which uses something like an S3 bucket with locking (Lesson 7 and `aws/backend.tf`).
- **Workspaces** (Lesson 9) give each copy of the café its own names and ports: the `dev` workspace makes
  `cafe-dev-menu` on 8180. `envs/dev` and `envs/prod` serve one page each, on 8380 and 8480.
- **Lesson 8 costs money.** `aws/` makes a private S3 bucket, one small file and an on-demand DynamoDB table in
  `eu-west-2`, for well under 1p while it exists. Run `terraform destroy` in `aws/` as soon as you've finished.
- The lock files (`.terraform.lock.hcl`) list the providers' checksums for Linux and macOS, on Intel and Arm, so
  `terraform init` gets exactly the same providers everywhere and never changes them.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the first, and every later folder holds only the files that change (plus `_remove.txt`, listing any files to
delete). The `branch-*` folder is `lesson-3-risky`. [`test.sh`](test.sh) checks every exercise the Lessons rely on,
with real `terraform` and `docker` commands, and removes everything it made; CI runs it on Linux. It only
initialises and validates `aws/`, because applying it needs an AWS account.

The Terminal Labs in the Course show output from this repository, recorded with Terraform 1.17.3, the Docker
provider 4.7.0 and the AWS provider 6.74.0 on Linux. If you change a snapshot, run the Labs' commands again and
update their output. Versions are pinned exactly and kept up to date
([ADR 0013](../../../docs/architectural-decision-record/0013-always-on-latest-stable-versions.md)).
