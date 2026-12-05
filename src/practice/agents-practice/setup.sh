#!/usr/bin/env bash
# Creates the Practice Repository used by the AI Agents & Tool Use Course (PRD §10.54): the Learn Café's
# "Ask the Café" assistant becoming an agent, in Python 3, with the Practice Model (ADR 0023) and a café MCP server,
# and a tag where every Lesson starts and ends.
#
#   bash src/practice/agents-practice/setup.sh                       creates ./learn-agents-practice
#   bash src/practice/agents-practice/setup.sh ~/somewhere           creates it somewhere else
#   bash src/practice/agents-practice/setup.sh --force DIR           replaces DIR if it already exists
#   bash src/practice/agents-practice/setup.sh --force --lesson 4    a fresh copy at Lesson 4's starting point
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café needs Python 3.12 or newer, the MCP
# Python SDK and pytest (see requirements.txt in the new repository). No account, API key or network is needed to run
# it. It never touches your global Git settings: the name, email and options it needs are set inside the repository.
set -euo pipefail

FORCE=0
LESSON=""
TARGET=""
while [ $# -gt 0 ]; do
  case "$1" in
    -f | --force) FORCE=1 ;;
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
TARGET="${TARGET:-learn-agents-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"

case "$LESSON" in
  "" | [1-9] | 10) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 10 (you gave '$LESSON')." >&2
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
set -- $version
if [ "${1:-0}" -lt 2 ] || { [ "${1:-0}" -eq 2 ] && [ "${2:-0}" -lt 28 ]; }; then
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
  local dir="$SNAPSHOTS/$1" when
  cp -R "$dir/." .
  if [ -f _remove.txt ]; then
    while IFS= read -r path; do
      [ -n "$path" ] && git rm --quiet -- "$path"
    done <_remove.txt
    rm _remove.txt
  fi
  TICK=$((TICK + 1))
  when="2026-12-04T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café's assistant, one Lesson at a time -------------------------------------------------------------
# Lesson 1 explores the assistant as it is, so it ends where it starts, and Lesson 2 starts there too.
snapshot 01-start "Start Ask the Café: one model call, a fixed workflow, and an agent with five quick tools"
tags lesson-1-start lesson-1-done lesson-2-start

snapshot 02-step-limit "Give the agent loop a step limit and clear stop conditions"
tags lesson-2-done lesson-3-start

snapshot 03-better-tools "Redesign the tools: clear names and inputs, errors that help, and orders safe to retry"
tags lesson-3-done lesson-4-start

snapshot 04-mcp "Serve the café's tools, resources and a prompt over MCP"
tags lesson-4-done lesson-5-start

snapshot 05-planning "Plan the whole job first, check each step, and re-plan when one fails"
tags lesson-5-done lesson-6-start

snapshot 06-memory "Summarise long conversations, keep working state, and remember customers (never their cards)"
tags lesson-6-done lesson-7-start

snapshot 07-guardrails "Add input and output checks, approval for refunds, and spend and time limits"
tags lesson-7-done lesson-8-start

snapshot 08-permissions "Give each agent only the tools its job needs, and keep review text apart as untrusted"
tags lesson-8-done

# Lesson 9 starts with a change that saves tokens, and a wrong turn nobody has spotted yet.
snapshot 09-short-descriptions "Shorten tool descriptions to save tokens, and check the agent's answers"
tags lesson-9-start

snapshot 10-tracing "Trace every model and tool call, evaluate whole runs, and describe the table tools clearly"
tags lesson-9-done lesson-10-start

snapshot 11-workflow "Reorder low stock with plain code instead of an agent"
tags lesson-10-done

if [ -z "$LESSON" ]; then
  cat <<MSG
✓ Created the practice repository in $TARGET

  main               the café after every Lesson (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
  exit 0
fi

git switch --quiet --create "lesson-$LESSON" "lesson-$LESSON-start"
cat <<MSG
✓ Created the practice repository in $TARGET, on a new branch lesson-$LESSON at lesson-$LESSON-start

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
