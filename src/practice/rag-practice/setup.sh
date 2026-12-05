#!/usr/bin/env bash
# Creates the Practice Repository used by the Retrieval-Augmented Generation (RAG) Course (PRD §10.53): Ask the
# Café, the Learn Café's assistant, answering menu and allergen questions from the café's own documents, in plain
# Python 3 with the Practice Model (ADR 0023). The assistant starts naive and gets one fix a Lesson: retrieval,
# chunking, a vector index, metadata, a grounded prompt, citations, hybrid search, retrieval evals, answer evals and
# a fresh index. There's a tag for each Lesson's start and end.
#
#   bash src/practice/rag-practice/setup.sh                     creates ./learn-rag-practice
#   bash src/practice/rag-practice/setup.sh ~/somewhere         creates it somewhere else
#   bash src/practice/rag-practice/setup.sh --force DIR         replaces DIR if it already exists
#   bash src/practice/rag-practice/setup.sh --force --lesson 7  a fresh copy at Lesson 7's starting point
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café needs Python 3.12 or newer and only
# the standard library (pytest runs the tests: see requirements.txt in the new repository). It needs no account, API
# key or network. It never touches your global Git settings.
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
TARGET="${TARGET:-learn-rag-practice}"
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
git config core.fileMode true
git config core.hooksPath .git/no-hooks
git config advice.detachedHead false

# Every commit gets a fixed date, a minute apart, so commit ids are identical everywhere.
TICK=0
# snapshot DIR MESSAGE — lays the files in snapshots/DIR over the working tree, deletes the paths listed in
# DIR/_remove.txt, and commits the result.
snapshot() {
  local when path
  cp -R "$SNAPSHOTS/$1/." .
  if [ -f _remove.txt ]; then
    while IFS= read -r path; do
      [ -n "$path" ] && git rm --quiet -- "$path"
    done <_remove.txt
    rm _remove.txt
  fi
  find . -path ./.git -prune -o -type f -exec chmod 644 {} +
  TICK=$((TICK + 1))
  when="2026-12-07T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: Ask the Café, one commit for each change the Lessons make ---------------------------------------
snapshot 01-lesson-1-start "Ask the Café: send customers' questions straight to the model"
tags lesson-1-start
snapshot 02-retrieve-documents "Retrieve first: send the best-matching document with the question"
tags lesson-1-done
snapshot 03-fixed-chunks "Split documents into 40-token chunks, so prompts stay small"
tags lesson-2-start
snapshot 04-heading-chunks "Chunk by headings, up to 80 tokens with 15 tokens of overlap"
tags lesson-2-done
snapshot 05-embed-command "Add python -m cafe embed, to see an embedding"
tags lesson-3-start
snapshot 06-vector-index "Embed every chunk into a vector index, and search by cosine similarity"
tags lesson-3-done lesson-4-start
snapshot 07-metadata "Keep each chunk's source, heading, date and audience, and show the pipeline's steps"
tags lesson-4-done
snapshot 08-prompt-command "Add python -m cafe prompt, to see what the model is sent"
tags lesson-5-start
snapshot 09-grounded-prompt "Answer only from delimited context, within a token budget"
tags lesson-5-done lesson-6-start
snapshot 10-citations "Cite chunk ids, check the citations in code, and show the sources"
tags lesson-6-done
snapshot 11-keyword-search "Add BM25 keyword search, to compare with vector search"
tags lesson-7-start
snapshot 12-hybrid-search "Search both ways, fuse the rankings and re-rank the top ten"
tags lesson-7-done
snapshot 13-retrieval-evals "Measure retrieval: recall@k, precision@k and MRR over eight labelled questions"
tags lesson-8-start
snapshot 14-more-labels "Label four real questions from customers, and fail the tests if retrieval gets worse"
tags lesson-8-done
snapshot 15-judge "Add an LLM-as-judge for faithfulness and relevance"
tags lesson-9-start
snapshot 16-regression-set "Keep a regression set of answers, checked by pytest on every change"
tags lesson-9-done
snapshot 17-next-week "Add next week's menu and allergen sheet in updates/"
tags lesson-10-start
snapshot 18-fresh-index "Re-index only changed documents, remove stale chunks, check the embedding model and keep audiences"
tags lesson-10-done

if [ -z "$LESSON" ]; then
  cat <<MSG
✓ Created the practice repository in $TARGET

  main               Ask the Café after every Lesson (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
  exit 0
fi

git switch --quiet --create "lesson-$LESSON" "lesson-$LESSON-start"
cat <<MSG
✓ Created the practice repository in $TARGET, on a branch lesson-$LESSON at lesson-$LESSON-start

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
