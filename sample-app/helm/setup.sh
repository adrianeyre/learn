#!/usr/bin/env bash
# Creates cafe-gitops: the Git repository you build in the Helm & GitOps Course (PRD §10.39), with a tag
# wherever a Lesson starts and ends. Lessons 4 to 6 write the café's Helm chart in it; Lessons 7 to 10 push it to
# a Git host and let Argo CD deploy from it.
#
#   bash sample-app/helm/setup.sh                       creates ./cafe-gitops
#   bash sample-app/helm/setup.sh ~/somewhere           creates it somewhere else
#   bash sample-app/helm/setup.sh --force DIR           replaces DIR if it already exists
#   bash sample-app/helm/setup.sh --repo-url URL DIR    points the Argo CD Applications (apps/) at URL, such as
#                                                       https://github.com/<your-user>/cafe-gitops.git
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer. It never touches your global Git settings.
# Most people don't run it directly: start.sh runs it for each Lesson's starting point.
set -euo pipefail

FORCE=0
TARGET=""
REPO_URL="https://github.com/your-user/cafe-gitops.git"
while [ $# -gt 0 ]; do
  case "$1" in
    -f | --force) FORCE=1 ;;
    --repo-url)
      REPO_URL="${2:?--repo-url needs a URL}"
      shift
      ;;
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
TARGET="${TARGET:-cafe-gitops}"
HERE="$(cd "$(dirname "$0")" && pwd)"
SNAPSHOTS="$HERE/snapshots"
REFERENCE="$HERE/reference"

if [ -e "$TARGET" ]; then
  if [ "$FORCE" = 1 ]; then
    rm -rf "$TARGET"
  else
    echo "$TARGET already exists. Use --force to replace it, or choose another folder." >&2
    exit 1
  fi
fi

git init --quiet --initial-branch=main "$TARGET"
cd "$TARGET"

# Settings for this repository only, so the history is the same on every computer.
git config user.name "Learn Practice"
git config user.email "practice@learn.invalid"
git config commit.gpgsign false
git config tag.gpgsign false
git config core.autocrlf false
git config core.hooksPath .git/no-hooks
git config advice.detachedHead false

# Every commit gets a fixed date, a minute apart, so commit ids are identical everywhere.
TICK=0
# next_date — sets WHEN to the next fixed date, for commands that make a commit themselves.
next_date() {
  TICK=$((TICK + 1))
  WHEN="2026-12-01T09:$(printf '%02d' "$TICK"):00+00:00"
}
commit() {
  next_date
  git add --all
  GIT_AUTHOR_DATE="$WHEN" GIT_COMMITTER_DATE="$WHEN" git commit --quiet "$@"
}
# overlay DIR — lays the files in DIR over the working tree.
overlay() { cp -R "$1/." .; }
# merge_pr NUMBER BRANCH TITLE — merges BRANCH into main the way a Git host merges a pull request.
merge_pr() {
  next_date
  git switch --quiet main
  GIT_AUTHOR_DATE="$WHEN" GIT_COMMITTER_DATE="$WHEN" git merge --quiet --no-ff "$2" \
    --message "Merge pull request #$1 from $2" --message "$3"
  git branch --quiet --delete "$2"
}
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- Lesson 4: an empty repository, then the café's manifests as a first chart ----------------------------------
overlay "$SNAPSHOTS/01-empty"
commit --message "Start the Learn Café's deployment repository"
tags lesson-4-start

overlay "$SNAPSHOTS/02-first-chart"
commit --message "Turn the café's Kubernetes manifests into a Helm chart"
tags lesson-4-done lesson-5-start

# ---- Lesson 5: templates, values and helpers; dev and prod values files -----------------------------------------
overlay "$SNAPSHOTS/03-templates-values"
commit --message "Template the chart, and add dev and prod values"
tags lesson-5-done lesson-6-start

# ---- Lesson 6: the Redis dependency and the smoke-test hook: the finished chart ---------------------------------
rm -rf charts/learn-cafe
cp -R "$REFERENCE/charts/learn-cafe" charts/
rm -rf charts/learn-cafe/charts
overlay "$SNAPSHOTS/04-dependencies-hooks"
commit --message "Add a Redis dependency for prod, a smoke-test hook and a helm test"
tags lesson-6-done lesson-7-start lesson-7-done lesson-8-start

# ---- Lesson 8: the Argo CD Applications ---------------------------------------------------------------------------
mkdir -p apps
for app in "$REFERENCE"/apps/*.yaml; do
  sed "s|https://github.com/your-user/cafe-gitops.git|$REPO_URL|" "$app" >"apps/$(basename "$app")"
done
commit --message "Deploy dev and prod with Argo CD"
tags lesson-8-done lesson-9-start

# ---- Lesson 9: promote café image 1.1 from dev to prod, each with a pull request ----------------------------------
git switch --quiet --create dev-cafe-1.1
cp "$REFERENCE/charts/learn-cafe/values-dev.yaml" charts/learn-cafe/values-dev.yaml
commit --message "dev: learn-cafe 1.1"
merge_pr 1 dev-cafe-1.1 "dev: learn-cafe 1.1"
git switch --quiet --create promote-1.1-prod
cp "$REFERENCE/charts/learn-cafe/values-prod.yaml" charts/learn-cafe/values-prod.yaml
commit --message "prod: learn-cafe 1.1"
merge_pr 2 promote-1.1-prod "prod: learn-cafe 1.1"
tags lesson-9-done lesson-10-start

# ---- Lesson 10: a bad release (an image that was never built), rolled back with git revert ----------------------
tmp="$(mktemp)"
sed "s/tag: '1.1'/tag: '1.2'/" charts/learn-cafe/values-dev.yaml >"$tmp" && mv "$tmp" charts/learn-cafe/values-dev.yaml
commit --message "dev: learn-cafe 1.2"
tags lesson-10-bad-release
next_date
GIT_AUTHOR_DATE="$WHEN" GIT_COMMITTER_DATE="$WHEN" git revert --no-edit HEAD >/dev/null
tags lesson-10-done

cat <<EOF
✓ Created the cafe-gitops repository in $TARGET

  main                    the repository after every Lesson (the same commit as lesson-10-done)
  lesson-N-start          where Lesson N starts (N = 4 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done           how Lesson N ends (N = 4 to 10)
  lesson-10-bad-release   Lesson 10's bad release, before it's reverted
EOF
