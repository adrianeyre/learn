#!/usr/bin/env bash
# Creates the Practice Repository used by the Building with LLMs Course (PRD §10.52): "Ask the Café", the Learn
# Café's assistant in Python, which calls the Practice Model (ADR 0023), a scripted stand-in for a Large Language
# Model that is free, offline and gives the same answer every run.
#
#   bash src/practice/llmapp-practice/setup.sh                      creates ./learn-llmapp-practice
#   bash src/practice/llmapp-practice/setup.sh ~/somewhere          creates it somewhere else
#   bash src/practice/llmapp-practice/setup.sh --force DIR          replaces DIR if it already exists
#   bash src/practice/llmapp-practice/setup.sh --force --lesson 7   a fresh copy at Lesson 7's starting point
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the assistant needs Python 3.12 or newer,
# and pytest (see requirements.txt in the new repository). No account, API key or network is needed for any Lesson.
# It never touches your global Git settings: the name, email and options it needs are set inside the repository.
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
      sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'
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
TARGET="${TARGET:-learn-llmapp-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"

case "$LESSON" in
  "" | [1-9] | 10) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 10 (you gave '$LESSON')." >&2
    exit 2
    ;;
esac

# Git 2.28+ is needed for `git init --initial-branch`.
version="$(git --version | sed 's/[^0-9.]*\([0-9][0-9]*\)\.\([0-9][0-9]*\).*/\1 \2/')"
read -r major minor <<<"$version"
if [ "${major:-0}" -lt 2 ] || { [ "${major:-0}" -eq 2 ] && [ "${minor:-0}" -lt 28 ]; }; then
  echo "Git 2.28 or newer is needed (you have $(git --version))." >&2
  exit 1
fi

if [ -e "$TARGET" ]; then
  if [ "$FORCE" = 1 ]; then
    rm -rf "$TARGET"
  else
    echo "$TARGET already exists. Use --force to replace it, or choose another folder." >&2
    exit 1
  fi
fi

umask 022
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
  when="2026-12-01T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: Ask the Café, a little more dependable after every Lesson --------------------------------------------
snapshot 01-start "Start Ask the Café: the menu and the Practice Model, but no model calls yet"
tags lesson-1-start

snapshot 02-first-call "Call the model: python -m cafe ask sends the question and prints the reply"
tags lesson-1-done lesson-2-start

snapshot 03-clear-prompt "Give the model a clear prompt: an instruction, the café's menu, the question between tags and a format"
tags lesson-2-done

# Lesson 3 starts after a teammate added a classify command with a one-line prompt.
snapshot 04-classify "Add python -m cafe classify to sort customers' messages"
tags lesson-3-start

snapshot 05-system-prompt "Move the rules into a system prompt, and show classify the labels with few-shot examples"
tags lesson-3-done

# Lesson 4 starts after a teammate added an order command that asks for JSON in the prompt.
snapshot 06-order-command "Add python -m cafe order: ask the model for the order as JSON"
tags lesson-4-start

snapshot 07-structured-output "Ask for the order with a JSON Schema, and price it in the till"
tags lesson-4-done lesson-5-start

snapshot 08-validation "Validate every order, show the model its mistakes once, then fall back to the counter"
tags lesson-5-done lesson-6-start

snapshot 09-tool-calling "Give the assistant a menu_price tool, so it stops guessing prices"
tags lesson-6-done lesson-7-start

snapshot 10-streaming "Stream answers as they arrive, and handle a stream that stops part-way"
tags lesson-7-done lesson-8-start

snapshot 11-retries "Retry with backoff and jitter, time out, and fall back when the model can't answer"
tags lesson-8-done

# Lesson 9 starts after a teammate added a chat command that sends the whole conversation every turn.
snapshot 12-chat "Add python -m cafe chat, and --usage to show the tokens used"
tags lesson-9-start

snapshot 13-caching "Keep the system prompt first so it can be cached, trim the history, and cache common answers"
tags lesson-9-done

# Lesson 10 starts after a teammate trimmed the order prompt to save tokens.
snapshot 14-trimmed-order-prompt "Trim the order prompt to save tokens"
tags lesson-10-start

snapshot 15-evals "Add order evals, and go back to the v1 order prompt, which scores 10 out of 10

The trimmed v2 prompt saves 138 tokens an order, but gets the milk wrong in
3 of the 10 eval cases. The unit tests pass with either prompt."
tags lesson-10-done

if [ -z "$LESSON" ]; then
  cat <<EOF
✓ Created the practice repository in $TARGET

  main              Ask the Café after every Lesson (the same commit as lesson-10-done)
  lesson-N-start    where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done     how Lesson N ends (N = 1 to 10)

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
  exit 0
fi

git switch --quiet --create "lesson-$LESSON" "lesson-$LESSON-start"
cat <<EOF
✓ Created the practice repository in $TARGET, on branch lesson-$LESSON at lesson-$LESSON-start

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
