#!/usr/bin/env bash
# Creates the Practice Repository used by the AWS CDK in TypeScript Course (PRD §10.42): a TypeScript CDK app for the
# Learn Café on AWS, built up Lesson by Lesson, with a tag for each Lesson's start and end. Everything but Lessons 3
# and 11 runs on your own computer with no AWS account: cdk synth, cdk diff against a saved template, and Jest.
#
#   bash src/practice/cdk-practice/setup.sh                     creates ./learn-cdk-practice and runs npm ci in it
#   bash src/practice/cdk-practice/setup.sh ~/somewhere         creates it somewhere else
#   bash src/practice/cdk-practice/setup.sh --force DIR         replaces DIR
#   bash src/practice/cdk-practice/setup.sh --force --lesson 9  a fresh copy at Lesson 9's starting point
#   bash src/practice/cdk-practice/setup.sh --no-install        skips npm ci (run it yourself later)
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer, and Node.js 24 or newer with npm. It never
# touches your global Git settings: they are set inside the practice repository only.
set -euo pipefail

FORCE=0
INSTALL=1
LESSON=""
TARGET=""
while [ $# -gt 0 ]; do
  case "$1" in
    -f | --force) FORCE=1 ;;
    --no-install) INSTALL=0 ;;
    -l | --lesson)
      LESSON="${2:-}"
      shift
      ;;
    --lesson=*) LESSON="${1#--lesson=}" ;;
    -h | --help)
      sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $1 (try --help)" >&2
      exit 2
      ;;
    *) TARGET="$1" ;;
  esac
  shift
done
TARGET="${TARGET:-learn-cdk-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"

case "$LESSON" in
  "" | [1-9] | 1[0-3]) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 13 (you gave '$LESSON')." >&2
    exit 2
    ;;
esac

if [ -e "$TARGET" ]; then
  if [ "$FORCE" = 1 ]; then
    rm -rf "$TARGET"
  else
    echo "$TARGET already exists. Use --force to replace it, or choose another folder." >&2
    exit 1
  fi
fi

# Git 2.28+ is needed for `git init --initial-branch`.
version="$(git --version | sed 's/[^0-9.]*\([0-9][0-9]*\)\.\([0-9][0-9]*\).*/\1 \2/')"
read -r major minor <<<"$version"
if [ "${major:-0}" -lt 2 ] || { [ "${major:-0}" -eq 2 ] && [ "${minor:-0}" -lt 28 ]; }; then
  echo "Git 2.28 or newer is needed (you have $(git --version))." >&2
  exit 1
fi

git init --quiet --initial-branch=main "$TARGET"
cd "$TARGET"

# Settings for this repo only, so the history is the same on every computer.
git config user.name "Learn Practice"
git config user.email "practice@learn.invalid"
git config commit.gpgsign false
git config tag.gpgsign false
git config core.autocrlf false
git config core.hooksPath .git/no-hooks
git config advice.detachedHead false

# Every commit gets a fixed date, a minute apart, so commit ids are identical everywhere.
TICK=0
# snapshot DIR MESSAGE — lays the files in snapshots/DIR over the working tree, deletes the paths listed
# in DIR/_remove.txt, and commits the result.
snapshot() {
  local when path
  cp -R "$SNAPSHOTS/$1/." .
  if [ -f _remove.txt ]; then
    while IFS= read -r path; do
      [ -n "$path" ] && git rm --quiet -- "$path"
    done <_remove.txt
    rm _remove.txt
  fi
  TICK=$((TICK + 1))
  when="2026-12-04T10:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café, one commit per Lesson that changes it ------------------------------------------
snapshot 01-start "Create the app with cdk init app --language typescript, and pin every package"
tags lesson-1-start lesson-2-start
snapshot 02-cafe-stack "Replace the empty stack with the café's stack and its menu bucket"
tags lesson-2-done lesson-3-start
snapshot 03-first-deploy "Upload the menu page, and delete the bucket with the stack"
tags lesson-3-done lesson-4-start
snapshot 04-props-outputs "Add the messaging stack's queue, typed props and outputs"
tags lesson-4-done lesson-5-start
snapshot 05-lambda-api "Take orders with a TypeScript Lambda function behind API Gateway"
tags lesson-5-done lesson-6-start
snapshot 06-dynamodb "Keep orders in DynamoDB, with grants for each function"
tags lesson-6-done lesson-7-start
snapshot 07-tests "Test the café's template with fine-grained assertions and snapshots"
tags lesson-7-done lesson-8-start
# A side branch for Lesson 7: renaming the orders table's construct looks harmless, but replaces the table.
git switch --quiet --create risky-rename
snapshot branch-risky-rename "Rename the orders table's construct to Orders"
tags lesson-7-risky
git switch --quiet main
snapshot 08-construct "Add feedback and specials with our own CafeService construct"
tags lesson-8-done lesson-9-start
snapshot 09-nag "Check every table with an Aspect, and the whole app with cdk-nag"
tags lesson-9-done lesson-10-start
snapshot 10-stages "Make dev and prod Stages from settings in cdk.json"
tags lesson-10-done lesson-11-start
snapshot 11-flat-white "Add a flat white to the menu"
tags lesson-11-done lesson-12-start
# A side branch for Lesson 11: every check passes, but AWS refuses the deploy and rolls it back.
git switch --quiet --create broken-deploy
snapshot branch-broken "Reserve 5,000 copies of the place-order function for the lunchtime rush"
tags lesson-11-broken
git switch --quiet main
snapshot 12-ci "Synthesise and test every pull request with GitHub Actions"
tags lesson-12-done
snapshot 13-before-refactor "Save the deployed template, and add the till's hand-made CloudFormation"
tags lesson-13-start
snapshot 14-refactored "Move orders into a CafeOrders construct, keeping the table's logical ID"
tags lesson-13-done
git branch --quiet --delete --force risky-rename broken-deploy

if [ -n "$LESSON" ]; then
  git switch --quiet --detach "lesson-$LESSON-start"
fi

if [ "$INSTALL" = 1 ]; then
  if command -v npm >/dev/null 2>&1; then
    npm ci --no-audit --no-fund --loglevel=error
  else
    echo "npm isn't installed, so the packages weren't. Install Node.js 24 or newer, then: cd $TARGET && npm ci" >&2
  fi
fi

if [ -z "$LESSON" ]; then
  cat <<EOF
✓ Created the practice repository in $TARGET

  main               the café after every Lesson (the same commit as lesson-13-done)
  lesson-N-start     where Lesson N starts (N = 1 to 13): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends (N = 2 to 13)
  lesson-7-risky     a harmless-looking rename that would replace the orders table
  lesson-11-broken   a change that passes every check, but that AWS refuses to deploy

  Next: cd $TARGET, then npx cdk synth
EOF
  exit 0
fi

cat <<EOF
✓ Created the practice repository in $TARGET at lesson-$LESSON-start

  Next: cd $TARGET, then npx cdk synth
EOF
