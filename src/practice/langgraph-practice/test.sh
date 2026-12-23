#!/usr/bin/env bash
# Tests src/practice/langgraph-practice/setup.sh: every exercise the LangGraph Lessons rely on must work, and every
# Terminal Lab must show exactly what its commands print.
# Usage: bash src/practice/langgraph-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt; set
# PYTHON to choose the interpreter). Lessons 15 and 16 need the packages in requirements-server.txt: they are installed
# into a temporary virtual environment, unless SERVER_BIN is the bin folder of one that has them already.
# No AI key is used, and nothing but that install may use the network. CI runs it on Linux and macOS.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$HERE/setup.sh"
PYTHON="${PYTHON:-python3}"
PYTHON="$(command -v "$PYTHON")"
WORK="$(mktemp -d)"
replays=()
finish() { # stop replays that are still going, then tidy up
  [ ${#replays[@]} -eq 0 ] || kill "${replays[@]}" 2>/dev/null || true
  rm -rf "$WORK"
}
trap finish EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree (nothing saved in var/).
at() {
  git switch --quiet --discard-changes --detach "$1"
  git clean --quiet -fdx
}
cafe() { "$PYTHON" -m cafe "$@" 2>&1 || true; } # the checks below say what should happen
expect() { # expect TEXT OUTPUT MESSAGE
  case "$2" in *"$1"*) ;; *) fail "$3 (expected: $1; got: $2)" ;; esac
}
same() { [ "$1" = "$2" ] || fail "$3: expected
$1
got
$2"; }

# ---- the repository ----------------------------------------------------------------------------------------------
bash "$SCRIPT" >/dev/null
cd learn-langgraph-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
  git merge-base --is-ancestor "lesson-$n-start" "lesson-$n-done" || fail "lesson-$n-start should come before lesson-$n-done"
  if [ "$n" -gt 1 ]; then
    git merge-base --is-ancestor "lesson-$((n - 1))-done" "lesson-$n-start" || fail "lesson-$n-start should build on lesson-$((n - 1))-done"
  fi
done
for tag in lesson-6-approval lesson-10-reducer lesson-16-renamed; do
  git rev-parse --verify --quiet "$tag" >/dev/null || fail "tag $tag is missing"
done
same "$(git rev-parse lesson-16-done)" "$(git rev-parse main)" "main should be lesson-16-done"
first="$(git rev-list --max-parents=0 main)"
same "Learn Practice <practice@learn.invalid> 2026-12-23T09:01" \
  "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" "first commit's author and date"
bash "$SCRIPT" "$WORK/again" >/dev/null
same "$(git rev-parse main)" "$(git -C "$WORK/again" rev-parse main)" "commit ids should be the same every time"
pass "tags in order, with fixed authors, dates and commit ids"

# ---- the Practice Model hasn't drifted, and every version is pinned -----------------------------------------------
diff -r --exclude=__pycache__ "$HERE/../llm-practice/snapshots/01-start/practice_model" practice_model \
  || fail "practice_model/ has drifted from llm-practice's: fix it there first, then copy it here unchanged"
[ -z "$(git diff --stat lesson-1-start main -- practice_model model)" ] || fail "the Practice Model changes between Lessons"
pass "practice_model/ is the same as llm-practice's, at every tag"
if grep -vE '^(#|-r requirements\.txt$|[A-Za-z0-9_.-]+==[0-9][0-9A-Za-z.]*$)' requirements.txt requirements-server.txt; then
  fail "every requirement should be pinned with =="
fi
missing="$("$PYTHON" -m pip freeze --disable-pip-version-check | sort | comm -23 - <(sort requirements.txt))"
[ -z "$missing" ] || [ -n "${ALLOW_EXTRA_PACKAGES:-}" ] || fail "installed but not pinned in requirements.txt: $missing"
diff README.md "$HERE/README.md" || fail "snapshots/01-start/README.md should be a copy of README.md"
pass "every package is pinned"

# ---- no AI keys, and no network --------------------------------------------------------------------------------
if [ -z "${SERVER_BIN:-}" ]; then
  # grpcio-tools, which the server needs at exactly this version, has no ready-made package for Python 3.15, and
  # building it takes minutes. Use an older Python if there is one.
  server_python="$PYTHON"
  for name in python3.14 python3.13 python3.12; do
    if "$name" -c 'import venv, ensurepip' 2>/dev/null; then
      server_python="$name"
      break
    fi
  done
  "$server_python" -m venv "$WORK/server"
  "$WORK/server/bin/pip" install --quiet --disable-pip-version-check -r requirements-server.txt
  SERVER_BIN="$WORK/server/bin"
fi
export SERVER_BIN
unset LANGSMITH_API_KEY LANGSMITH_TRACING LANGCHAIN_API_KEY LANGCHAIN_TRACING_V2 OPENAI_API_KEY ANTHROPIC_API_KEY
unset PRACTICE_MODEL_URL PRACTICE_MODEL_NAME PRACTICE_MODEL_API_KEY
export LANGGRAPH_CLI_NO_ANALYTICS=1 LANGGRAPH_NO_VERSION_CHECK=true PRACTICE_MODEL_STRICT=1
export PYTHONPATH="$HERE/no_network" LEARN_BLOCKED_LOG="$WORK/blocked.log"
: >"$LEARN_BLOCKED_LOG"
"$PYTHON" -c 'import socket; socket.create_connection(("192.0.2.1", 443), 1)' 2>/dev/null && fail "the network guard isn't on"
[ -s "$LEARN_BLOCKED_LOG" ] || fail "the network guard didn't write down what it blocked"
: >"$LEARN_BLOCKED_LOG"

# Replaying every Terminal Lab takes the longest, so it runs beside the checks below, in repositories of its own. The
# results are read further down.
if [ -f "$HERE/../../content/courses/langgraph.yaml" ]; then
  "$PYTHON" "$HERE/check_labs.py" >"$WORK/labs.log" 2>&1 &
  replays+=($!)
  "$PYTHON" "$HERE/check_labs.py" --in-turn >"$WORK/labs-in-turn.log" 2>&1 &
  replays+=($!)
fi

tested=" "
for ref in $(git tag --list 'lesson-*'); do
  tree="$(git rev-parse "$ref^{tree}")"
  case "$tested" in *" $tree "*) continue ;; esac # the same files as a tag that has passed
  tested="$tested$tree "
  at "$ref"
  out="$("$PYTHON" -m pytest -q -p no:cacheprovider --tb=short 2>&1)" || fail "tests fail at $ref: $out"
