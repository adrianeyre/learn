#!/usr/bin/env bash
# Puts your copy of the Learn Café at the start (or, with --done, the end) of a CI/CD with GitHub Actions Lesson.
#
#   ci-cd/start-lesson.sh 1 ~/learn-cafe-ci          a new copy of the Sample App, ready for Lesson 1
#   ci-cd/start-lesson.sh 5 ~/learn-cafe-ci          your copy's workflows as they are at the start of Lesson 5
#   ci-cd/start-lesson.sh --done 5 ~/learn-cafe-ci   ... or at the end of Lesson 5, to compare with yours
#
# LESSON is a number from 1 to 10 or a Lesson's slug, such as matrix-builds-caching. FOLDER defaults to
# ./learn-cafe-ci. A new FOLDER gets the whole Sample App and `git init`. An existing copy only has its .github/
# workflows, actions and dependabot.yml replaced; your code is left alone. Nothing is committed or pushed: you
# review the change with `git status` and `git diff`, then commit and push it yourself.
# Works with bash 3.2 or newer, so on macOS, Linux and Windows (in WSL).
set -euo pipefail

LESSONS=(
  what-is-ci-cd
  workflows-jobs-steps
  triggers-events
  running-tests-on-every-push
  matrix-builds-caching
  secrets-variables
  building-pushing-a-docker-image
  artifacts-reusable-workflows
  environments-approvals-deployments
  securing-your-pipelines
)
TITLES=(
  'What Is CI/CD?'
  'Workflows, Jobs & Steps'
  'Triggers & Events'
  'Running Tests on Every Push'
  'Matrix Builds & Caching'
  'Secrets & Variables'
  'Building & Pushing a Docker Image'
  'Artifacts & Reusable Workflows'
  'Environments, Approvals & Deployments'
  'Securing Your Pipelines'
)

usage() {
  echo "Usage: $0 [--done] LESSON [FOLDER]" >&2
  echo "  LESSON: 1 to 10, or one of: ${LESSONS[*]}" >&2
  exit 2
}

done_state=false
if [ "${1:-}" = --done ]; then
  done_state=true
  shift
fi
[ $# -ge 1 ] && [ $# -le 2 ] || usage

# Find the Lesson's number (1-10) from a number or a slug.
number=""
case "$1" in
  [1-9] | 10) number="$1" ;;
  *)
    for i in "${!LESSONS[@]}"; do
      [ "${LESSONS[$i]}" = "$1" ] && number=$((i + 1))
    done
    ;;
esac
[ -n "$number" ] || usage
dest="${2:-learn-cafe-ci}"

# The workflows at the start of a Lesson are the ones at the end of the Lesson before it.
state=$number
$done_state || state=$((number - 1))

here="$(cd "$(dirname "$0")" && pwd -P)"
app="$(cd "$here/.." && pwd -P)"
reference=""
if [ "$state" -ge 1 ]; then
  reference="$here/lessons/$(printf '%02d' "$state")-${LESSONS[$((state - 1))]}"
  [ -d "$reference/.github" ] || reference="" # Lesson 1 adds no workflows
fi

if [ -e "$dest" ] && [ -n "$(ls -A "$dest")" ]; then
  # An existing copy: it must be a Git repository holding the café.
  dest="$(cd "$dest" && pwd -P)"
  if [ ! -e "$dest/.git" ] || [ ! -f "$dest/app/main.py" ]; then
    echo "✗ $dest isn't empty, and isn't a copy of the Learn Café in Git. Choose a new folder." >&2
    exit 1
  fi
  rm -rf "$dest/.github/workflows" "$dest/.github/actions" "$dest/.github/dependabot.yml"
  echo "Updated your copy of the Learn Café in $dest"
else
  # A new copy: the Sample App without this folder of answers, or anything made by running it.
  mkdir -p "$dest"
  dest="$(cd "$dest" && pwd -P)"
  case "$dest/" in
    "$app"/*)
      echo "✗ Make your copy outside the Sample App, for example in ~/learn-cafe-ci." >&2
      rmdir "$dest" 2>/dev/null || true
      exit 1
      ;;
  esac
  (cd "$app" && tar -cf - --exclude=./ci-cd --exclude=.venv --exclude=__pycache__ --exclude=.pytest_cache \
    --exclude=.ruff_cache --exclude=test-results .) | (cd "$dest" && tar -xf -)
  git -C "$dest" init --quiet --initial-branch=main
  echo "Copied the Learn Café Sample App into $dest, a new Git repository on the branch main"
fi

if [ -n "$reference" ]; then
  mkdir -p "$dest/.github"
  cp -R "$reference/.github/." "$dest/.github/"
fi

if $done_state; then
  where="the end"
else
  where="the start"
fi
echo "Its workflows are as they are at $where of Lesson $number, ${TITLES[$((number - 1))]}:"
if [ -d "$dest/.github" ] && [ -n "$(cd "$dest" && find .github -type f)" ]; then
  (cd "$dest" && find .github -type f | LC_ALL=C sort | sed 's/^/  /')
else
  echo "  (no workflows yet)"
fi
echo "Next: cd $dest, check the change with git status, then commit it."
