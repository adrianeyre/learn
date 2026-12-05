#!/usr/bin/env bash
# Tests src/practice/terraform-practice/setup.sh: builds the café's Terraform project from scratch and checks every exercise the
# Terraform Lessons rely on, with real terraform and docker commands, then removes everything it made.
# Usage: bash src/practice/terraform-practice/test.sh   (needs Git, Docker and Terraform 1.17 or newer; CI runs it on Linux,
# which is also what Windows Learners use in WSL). It removes every container, network and volume whose name
# starts with "cafe-", so destroy your own café first.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
WORK="$(mktemp -d)"
cleanup() {
  local ids
  ids="$(docker ps --all --quiet --filter 'name=^cafe-')" && [ -n "$ids" ] && docker rm --force --volumes $ids >/dev/null
  ids="$(docker network ls --quiet --filter 'name=^cafe-')" && [ -n "$ids" ] && docker network rm $ids >/dev/null
  ids="$(docker volume ls --quiet --filter 'name=^cafe-')" && [ -n "$ids" ] && docker volume rm $ids >/dev/null
  rm -rf "$WORK"
}
trap cleanup EXIT
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# tf ARGS… — terraform, without colours, with errors in the same stream (as a terminal shows them).
tf() {
  terraform "$@" 2>&1 | sed $'s/\x1b\\[[0-9;]*m//g'
  return "${PIPESTATUS[0]}"
}
# has TEXT FILE — FILE contains TEXT. (grep -q at the end of a pipe can fail a pipefail script by closing early.)
has() { grep -q -- "$1" "$2"; }
# at TAG — a clean working tree at TAG (state files are ignored by Git, so they stay).
at() { git switch --quiet --discard-changes --detach "$1"; }
# plan_says TEXT — the plan's output contains TEXT.
plan_says() {
  tf plan "${@:2}" >"$WORK/plan.txt" || true
  has "$1" "$WORK/plan.txt"
}
# page PORT — the page served on PORT (nginx can take a moment to start).
page() {
  local i
  for i in 1 2 3 4 5 6 7 8 9 10; do
    curl --silent --fail "http://localhost:$1" && return 0
    sleep 1
  done
  return 1
}

command -v terraform >/dev/null || fail "terraform is needed"
docker info >/dev/null 2>&1 || fail "Docker is needed, and must be running"
cleanup
WORK="$(mktemp -d)"
cd "$WORK"

# ---- the repository ------------------------------------------------------------------------------
bash "$SCRIPT" --help >"$WORK/help.txt"
has "--lesson 9" "$WORK/help.txt" || fail "--help should explain --lesson"
if bash "$SCRIPT" --lesson 12 x >/dev/null 2>&1; then fail "--lesson 12 should be refused"; fi
bash "$SCRIPT" >/dev/null
cd learn-terraform-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean (secrets/ should be ignored)"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10 11; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
done
for n in 2 3 4 5 6 7 8 9 10 11; do
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
for t in lesson-3-risky lesson-11-import; do git rev-parse --verify --quiet "$t" >/dev/null || fail "tag $t is missing"; done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-11-done)" ] || fail "main should end at lesson-11-done"
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-03T10:01" ] \
  || fail "first commit has the wrong author or date"
grep -q '^requirepass [a-z0-9]\{20\}$' secrets/orders.conf || fail "secrets/orders.conf should hold a 20-character password"
# Every provider, image and module version is pinned exactly (ADR 0013).
grep -rhE '^\s+version\s+=' --include='*.tf' . >"$WORK/versions.txt"
if grep -vE '"[0-9]+\.[0-9]+\.[0-9]+"' "$WORK/versions.txt" >/dev/null; then fail "a provider or module version is not pinned"; fi
grep -rhoE '(nginx|redis|postgres):[0-9][^" ]*' --include='*.tf' --include='*.yaml' --include='*.sh' . | sort -u >"$WORK/images.txt"
[ "$(wc -l <"$WORK/images.txt")" -eq 3 ] || fail "expected exactly one version each of nginx, redis and postgres"
if grep -vE ':[0-9]+\.[0-9]+(\.[0-9]+)?-alpine$' "$WORK/images.txt" >/dev/null; then fail "an image is not pinned to an exact version"; fi
grep -q 'terraform_version: 1.17.3' .github/workflows/terraform.yml || fail "the CI workflow should pin Terraform"
for tag in $(git tag); do
  at "$tag"
  case "$tag" in
    lesson-3-start | lesson-10-start) ;; # left untidy on purpose, for terraform fmt
    *) terraform fmt -check -recursive >/dev/null || fail "$tag isn't formatted (terraform fmt)" ;;
  esac
