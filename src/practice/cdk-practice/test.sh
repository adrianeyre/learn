#!/usr/bin/env bash
# Tests src/practice/cdk-practice/setup.sh: builds the café's CDK app from scratch and checks every Lesson tag synthesises and
# passes its tests, then checks the exercises the Lessons rely on, with real cdk, npm and Jest commands and no AWS
# account. Usage: bash src/practice/cdk-practice/test.sh   (needs Git and Node.js 24 or newer; CI runs it on Linux, which is
# also what Windows Learners use in WSL).
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# has TEXT FILE — FILE contains TEXT. (grep -q at the end of a pipe can fail a pipefail script by closing early.)
has() { grep -q -- "$1" "$2"; }
# at TAG — a clean working tree at TAG, with no cdk.out left from the last one (node_modules is ignored, so it stays).
at() {
  git switch --quiet --discard-changes --detach "$1"
  git clean --quiet -fdx --exclude=node_modules
}
# cdk ARGS… — the CDK CLI as a Learner runs it, without colours, with errors in the same stream.
cdk() { NO_COLOR=1 npx cdk "$@" 2>&1; }
# template STACK FILE — writes the template that cdk synth made for STACK (such as Cafe or Dev/Cafe) to FILE.
template() {
  local stack="$1"
  case "$stack" in
    */*) cat cdk.out/assembly-"${stack%%/*}"/"${stack%%/*}${stack#*/}"*.template.json >"$2" ;;
    *) cat "cdk.out/$stack.template.json" >"$2" ;;
  esac
}

command -v npm >/dev/null || fail "Node.js and npm are needed"
# Learners don't run inside an AI agent, so make sure the CLI doesn't think it is in one.
unset AI_AGENT CLAUDECODE
export CDK_DISABLE_CLI_TELEMETRY=true
cd "$WORK"

# ---- the repository ------------------------------------------------------------------------------
bash "$SCRIPT" --help >"$WORK/help.txt"
has "--lesson 9" "$WORK/help.txt" || fail "--help should explain --lesson"
if bash "$SCRIPT" --lesson 14 x >/dev/null 2>&1; then fail "--lesson 14 should be refused"; fi
bash "$SCRIPT" --no-install >/dev/null
cd learn-cdk-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10 11 12 13; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
done
for n in 2 3 4 5 6 7 8 9 10 11 12 13; do
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
for t in lesson-7-risky lesson-11-broken; do git rev-parse --verify --quiet "$t" >/dev/null || fail "tag $t is missing"; done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-13-done)" ] || fail "main should end at lesson-13-done"
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-04T10:01" ] \
  || fail "first commit has the wrong author or date"
# Every package is pinned exactly (ADR 0013), and no Lesson changes them, so one npm ci serves every tag.
if grep -E '"[~^]|"latest"' package.json >/dev/null; then fail "a package in package.json is not pinned exactly"; fi
git diff --quiet lesson-1-start main -- package.json package-lock.json || fail "a Lesson changes the packages"
for pkg in aws-cdk-lib constructs aws-cdk typescript esbuild jest @swc/jest cdk-nag; do
  has "\"$pkg\": \"[0-9]" package.json || fail "$pkg should be pinned in package.json"
done
pass "setup.sh builds the repository: 13 Lessons' tags, fixed history, pinned packages"

npm ci --no-audit --no-fund --loglevel=error >/dev/null
[ "$(npx cdk --version 2>/dev/null | cut -d' ' -f1)" = 2.1149.0 ] || fail "the CDK CLI should be 2.1149.0"
pass "npm ci installs the pinned packages (CDK CLI $(npx cdk --version 2>/dev/null | cut -d' ' -f1))"

# ---- every Lesson's start and end synthesises and passes its tests, with no AWS account -------------
for t in $(git tag --list 'lesson-*-start' 'lesson-*-done' | sort -V); do
  at "$t"
  # '**' selects every stack, including those inside Stages (from Lesson 10).
  cdk synth --quiet '**' >"$WORK/synth.txt" || {
    cat "$WORK/synth.txt"
    fail "$t: cdk synth failed"
  }
  npm test --silent >"$WORK/test.txt" 2>&1 || {
    cat "$WORK/test.txt"
    fail "$t: npm test failed"
  }
done
pass "every lesson-N-start and lesson-N-done tag synthesises and passes npm test"

# ---- Lesson 1: an empty stack is still a template -------------------------------------------------
at lesson-1-start
cdk synth --quiet >/dev/null
template LearnCdkPracticeStack "$WORK/t.json"
has '"AWS::CDK::Metadata"' "$WORK/t.json" || fail "Lesson 1: the empty stack's template should have CDKMetadata"
has '"BootstrapVersion"' "$WORK/t.json" || fail "Lesson 1: the template should check the bootstrap version"
pass "Lesson 1: cdk synth turns the empty stack into a template"

