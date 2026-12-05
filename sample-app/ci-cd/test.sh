#!/usr/bin/env bash
# Checks the CI/CD with GitHub Actions reference workflows and start-lesson.sh (run from anywhere; needs Docker
# for actionlint, or set ACTIONLINT to an actionlint 1.7.12 command, such as ACTIONLINT=actionlint).
#  - every Lesson's starting point can be made with one command, in a new folder and in an existing copy;
#  - the start of each Lesson is the end of the one before;
#  - every Lesson's workflows pass actionlint (with shellcheck), in a copy laid out like a Learner's repository.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd -P)"
start="$here/start-lesson.sh"
ACTIONLINT_IMAGE=rhysd/actionlint:1.7.12
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

fail() { echo "✗ $1"; exit 1; }
files() { (cd "$1" && find .github -type f 2>/dev/null | LC_ALL=C sort); }
actionlint() {
  if [ -n "${ACTIONLINT:-}" ]; then
    (cd "$1" && $ACTIONLINT -no-color)
  else
    docker run --rm --volume "$1:/repo" --workdir /repo "$ACTIONLINT_IMAGE" -no-color
  fi
}

# A new copy has the whole Sample App, in a new Git repository on main, without the answers in ci-cd/.
"$start" 1 "$tmp/new" >/dev/null
[ -f "$tmp/new/app/main.py" ] && [ -f "$tmp/new/Dockerfile" ] && [ -f "$tmp/new/ruff.toml" ] \
  && [ -f "$tmp/new/.python-version" ] || fail "a new copy is missing Sample App files"
[ ! -e "$tmp/new/ci-cd" ] || fail "a new copy includes ci-cd/"
[ ! -e "$tmp/new/.github" ] || fail "Lesson 1 starts with workflows"
[ "$(git -C "$tmp/new" symbolic-ref --short HEAD)" = main ] || fail "a new copy isn't on main"
echo "✓ start-lesson.sh 1 makes a new copy of the Sample App in Git, with no workflows"

# Each Lesson's start is the previous Lesson's end, made by one command, in a new folder or an existing copy.
for n in 2 3 4 5 6 7 8 9 10; do
  "$start" "$n" "$tmp/start-$n" >/dev/null
  "$start" --done "$((n - 1))" "$tmp/done-$((n - 1))" >/dev/null
  [ "$(files "$tmp/start-$n")" = "$(files "$tmp/done-$((n - 1))")" ] || fail "Lesson $n doesn't start where $((n - 1)) ends"
  "$start" "$n" "$tmp/new" >/dev/null # the same existing copy, moved from Lesson to Lesson
  diff -r "$tmp/new/.github" "$tmp/start-$n/.github" >/dev/null 2>&1 || { [ "$n" = 2 ] && [ ! -e "$tmp/start-2/.github" ]; } \
    || fail "an existing copy at Lesson $n differs from a new one"
done
"$start" --done 10 "$tmp/new" >/dev/null
diff -r "$tmp/new/.github" "$here/lessons/10-securing-your-pipelines/.github" >/dev/null || fail "--done 10 differs from Lesson 10"
"$start" 2 "$tmp/new" >/dev/null
[ -z "$(files "$tmp/new")" ] || fail "going back to Lesson 2 left later workflows behind"
"$start" matrix-builds-caching "$tmp/slug" >/dev/null
[ "$(files "$tmp/slug")" = "$(files "$tmp/start-5")" ] || fail "a Lesson's slug doesn't work like its number"
if "$start" 11 "$tmp/bad" >/dev/null 2>&1; then fail "Lesson 11 was accepted"; fi
mkdir "$tmp/not-a-copy" && touch "$tmp/not-a-copy/notes.txt"
if "$start" 3 "$tmp/not-a-copy" >/dev/null 2>&1; then fail "a folder that isn't a copy of the café was changed"; fi
echo "✓ every Lesson's starting point is one command away, and starts where the last Lesson ended"

# Every Lesson's workflows pass actionlint, laid out as in a Learner's repository.
for n in 2 3 4 5 6 7 8 9 10; do
  "$start" --done "$n" "$tmp/new" >/dev/null
  actionlint "$tmp/new" || fail "Lesson $n's workflows fail actionlint"
done
echo "✓ every Lesson's workflows pass actionlint ${ACTIONLINT_IMAGE#*:}"

# Lesson 10 pins every action to a full commit SHA, with the version in a comment.
if grep -rhE '^\s*-?\s*uses: [^.][^@]*@' "$here/lessons/10-securing-your-pipelines/.github" | grep -vE '@[0-9a-f]{40} # v[0-9]+\.[0-9]+\.[0-9]+$'; then
  fail "Lesson 10 has an action that isn't pinned to a commit SHA"
fi
echo "✓ Lesson 10 pins every action to a commit SHA"