done
pass "tags, fixed authors and dates, a private password, pinned versions and formatted code"

# ---- one command reaches a Lesson's starting point, with the state database running from Lesson 8 -----------
cd "$WORK"
bash "$SCRIPT" --force --lesson 9 >/dev/null 2>&1 || fail "--force --lesson 9 should work"
cd learn-terraform-practice
[ "$(git rev-parse HEAD)" = "$(git rev-parse lesson-9-start)" ] || fail "--lesson 9 should check out lesson-9-start"
[ "$(docker inspect --format '{{.State.Health.Status}}' cafe-state-db)" = healthy ] || fail "the state database should be running"
cd "$WORK"
bash "$SCRIPT" --force --lesson 2 >/dev/null || fail "--force --lesson 2 should work"
docker inspect cafe-state-db >/dev/null 2>&1 && fail "--force should remove the old state database"
cd learn-terraform-practice
pass "--lesson N gives a fresh copy at Lesson N's start, and --force removes the old café"

# ---- Lesson 1: the imperative script fails the second time --------------------------------------------
at lesson-1-start
bash clickops.sh >/dev/null 2>&1 || fail "clickops.sh should make the menu"
page 8080 >"$WORK/page.txt" || true
has "Learn Café" "$WORK/page.txt" || fail "clickops.sh's menu should be on 8080"
if bash clickops.sh >"$WORK/again.txt" 2>&1; then fail "clickops.sh should fail the second time"; fi
grep -q 'is already in use' "$WORK/again.txt" || fail "clickops.sh should fail because cafe-menu exists"
docker rm --force cafe-menu >/dev/null
pass "Lesson 1: clickops.sh makes the menu once, then fails"

# ---- Lesson 2: providers, resources and state ----------------------------------------------------------
at lesson-2-start
tf init >/dev/null
[ -f .terraform.lock.hcl ] || fail "terraform init should make the lock file"
rm .terraform.lock.hcl && at lesson-2-done && tf init >/dev/null
[ "$(git status --porcelain)" = "" ] || fail "the committed lock file should work on this platform unchanged"
tf apply -auto-approve >/dev/null
page 8080 | grep "Latte £3.20" >/dev/null || fail "the menu should be on 8080"
[ "$(tf state list | tr '\n' ' ')" = "docker_container.menu docker_image.nginx " ] || fail "state should list the image and container"
grep -q '"name": "cafe-menu"' terraform.tfstate || fail "the state file should hold the container"
docker rm --force cafe-menu >/dev/null
plan_says "Plan: 1 to add, 0 to change, 0 to destroy." || fail "a deleted container should be made again"
tf destroy -auto-approve >/dev/null
pass "Lesson 2: init, apply, state list and a container made again"

# ---- Lesson 3: fmt, validate, plan, apply, a risky plan and destroy -------------------------------------
at lesson-3-start
[ "$(terraform fmt -check)" = "orders.tf" ] || fail "orders.tf should need formatting at lesson-3-start"
terraform fmt >/dev/null
git diff --quiet lesson-3-done -- orders.tf || fail "terraform fmt should give exactly lesson-3-done's orders.tf"
at lesson-3-done
tf init >/dev/null
tf validate | grep "Success! The configuration is valid." >/dev/null || fail "validate should pass"
tf plan -out=tfplan >/dev/null
tf apply tfplan | grep "Resources: 6 added, 0 changed, 0 destroyed." >/dev/null || fail "apply should make 6 things"
rm tfplan
at lesson-3-risky
plan_says "docker_volume.orders must be replaced" || fail "the risky rename should replace the volume"
grep -q "Plan: 2 to add, 0 to change, 2 to destroy." "$WORK/plan.txt" || fail "the risky rename should replace 2 things"
at lesson-3-done
plan_says "No changes." || fail "back on lesson-3-done there should be nothing to do"
tf destroy -auto-approve | grep "Resources: 6 destroyed." >/dev/null || fail "destroy should remove 6 things"
pass "Lesson 3: fmt matches the tag, the risky rename replaces the volume, and destroy removes everything"