done
pass "the tests pass at every tag"

# ---- the same command prints the same thing twice ---------------------------------------------------------------
at main
twice() {
  local first
  first="$(cafe "$@")"
  [ -n "$first" ] || fail "python -m cafe $* printed nothing"
  same "$first" "$(cafe "$@")" "python -m cafe $* should print the same twice"
}
PARTY="Book a table for 4 at 19:00 and order 4 teas for Priya"
COLD="My flat white on order O-1001 was cold. Can I have my money back?"
twice ask "What's in a flat white?"
twice receipt tea
twice order scone tea
twice messages
twice desks "Can I order a scone?"
twice bake 12
twice agent "$PARTY"
twice agent --ready-made "$COLD"
twice stream "Order a cheese toastie for Sam" --mode values --mode updates --mode messages --mode custom
twice party 8 tea "lemon cake" scone
twice desk "Book a table for 4 at 19:00 for Priya"
twice team "$PARTY"
twice draw agent
story() { # commands that carry on from each other, from the start of the day
  cafe reset
  cafe chat sam "$COLD"
  cafe state sam
  cafe waiting sam
  cafe approve sam --amount 160
  cafe takeaway mei "2 teas for table 4"
  cafe fork mei 3 --quantity 1
  cafe replay mei 4
  cafe history mei
  cafe refund Priya O-1042
  cafe refund Priya --no
  cafe chat monday --customer sam "I always have oat milk. Please remember that."
  cafe chat tuesday --customer sam "A flat white, please."
  cafe memories sam
  cafe kitchen lee tea --mood power-cut
  cafe kitchen lee --resume
  cafe till
  cafe threads
}
told="$(story)"
same "$told" "$(story)" "the same day should print the same thing twice"
if grep -E '[0-9a-f]{8}-[0-9a-f]{4}-|[0-9a-f]{16}|call_[0-9]' <<<"$told"; then fail "a command printed a raw id"; fi
pass "every command prints the same thing twice, with no raw ids"

# ---- what the Lessons rely on -----------------------------------------------------------------------------------
at lesson-2-start
expect "final items: ['tea']" "$(cafe order scone tea)" "lesson 2 starts with an order that loses its first item"
at lesson-2-done
expect "final items: ['scone', 'tea']" "$(cafe order scone tea)" "lesson 2 keeps both items"
at lesson-3-start
expect "GraphRecursionError" "$(cafe bake 12)" "lesson 3 starts with a loop that never stops"
at lesson-3-done
expect "Done: wanted 12." "$(cafe bake 12)" "lesson 3's loop stops"
expect "sold_out: Sorry" "$(cafe desks "Can I order a scone?")" "lesson 3 routes with Command"
at lesson-4-start
expect "I can't see the café's stock" "$(cafe agent "Is there any lemon cake left?")" "lesson 4 starts with no tools"
at lesson-4-done
same "$(cafe agent "Is there any lemon cake left?")" "$(cafe agent --ready-made "Is there any lemon cake left?")" \
  "our agent and create_agent should do the same"
