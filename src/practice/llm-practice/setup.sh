#!/usr/bin/env bash
# Creates the Practice Repository used by the How LLMs Work Course (PRD §10.51): the Practice Model (a small,
# scripted stand-in for an LLM, ADR 0023) and the Learn Café's "Ask the Café" experiments, in plain Python.
#
#   bash src/practice/llm-practice/setup.sh                    creates ./learn-llm-practice
#   bash src/practice/llm-practice/setup.sh ~/somewhere        creates it somewhere else
#   bash src/practice/llm-practice/setup.sh --force DIR        replaces DIR if it already exists
#   bash src/practice/llm-practice/setup.sh --force --lesson 5 a fresh copy at Lesson 5's starting point
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the code needs Python 3.12 or newer, and
# pytest to run its tests (see requirements.txt in the new repository). Free and offline: no account, API key or
# network is needed. It never touches your global Git settings: they are set inside the practice repository only.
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
      sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'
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
TARGET="${TARGET:-learn-llm-practice}"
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
# snapshot DIR MESSAGE — lays the files in snapshots/DIR over the working tree and commits the result.
snapshot() {
  TICK=$((TICK + 1))
  local when="2026-12-01T09:$(printf '%02d' "$TICK"):00+00:00"
  cp -R "$SNAPSHOTS/$1/." .
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# Each lesson-N-start is lesson-(N-1)-done, or the one commit after it that adds what Lesson N looks at.
snapshot 01-start "Start Ask the Café's experiments: the Practice Model, the menu and python -m cafe ask"
tags lesson-1-start
snapshot 02-ideas "Sort the café's ideas: what an LLM should do, what needs checks, and what it shouldn't"
tags lesson-1-done

snapshot 03-tokens "Add python -m cafe tokens: split text into tokens and count them"
tags lesson-2-start
snapshot 04-budget "Check every menu description fits in a token budget"
tags lesson-2-done

snapshot 05-next "Add python -m cafe next and generate: next-token probabilities, one token at a time"
tags lesson-3-start
snapshot 06-suggest "Suggest the next words as a customer types, from next-token probabilities"
tags lesson-3-done lesson-4-start
snapshot 07-settings "Choose sampling settings for each task: lively descriptions, steady orders"
tags lesson-4-done

snapshot 08-context "Add python -m cafe context: a long conversation meets the context window"
tags lesson-5-start
snapshot 09-strategies "Keep the conversation in the window by summarising, or by retrieving what matters"
tags lesson-5-done

snapshot 10-embed "Add python -m cafe embed and nearest: embeddings and cosine similarity"
tags lesson-6-start
snapshot 11-recommend "Recommend menu items that are nearest in meaning"
tags lesson-6-done

snapshot 12-train "Add python -m cafe train: pre-train a tiny base model by counting"
tags lesson-7-start
snapshot 13-winter-menu "Add the winter menu, written after the training cutoff"
tags lesson-7-done

snapshot 14-grounding "Let the assistant answer from the menu's facts, and say when it doesn't know"
tags lesson-8-start
snapshot 15-checks "Check allergen claims in code before a customer sees them"
tags lesson-8-done

snapshot 16-models "Add python -m cafe models and cost: compare models and estimate a day's cost"
tags lesson-9-start
snapshot 17-model-choice "Write down which model does which job, and why"
tags lesson-9-done

snapshot 18-docs "Let python -m cafe ask put a document in the prompt (retrieval)"
tags lesson-10-start
snapshot 19-approach "Choose prompting, retrieval or fine-tuning for each need"
tags lesson-10-done

if [ -n "$LESSON" ]; then
  git switch --quiet --detach "lesson-$LESSON-start"
  echo "✓ Created the practice repository in $TARGET, at lesson-$LESSON-start"
  echo "  Next: cd $TARGET, then git switch --create lesson-$LESSON (see README.md to set up Python)"
  exit 0
fi

cat <<MSG
✓ Created the practice repository in $TARGET

  main              everything, after every Lesson (the same commit as lesson-10-done)
  lesson-N-start    where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done     how Lesson N ends (N = 1 to 10)

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