# ---- Lesson 4: variables, outputs and locals ----------------------------------------------------------------
at lesson-4-done
tf init >/dev/null
tf apply -auto-approve >/dev/null
[ "$(tf output -raw menu_url)" = "http://localhost:8080" ] || fail "menu_url should be http://localhost:8080"
[ "$(tf output -raw orders_container)" = "cafe-orders" ] || fail "orders_container should be cafe-orders"
tf apply -auto-approve -var-file=weekend.tfvars >/dev/null
page 8080 | grep "Learn Café at the weekend" >/dev/null || fail "weekend.tfvars should change the café's name"
page 8080 | grep "Cinnamon bun £2.90" >/dev/null || fail "weekend.tfvars should add the cinnamon bun"
plan_says "The menu port must be a number from 1024 to 65535." -var menu_port=80 || fail "port 80 should be refused"
tf destroy -auto-approve >/dev/null
pass "Lesson 4: outputs, a .tfvars file and a validation rule"

# ---- Lesson 5: data sources and dependencies ---------------------------------------------------------------
at lesson-5-done
tf apply -auto-approve >"$WORK/apply.txt"
grep -q "data.docker_registry_image.nginx: Read complete" "$WORK/apply.txt" || fail "the data source should be read"
[ "$(grep -n 'docker_container.orders: Creation complete' "$WORK/apply.txt" | cut -d: -f1)" -lt \
  "$(grep -n 'docker_container.menu: Creating' "$WORK/apply.txt" | cut -d: -f1)" ] || fail "orders should start before the menu"
tf graph | grep '"docker_container.menu" -> "docker_container.orders"' >/dev/null || fail "the graph should show the explicit dependency"
tf graph | grep '"docker_image.nginx" -> "data.docker_registry_image.nginx"' >/dev/null || fail "the graph should show the data source"
tf destroy -auto-approve >/dev/null
pass "Lesson 5: the data source is read, and the graph shows both kinds of dependency"

# ---- Lesson 6: modules -----------------------------------------------------------------------------------
at lesson-6-done
tf init | grep "Downloading registry.terraform.io/hashicorp/dir/template 1.0.2" >/dev/null || fail "init should download the registry module"
tf apply -auto-approve >/dev/null
page 8080 | grep "Blueberry muffin £2.60" >/dev/null || fail "module menu should serve the menu"
page 8081 | grep "Today's specials" >/dev/null || fail "module specials should serve the specials"
tf state list | grep "module.specials.docker_container.site" >/dev/null || fail "state should list the module's resources"
tf destroy -auto-approve >/dev/null
pass "Lesson 6: our own module twice, and a registry module"

# ---- Lesson 7: remote state, locking and keeping a secret out of state ------------------------------------------
at lesson-7-start
TF_VAR_orders_password=flat-white-42 tf apply -auto-approve >/dev/null
grep -q flat-white-42 terraform.tfstate || fail "the password should be in the local state at lesson-7-start"
docker compose --file state-db/compose.yaml --progress quiet up --detach --wait
at lesson-7-done
tf init -migrate-state -force-copy >/dev/null
[ ! -s terraform.tfstate ] || fail "the local state should be empty after moving it to the database"
rm terraform.tfstate terraform.tfstate.backup
tf apply -auto-approve >/dev/null
if tf state pull | grep flat-white-42 >/dev/null; then fail "the password should no longer be in the state"; fi
tf state pull | grep '/secrets/orders.conf' >/dev/null || fail "the state should only hold the password file's path"
docker exec cafe-orders redis-cli ping | grep NOAUTH >/dev/null || fail "the orders store should need its password"
docker exec cafe-orders redis-cli -a "$(cut -d' ' -f2 secrets/orders.conf)" --no-auth-warning ping | grep PONG >/dev/null \
  || fail "the password in secrets/orders.conf should work"
(sleep 30 | terraform apply -no-color -input=true -var 'cafe_name=Learn Café on Sunday' >/dev/null 2>&1 &)
sleep 12
plan_says "Error acquiring the state lock" || fail "a second plan should wait for the lock"
sleep 25
plan_says "No changes." || fail "once the lock is free, plan should work"
pass "Lesson 7: state in PostgreSQL, the password kept out of it, and the lock"