# ---- Lesson 2: one L2 bucket, its logical ID and the construct tree --------------------------------
at lesson-2-done
[ "$(cdk ls)" = Cafe ] || fail "Lesson 2: cdk ls should list one stack, Cafe"
cdk synth --quiet >/dev/null
template Cafe "$WORK/t.json"
has '"MenuBucketC8A69DE7"' "$WORK/t.json" || fail "Lesson 2: the bucket's logical ID should be MenuBucketC8A69DE7"
has '"AWS::S3::BucketPolicy"' "$WORK/t.json" || fail "Lesson 2: enforceSSL should add a bucket policy"
has '"Cafe/MenuBucket/Resource"' cdk.out/tree.json || fail "Lesson 2: tree.json should hold the construct tree"
pass "Lesson 2: one L2 bucket becomes a bucket and a bucket policy, with a logical ID"

# ---- Lesson 3: a removal policy, and diff against a saved template ---------------------------------
at lesson-2-done
cdk synth --quiet >/dev/null
cp cdk.out/Cafe.template.json "$WORK/deployed.json"
at lesson-3-done
cdk diff --exclusively --template "$WORK/deployed.json" Cafe >"$WORK/diff.txt"
has 'Custom::CDKBucketDeployment' "$WORK/diff.txt" || fail "Lesson 3: the diff should add the BucketDeployment"
has 'DeletionPolicy' "$WORK/diff.txt" || fail "Lesson 3: the diff should change the bucket's DeletionPolicy"
pass "Lesson 3: cdk diff --template shows the menu upload and the new removal policy"

# ---- Lesson 4: a cross-stack reference, weak by default, strong when asked --------------------------
at lesson-4-done
[ "$(cdk ls | tr '\n' ' ')" = "CafeMessaging Cafe " ] || fail "Lesson 4: cdk ls should list CafeMessaging, then Cafe"
cdk synth --quiet >/dev/null
template Cafe "$WORK/t.json"
has '"Fn::GetStackOutput"' "$WORK/t.json" || fail "Lesson 4: cdk init's weak references use Fn::GetStackOutput"
cdk synth --quiet -c @aws-cdk/core:defaultCrossStackReferences=strong >/dev/null
template Cafe "$WORK/t.json"
has '"Fn::ImportValue"' "$WORK/t.json" || fail "Lesson 4: a strong reference should use Fn::ImportValue"
template CafeMessaging "$WORK/t.json"
has '"Export"' "$WORK/t.json" || fail "Lesson 4: a strong reference should make an Export"
pass "Lesson 4: the queue is shared with Fn::GetStackOutput, or an Export and Fn::ImportValue"

# ---- Lesson 5: a TypeScript handler, bundled by esbuild, behind API Gateway ------------------------
at lesson-5-done
npx tsx scripts/invoke.ts place-order '{"item":"latte"}' >"$WORK/out.txt"
has '"statusCode": 201' "$WORK/out.txt" || fail "Lesson 5: a latte should be accepted"
npx tsx scripts/invoke.ts place-order '{"item":"tea"}' >"$WORK/out.txt"
has '"statusCode": 400' "$WORK/out.txt" || fail "Lesson 5: tea should be refused"
cdk synth --quiet >/dev/null
ls cdk.out/asset.*/index.js >/dev/null 2>&1 || fail "Lesson 5: esbuild should write the bundle as index.js in cdk.out"
template Cafe "$WORK/t.json"
has '"nodejs26.x"' "$WORK/t.json" || fail "Lesson 5: the function should run on Node.js 26"
pass "Lesson 5: the handler runs locally, and synth bundles it into cdk.out"

# ---- Lesson 6: a table, and the least-privilege policies the grants write ---------------------------
at lesson-6-done
cdk synth --quiet >/dev/null
template Cafe "$WORK/t.json"
has '"AWS::DynamoDB::GlobalTable"' "$WORK/t.json" || fail "Lesson 6: TableV2 should make an AWS::DynamoDB::GlobalTable"
has '"dynamodb:PutItem"' "$WORK/t.json" || fail "Lesson 6: grantWriteData should allow dynamodb:PutItem"
has '"sqs:SendMessage"' "$WORK/t.json" || fail "Lesson 6: grantSendMessages should allow sqs:SendMessage"
pass "Lesson 6: grants write least-privilege IAM policies into the template"

# ---- Lesson 7: tests catch a risky rename before it's deployed -------------------------------------
at lesson-7-risky
cdk synth --quiet >/dev/null || fail "Lesson 7: the risky rename should still synthesise"
if npm test --silent >"$WORK/test.txt" 2>&1; then fail "Lesson 7: the tests should catch the risky rename"; fi
has 'keeps its logical ID' "$WORK/test.txt" || fail "Lesson 7: the logical ID test should fail"
has 'snapshot' "$WORK/test.txt" || fail "Lesson 7: the snapshot test should fail"
pass "Lesson 7: the logical ID and snapshot tests catch the risky rename"

