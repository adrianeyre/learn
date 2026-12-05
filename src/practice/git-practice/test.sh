#!/usr/bin/env bash
# Tests src/practice/git-practice/setup.sh: every exercise the Git Lessons rely on must work.
# Usage: bash src/practice/git-practice/test.sh   (CI runs it on Linux, macOS and Windows Git Bash)
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}

bash "$SCRIPT" >/dev/null
cd learn-git-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for b in feature/cakes feature/specials feature/loyalty-card price-rise summer-offer; do
  git rev-parse --verify --quiet "$b" >/dev/null || fail "branch $b is missing"
done
[ "$(git rev-list --count main)" -ge 10 ] || fail "main needs a long history for bisect"
pass "branches, tag and history created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-01-05T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Remotes: origin is a local bare repo, and pushing works.
[ "$(git rev-parse origin/main)" = "$(git rev-parse main)" ] || fail "origin/main does not match main"
git switch --quiet --create try-push
echo "Oat milk: 0.30" >extras.txt
git add extras.txt && git commit --quiet -m "Add extras"
git push --quiet origin try-push 2>/dev/null || fail "push to origin failed"
git switch --quiet main
pass "origin works for push and fetch"

# Merging: a fast-forward and a three-way merge, both without conflicts.
git switch --quiet --create ff-test main
git merge --quiet --ff-only feature/cakes 2>/dev/null && fail "feature/cakes should not fast-forward onto the latest main"
git switch --quiet --detach "$(git merge-base main feature/cakes)"
git merge --quiet --ff-only feature/cakes || fail "feature/cakes does not fast-forward from where it branched"
git switch --quiet main
git branch --quiet -D ff-test
git switch --quiet --create merge-test main
git merge --quiet --no-edit feature/specials || fail "feature/specials does not merge cleanly"
[ "$(git rev-list --count --merges HEAD)" = 1 ] || fail "merging feature/specials did not make a merge commit"
git merge --quiet --no-edit feature/cakes || fail "feature/cakes does not merge cleanly"
git switch --quiet main
pass "merges work (fast-forward and three-way)"

# Rebasing: feature/loyalty-card replays onto main with no conflicts.
git switch --quiet --create rebase-test feature/loyalty-card
git rebase --quiet main || fail "feature/loyalty-card does not rebase onto main"
[ "$(git merge-base HEAD main)" = "$(git rev-parse main)" ] || fail "rebase did not move the branch onto main"
[ "$(git rev-list --count main..HEAD)" = 2 ] || fail "rebase should replay 2 commits"
git switch --quiet main
pass "rebase works"

# Conflicts: merging price-rise then summer-offer conflicts on the coffee price.
git switch --quiet --create conflict-test main
git merge --quiet --no-edit price-rise || fail "price-rise should merge cleanly first"
if git merge --no-edit summer-offer >/dev/null 2>&1; then fail "summer-offer should conflict"; fi
[ "$(git diff --name-only --diff-filter=U)" = menu.txt ] || fail "the conflict should be in menu.txt"
grep -q '^<<<<<<<' menu.txt || fail "menu.txt has no conflict markers"
git merge --abort
pass "price-rise and summer-offer conflict in menu.txt"
git switch --quiet main

# Bisect: from v1.0 (good) to main (bad), `git bisect run` finds the bad commit.
./check-menu.sh >/dev/null && fail "check-menu.sh should fail on main"
git switch --quiet --detach v1.0
./check-menu.sh >/dev/null || fail "check-menu.sh should pass at v1.0"
git switch --quiet main
git bisect start --quiet main v1.0 2>/dev/null || git bisect start main v1.0 >/dev/null
found="$(git bisect run ./check-menu.sh 2>&1 | grep -E "is the first '?bad'? commit" | cut -d' ' -f1)"
git bisect reset --quiet 2>/dev/null || git bisect reset >/dev/null
[ "$(git log -1 --format=%s "$found")" = "Tidy the menu layout" ] || fail "bisect found the wrong commit ($found)"
pass "git bisect run finds the bad commit"

# Running again refuses to overwrite, unless --force.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all Git practice repo checks passed on $(uname -s) with $(git --version)"