# ---- Lesson 8: the AWS folder (checked without an AWS account) ----------------------------------------------
at lesson-8-start
(cd aws && tf init -backend=false >/dev/null && tf validate | grep "Success!" >/dev/null) || fail "aws/ should validate"
git diff --quiet || fail "aws/.terraform.lock.hcl should work on this platform unchanged"
grep -q "force_destroy = true" aws/main.tf || fail "terraform destroy must be able to delete the bucket"
pass "Lesson 8: aws/ initialises and validates"

# ---- Lesson 9: workspaces and separate folders -------------------------------------------------------------
at lesson-9-done
tf apply -auto-approve >/dev/null
tf workspace new dev >/dev/null
tf apply -auto-approve >/dev/null
page 8180 | grep "Learn Café" >/dev/null || fail "the dev workspace's menu should be on 8180"
docker inspect cafe-dev-orders >/dev/null || fail "the dev workspace should name things cafe-dev-"
tf destroy -auto-approve >/dev/null
tf workspace select default >/dev/null
tf workspace delete dev >/dev/null
tf destroy -auto-approve >/dev/null
(cd envs/prod && tf init >/dev/null && tf apply -auto-approve >/dev/null)
page 8480 | grep "Learn Café (prod)" >/dev/null || fail "envs/prod's menu should be on 8480"
(cd envs/prod && tf destroy -auto-approve >/dev/null)
(cd envs/dev && tf init >/dev/null && tf validate >/dev/null) || fail "envs/dev should validate"
git diff --quiet || fail "the envs lock files should work on this platform unchanged"
pass "Lesson 9: a dev workspace beside default, and the prod folder with its own state"

# ---- Lesson 10: the checks CI runs -------------------------------------------------------------------------
at lesson-10-start
set +e
terraform fmt -check -recursive >/dev/null
code=$?
set -e
[ "$code" = 3 ] || fail "fmt -check should exit 3 at lesson-10-start (it gave $code)"
terraform fmt -recursive >/dev/null
git diff --quiet lesson-10-done -- weekend.tfvars || fail "fmt should give exactly lesson-10-done's weekend.tfvars"
git checkout -- weekend.tfvars
at lesson-10-done
for dir in . envs/dev envs/prod aws; do
  (cd "$dir" && terraform fmt -check -recursive >/dev/null && tf init -backend=false >/dev/null && tf validate >/dev/null) \
    || fail "the CI checks should pass in $dir"
done
tf init -reconfigure >/dev/null
set +e
tf plan -detailed-exitcode -out=tfplan >/dev/null
code=$?
set -e
[ "$code" = 2 ] || fail "plan -detailed-exitcode should exit 2 when there are changes (it gave $code)"
tf apply tfplan >/dev/null && rm tfplan
tf plan -detailed-exitcode >/dev/null || fail "plan -detailed-exitcode should exit 0 with nothing to do"
pass "Lesson 10: fmt -check, validate everywhere, and plan's exit codes"

# ---- Lesson 11: drift, import, moved and state commands -----------------------------------------------------
at lesson-11-start
docker update --restart always cafe-menu >/dev/null
tf plan -refresh-only | grep 'restart .* = "no" -> "always"' >/dev/null || fail "refresh-only should show the drift"
plan_says 'restart .* = "always" -> "no"' || fail "plan should put the drift back"
tf apply -auto-approve >/dev/null
bash till.sh >/dev/null
at lesson-11-import
plan_says "Plan: 1 to import, 0 to add, 1 to change, 0 to destroy." || fail "the till should be imported, not replaced"
tf apply -auto-approve >/dev/null
at lesson-11-done
tf init >/dev/null
plan_says "module.specials.docker_container.site has moved to module.specials_board.docker_container.site" \
  || fail "the moved block should move the specials"
grep -q "Plan: 0 to add, 0 to change, 0 to destroy." "$WORK/plan.txt" || fail "the rename should change nothing"
tf apply -auto-approve >/dev/null
tf state rm docker_container.till | grep "Successfully removed 1 resource instance(s)." >/dev/null || fail "state rm should forget the till"
docker inspect cafe-till >/dev/null || fail "state rm must not delete the till"
tf import docker_container.till "$(cat till.id)" | grep "Import successful!" >/dev/null || fail "terraform import should bring it back"
tf destroy -auto-approve >/dev/null
docker inspect cafe-till >/dev/null 2>&1 && fail "destroy should remove the imported till"
pass "Lesson 11: drift, an import block, a moved block, state rm and terraform import"

echo "All Terraform practice repository checks passed."
