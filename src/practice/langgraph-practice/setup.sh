#!/usr/bin/env bash
# Creates the Practice Repository used by the LangGraph Course (PRD §10.55): the Learn Café's "Ask the Café" agent,
# rebuilt in LangGraph with the Practice Model (ADR 0023, ADR 0024), and a tag where every Lesson starts and ends.
#
#   bash src/practice/langgraph-practice/setup.sh                       creates ./learn-langgraph-practice
#   bash src/practice/langgraph-practice/setup.sh ~/somewhere           creates it somewhere else
#   bash src/practice/langgraph-practice/setup.sh --force DIR           replaces DIR if it already exists
#   bash src/practice/langgraph-practice/setup.sh --force --lesson 4    a fresh copy at Lesson 4's starting point
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café needs Python 3.12 or newer and the
# packages in requirements.txt in the new repository. No AI provider, account or API key is needed. It never touches
# your global Git settings: the name, email and options it needs are set inside the repository.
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
      sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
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
TARGET="${TARGET:-learn-langgraph-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"

case "$LESSON" in
  "" | [1-9] | 1[0-6]) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 16 (you gave '$LESSON')." >&2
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
  when="2026-12-23T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café's agent, one Lesson at a time ---------------------------------------------------------------------
# A Lesson that starts with a new piece of work (often with something wrong in it) has a commit of its own for that;
# the others start where the one before ended.
snapshot 01-start "Start Ask the Café: the shop, the Practice Model, and an adapter that makes it a chat model"
tags lesson-1-start

snapshot 02-first-graph "Write a receipt with a two-node graph"
tags lesson-1-done

snapshot 03-order-overwrites "Take an order in two steps"
tags lesson-2-start

snapshot 04-order-reducer "Keep every item with a reducer, and give the order an input and an output"
tags lesson-2-done

snapshot 05-endless-baking "Send requests to the right desk, and bake scones in a loop"
tags lesson-3-start

snapshot 06-loops-that-stop "Stop baking when there are enough, and check the stock with Command"
tags lesson-3-done

snapshot 07-model-only "Start the agent: one model call"
tags lesson-4-start

snapshot 08-tools "Give the agent tools, and build it a second way with create_agent"
tags lesson-4-done

snapshot 09-chat-in-memory "Chat in named conversations, kept in memory"
tags lesson-5-start

snapshot 10-chat-in-sqlite "Keep conversations in a SQLite file"
tags lesson-5-done

snapshot 11-refunds "Let the agent give refunds"
tags lesson-6-start

snapshot 12-approval "Make refunds wait for a person"
tags lesson-6-approval

snapshot 13-slip-after-approval "Print the refund slip after the approval, not before"
tags lesson-6-done

snapshot 14-takeaway "Take takeaway orders by text message"
tags lesson-7-start

snapshot 15-time-travel "List, replay and fork checkpoints, and read the right number"
tags lesson-7-done lesson-8-start

snapshot 16-memories "Remember what customers ask us to, in a store"
tags lesson-8-done lesson-9-start

snapshot 17-streaming "Stream the agent in four modes, with progress from the kitchen"
tags lesson-9-done

snapshot 18-party-clash "Check a party order in parallel"
tags lesson-10-start

snapshot 19-party-reducer "Let both checks write their results, with a reducer"
tags lesson-10-reducer

snapshot 20-party-send "Check every item of a party at once with Send"
tags lesson-10-done lesson-11-start

snapshot 21-teams "Split the agent into a supervisor and two desks"
tags lesson-11-done

snapshot 22-kitchen "Send orders to a kitchen that can go wrong"
tags lesson-12-start

snapshot 23-recovery "Retry, time out, apologise, and never cook an order twice"
tags lesson-12-done lesson-13-start

snapshot 24-functional "Write the refund flow as functions with the Functional API"
tags lesson-13-done

snapshot 25-small-refunds "Let small refunds straight through to save staff time"
tags lesson-14-start

snapshot 26-tested-paths "Send every refund to a person, and test the path the agent takes"
tags lesson-14-done lesson-15-start

snapshot 27-server "Serve the agent with the LangGraph CLI"
tags lesson-15-done lesson-16-start

snapshot 28-renamed "Rename ask_person to manager_decides"
tags lesson-16-renamed

snapshot 29-old-name-kept "Keep the old node name for paused conversations, and tidy up old ones"
tags lesson-16-done

if [ -z "$LESSON" ]; then
  cat <<MSG
✓ Created the practice repository in $TARGET

  main               the café after every Lesson (the same commit as lesson-16-done)
  lesson-N-start     where Lesson N starts (N = 1 to 16): git switch --create lesson-N lesson-N-start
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