at lesson-5-start
cafe chat sam "Hello, I'm Sam. Is there any lemon cake left?" >/dev/null
expect "You haven't told me your name yet." "$(cafe chat sam "What's my name?")" "lesson 5 starts by forgetting"
at lesson-5-done
cafe chat sam "Hello, I'm Sam. Is there any lemon cake left?" >/dev/null
expect "You're Sam." "$(cafe chat sam "What's my name?")" "lesson 5 remembers after a restart"
expect "You haven't told me your name yet." "$(cafe chat priya "What's my name?")" "another thread knows nothing"
at lesson-6-start
cafe chat sam "$COLD" >/dev/null
same "refunded £3.20 on O-1001" "$(cafe till)" "lesson 6 starts with refunds that go straight through"
at lesson-6-approval
cafe chat sam "$COLD" >/dev/null
cafe approve sam >/dev/null
same 2 "$(grep -c slip <<<"$(cafe till)")" "a slip printed before the interrupt is printed twice"
at lesson-6-done
expect "Paused" "$(cafe chat sam "$COLD")" "a refund waits"
same "(nothing yet)" "$(cafe till)" "nothing happens before the approval"
cafe approve sam >/dev/null
same 1 "$(grep -c slip <<<"$(cafe till)")" "the slip is printed once"
at lesson-7-start
expect "4 × tea" "$(cafe takeaway mei "2 teas for table 4")" "lesson 7 starts by reading the wrong number"
at lesson-8-start
cafe chat monday "I always have oat milk. Please remember that." >/dev/null
expect "Which milk" "$(cafe chat tuesday "A flat white, please.")" "lesson 8 starts by forgetting between threads"
at lesson-10-start
expect "InvalidUpdateError" "$(cafe party 8 tea)" "lesson 10 starts with a clash"
at lesson-10-reducer
expect "items: fine" "$(cafe party 8 tea)" "a reducer fixes the clash"
at lesson-12-start
expect "KitchenBusy" "$(cafe kitchen sam tea --mood flaky)" "lesson 12 starts with no retries"
cafe kitchen lee tea --mood power-cut >/dev/null
cafe kitchen lee --resume >/dev/null
same 2 "$(grep -c "1 × tea" <<<"$(cafe till)")" "lesson 12 starts by cooking twice after a power cut"
at lesson-14-start
git checkout --quiet lesson-14-done -- tests/
if "$PYTHON" -m pytest -q -p no:cacheprovider tests/test_paths.py >/dev/null 2>&1; then
  fail "lesson 14's tests should catch the refund that skips approval"
fi
at lesson-16-start
cafe chat sam "$COLD" >/dev/null
git checkout --quiet lesson-16-renamed -- cafe/
expect "Nothing is waiting." "$(cafe approve sam)" "renaming a node should lose the paused refund"
git checkout --quiet lesson-16-done -- cafe/
expect "refunded £3.20" "$(cafe approve sam)" "keeping the old name should bring it back"
pass "every Lesson starts and ends as it says"

# ---- the LangGraph CLI ------------------------------------------------------------------------------------------
at lesson-15-done
out="$(PATH="$SERVER_BIN:$PATH" langgraph validate 2>&1)" || fail "langgraph validate: $out"
expect "is valid" "$out" "langgraph validate"
"$SERVER_BIN/python" -m pytest -q -p no:cacheprovider >/dev/null || fail "tests fail with requirements-server.txt"
pass "langgraph.json is valid, and the tests pass with the server's packages"

# ---- every Terminal Lab ----------------------------------------------------------------------------------------
if [ ${#replays[@]} -gt 0 ]; then
  wait "${replays[0]}" || fail "a Terminal Lab doesn't show what its commands print: $(cat "$WORK/labs.log")"
  wait "${replays[1]}" || fail "a Terminal Lab goes wrong when the Lessons are taken in turn: $(cat "$WORK/labs-in-turn.log")"
  replays=()
  cat "$WORK/labs.log" "$WORK/labs-in-turn.log"
  pass "every Terminal Lab shows exactly what its commands print, and every prompt has an authored answer"
fi
[ ! -s "$LEARN_BLOCKED_LOG" ] || fail "something tried to use the network: $(sort -u "$LEARN_BLOCKED_LOG")"
pass "nothing connected to anywhere but this computer"

# ---- --lesson, re-runs, --force and custom folders -------------------------------------------------------------
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force --lesson 5 >/dev/null || fail "--force --lesson 5 should work"
same lesson-5 "$(git -C learn-langgraph-practice branch --show-current)" "--lesson 5's branch"
same "$(git -C learn-langgraph-practice rev-parse lesson-5-start)" "$(git -C learn-langgraph-practice rev-parse HEAD)" "--lesson 5's start"
if bash "$SCRIPT" --force --lesson 17 >/dev/null 2>&1; then fail "--lesson 17 should be refused"; fi
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
pass "--lesson, re-runs, --force and custom folders work"

echo "✓ all LangGraph practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