# ---- Lesson 9: cdk-nag stops the synth on a finding that isn't acknowledged -------------------------
at lesson-9-done
sed -i.bak "s/id: 'AwsSolutions-S1'/id: 'AwsSolutions-S99'/" lib/cafe-stack.ts
if cdk synth --quiet >"$WORK/synth.txt"; then fail "Lesson 9: cdk-nag should stop the synth"; fi
has 'AwsSolutions-S1' "$WORK/synth.txt" || fail "Lesson 9: cdk-nag should report S1"
at lesson-9-done
sed -i.bak 's/pointInTimeRecoveryEnabled: true/pointInTimeRecoveryEnabled: false/' lib/cafe-service.ts
if cdk synth --quiet >"$WORK/synth.txt"; then fail "Lesson 9: the Aspect should stop the synth"; fi
has 'Turn on point-in-time recovery' "$WORK/synth.txt" || fail "Lesson 9: the Aspect should report the tables"
pass "Lesson 9: cdk-nag and our Aspect each stop the synth on a finding"

# ---- Lesson 10: dev and prod Stages from context ---------------------------------------------------
at lesson-10-done
cdk ls >"$WORK/ls.txt"
for s in 'Dev/Messaging (Dev-Messaging)' 'Dev/Cafe (Dev-Cafe)' 'Prod/Messaging (Prod-Messaging)' 'Prod/Cafe (Prod-Cafe)'; do
  has "$s" "$WORK/ls.txt" || fail "Lesson 10: cdk ls should list $s"
done
cdk synth --quiet 'Dev/*' -c cafe:account=123456789012 >/dev/null
has '123456789012' cdk.out/assembly-Dev/manifest.json || fail "Lesson 10: -c cafe:account should change the account"
pass "Lesson 10: one app makes Dev and Prod Stages, and -c changes their settings"

# ---- Lesson 11: the broken change passes every check ------------------------------------------------
at lesson-11-broken
npm test --silent >/dev/null 2>&1 || fail "Lesson 11: the broken change should pass the tests"
cdk synth --quiet 'Dev/*' >/dev/null || fail "Lesson 11: the broken change should synthesise"
template Dev/Cafe "$WORK/t.json"
has '"ReservedConcurrentExecutions": 5000' "$WORK/t.json" || fail "Lesson 11: the template should reserve 5000"
pass "Lesson 11: the change AWS will refuse passes synth, cdk-nag and the tests"

# ---- Lesson 12: the workflow is valid ---------------------------------------------------------------
at lesson-12-done
has "npx cdk synth --quiet '\*\*'" .github/workflows/cdk.yml || fail "Lesson 12: the workflow should synth every stack"
if command -v actionlint >/dev/null; then actionlint .github/workflows/cdk.yml || fail "Lesson 12: actionlint failed"; fi
pass "Lesson 12: the GitHub Actions workflow synthesises and tests the café"

# ---- Lesson 13: a move that keeps the table, and cdk migrate ---------------------------------------
at lesson-13-done
cdk synth --quiet 'Dev/*' >/dev/null
cdk diff --exclusively --template deployed/Dev-Cafe.template.json Dev/Cafe >"$WORK/diff.txt"
has '\[~\] AWS::DynamoDB::GlobalTable Cafe/Orders/Table OrdersTable315BB997' "$WORK/diff.txt" \
  || fail "Lesson 13: the orders table should keep its logical ID"
if grep -q 'GlobalTable.*destroy' "$WORK/diff.txt"; then fail "Lesson 13: no table should be destroyed"; fi
sed -i.bak '/overrideLogicalId/d' lib/cafe-orders.ts
cdk diff --exclusively --template deployed/Dev-Cafe.template.json Dev/Cafe >"$WORK/diff.txt"
has '\[-\] AWS::DynamoDB::GlobalTable.*OrdersTable315BB997 destroy' "$WORK/diff.txt" \
  || fail "Lesson 13: without overrideLogicalId the old table should be destroyed"
at lesson-13-done
cdk migrate --from-path legacy/till.yaml --stack-name CafeTill --language typescript --output-path "$WORK/till" \
  >"$WORK/migrate.txt" || {
  cat "$WORK/migrate.txt"
  fail "Lesson 13: cdk migrate failed"
}
has "new s3.CfnBucket(this, 'ReceiptsBucket'" "$WORK/till/CafeTill/lib/cafe_till-stack.ts" \
  || fail "Lesson 13: cdk migrate should write an L1 CfnBucket"
pass "Lesson 13: overrideLogicalId keeps the table, and cdk migrate turns a template into CDK"

echo "All checks passed."
