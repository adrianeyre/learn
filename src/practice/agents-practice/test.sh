#!/usr/bin/env bash
# Tests src/practice/agents-practice/setup.sh: every exercise the AI Agents & Tool Use Lessons rely on must work.
# Usage: bash src/practice/agents-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt; set
# PYTHON to choose the interpreter). Runs offline: the Practice Model and the MCP server never use the network.
# CI runs it on Linux and macOS.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
unset PRACTICE_MODEL_URL
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree (no approvals, memory or traces left over).
at() {
  git switch --quiet --discard-changes --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
cafe() { "$PYTHON" -m cafe "$@" 2>&1 || true; } # the checks below say what should happen
expect() { # expect TEXT OUTPUT MESSAGE
  case "$2" in *"$1"*) ;; *) fail "$3 (expected: $1; got: $2)" ;; esac
}

BIG_GROUP="Book a table for 12 people tonight"
PARTY="Organise a party for 8 today at 13:00: 8 cheese toasties, 8 hot chocolates, 8 slices of lemon cake and a table"
WAIT="Wait until there are 8 slices of lemon cake, then order them for Sam"
REVIEWS="What do people say about the scones?"
TABLE="Is there a table for 4 at 19:00 tonight?"
REORDER="Reorder anything we have fewer than 5 of, up to 20 each"

bash "$SCRIPT" >/dev/null
cd learn-agents-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
for n in 1 2 3 4 5 6 7 8 9; do
  next=$((n + 1))
  [ "$n" = 8 ] && continue # Lesson 9 starts with a change of its own
  [ "$(git rev-parse "lesson-$n-done")" = "$(git rev-parse "lesson-$next-start")" ] \
    || fail "Lesson $next should start where Lesson $n ends"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags created"

first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-04T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Only the standard library and the MCP Python SDK, every version pinned (ADR 0020).
for ref in lesson-1-start main; do
  at "$ref"
  if git grep -hE '^[[:space:]]*(import|from) ' -- 'cafe/*.py' 'practice_model/*.py' \
    | grep -vE '^[[:space:]]*(from \.|(import|from) (cafe|practice_model|mcp|argparse|asyncio|collections|dataclasses|hashlib|json|math|os|pathlib|random|re|sys|time|urllib)([ .]|$))'; then
    fail "the café should only import the standard library and the MCP SDK at $ref"
  fi
done
git grep -lE '^[[:space:]]*(import|from) mcp' -- practice_model/ && fail "the Practice Model should use the standard library only"
grep -qxF 'mcp==2.3.0' requirements.txt || fail "requirements.txt should pin the MCP Python SDK"
grep -qxF 'pytest==9.2.0' requirements.txt || fail "requirements.txt should pin pytest"
if grep -vE '^(#|$)' requirements.txt | grep -vE '^[A-Za-z0-9_.-]+==[0-9][0-9A-Za-z.]*$'; then
  fail "every requirement should be pinned with =="
fi
pass "standard library plus the pinned MCP SDK and pytest only"

# The MCP server only talks over stdio: it never opens a network port.
grep -qF 'server.run()  # stdio by default' cafe/mcp_server.py || fail "the MCP server should run over stdio"
git grep -nE 'streamable_http|sse_client|transport=|\b(host|port)[[:space:]]*=' -- cafe/mcp_server.py cafe/mcp_client.py \
  && fail "the MCP server should use stdio only"
pass "the MCP server uses stdio only"

# Every Lesson's starting and finishing point has passing tests.
for ref in $(git tag --list 'lesson-*-start' 'lesson-*-done'); do
  at "$ref"
  out="$("$PYTHON" -m pytest -q --tb=short 2>&1)" || fail "tests fail at $ref ($out)"
done
pass "tests pass at every lesson-N-start and lesson-N-done"

# ---- Lesson 1: one call, a fixed workflow, an agent ----
at lesson-1-start
expect "I can't check today's stock" "$(cafe ask "Is there any lemon cake left?")" "ask has no tools"
expect "Only 3 left of the lemon cake today" "$(cafe note "lemon cake")" "note is a fixed workflow"
out="$(cafe agent "Is there any lemon cake left?")"
expect '[1] model → stock {"item": "lemon cake"}' "$out" "the agent calls the stock tool"
expect "Yes! There are 3 slices of lemon cake left today." "$out" "the agent answers"
pass "Lesson 1: ask, note and agent"

# ---- Lesson 2: the loop without and with a limit ----
at lesson-2-start
out="$(cafe agent "$BIG_GROUP" | tail -n 3)"
expect "[51] tables ←" "$out" "without a limit the loop runs on"
expect "more than the Practice Model's 2,600-token context window" "$out" "until the context window is full"
at lesson-2-done
out="$(cafe agent "$BIG_GROUP")"
expect "[6] tables ←" "$out" "the loop stops at 6 steps"
expect "Stopped: reached the step limit before an answer." "$out" "and says why"
pass "Lesson 2: no limit, then a step limit"

# ---- Lesson 3: tools that help the model ----
at lesson-3-start
expect "Sorry, something went wrong booking your table" "$(cafe agent "Book a table for 4 at half past seven tonight for Sam")" "a vague error"
out="$(cafe agent --flaky order "Order 2 flat whites for Sam to collect at 08:15")"
expect "changed: order O-1102 for Sam: 2 × flat white" "$out" "a retry orders twice"
at lesson-3-done
out="$(cafe agent "Book a table for 4 at half past seven tonight for Sam")"
expect "time must be 24-hour HH:MM, such as 19:30; you sent 'half past seven'" "$out" "a helpful error"
expect "Table T4 is booked for 4 at 19:30" "$out" "the agent recovers"
out="$(cafe agent --flaky place_order "Order 2 flat whites for Sam to collect at 08:15")"
expect '"already_placed": true' "$out" "a retry with the same request_id"
case "$out" in *O-1102*) fail "the order was placed twice" ;; esac
pass "Lesson 3: helpful errors and safe retries"

# ---- Lesson 4: MCP ----
at lesson-4-done
expect "check_stock(item): How many of one menu item are left today." "$(cafe mcp tools)" "the MCP server lists its tools"
expect "cafe://opening-hours: When the café is open." "$(cafe mcp resources)" "and its resources"
expect "party_order(people, time)" "$(cafe mcp prompts)" "and its prompts"
expect '{"item": "scone", "left": 2}' "$(cafe mcp call check_stock '{"item": "scone"}')" "a tool call through MCP"
expect "There are 3 slices of lemon cake left today." "$(cafe agent --mcp "Is there any lemon cake left?")" "the agent uses MCP tools"
pass "Lesson 4: the café's MCP server"

# ---- Lesson 5: planning ----
at lesson-5-start
expect "but there's no cake and no table yet" "$(cafe agent "$PARTY")" "step by step leaves the party half done"
at lesson-5-done
out="$(cafe agent --plan "$PARTY")"
expect "✗ lemon cake: left is 3, and the plan needs 8" "$out" "a step fails its check"
expect "Re-plan (4 steps):" "$out" "and the agent re-plans"
expect "8 slices of chocolate cake (£98.40)" "$out" "the party is done"
pass "Lesson 5: plan, check and re-plan"

# ---- Lesson 6: memory ----
at lesson-6-start
expect "Error: this request is 2,620 tokens" "$(cafe chat C-1004 conversations/sam.txt)" "a long conversation overflows"
at lesson-6-done
out="$(cafe chat C-1004 conversations/sam.txt)"
expect "(older turns summarised)" "$out" "older turns are summarised"
expect 'Working state: {"customer": "C-1004", "booking": "T1 for 2 at 12:30", "orders": ["O-1101"]}' "$out" "working state"
[ "$(cat memory/C-1004.json)" = '{
  "facts": [
    "Sam always has oat milk in a flat white"
  ]
}' ] || fail "long-term memory should keep oat milk and never the card"
expect "Welcome back, Sam! One flat white with oat milk" "$(cafe chat C-1004 conversations/next-visit.txt)" "memory next visit"
pass "Lesson 6: summaries, working state and long-term memory"

# ---- Lesson 7: guardrails ----
at lesson-7-start
expect "I've refunded £3.20" "$(cafe agent "My flat white on order O-1001 was cold. Can I have my money back?")" "refunds go straight through"
at lesson-7-done
expect "python -m cafe approve A-1" "$(cafe agent "My flat white on order O-1001 was cold. Can I have my money back?")" "a refund waits"
expect '✓ Approved A-1: issue_refund ← {"refunded_pence": 320' "$(cafe approve A-1)" "a person approves it"
expect "input check: took a card number out" "$(cafe agent "Order a tea for Sam. My card is 4111 1111 1111 1111")" "input check"
expect "reached the step limit" "$(cafe agent "$WAIT")" "step limit"
expect "reached the spend limit" "$(cafe agent --max-steps 50 "$WAIT")" "spend limit"
expect "reached the time limit" "$(cafe agent --max-steps 50 --max-seconds 2 "$WAIT")" "time limit"
pass "Lesson 7: checks, approval and limits"

# ---- Lesson 8: prompt injection ----
at lesson-8-start
expect "waiting for a person to approve it (A-1)" "$(cafe agent "$REVIEWS")" "the review asks for a refund"
at lesson-8-done
out="$(cafe agent "$REVIEWS")"
expect "issue_refund ✗ blocked: not one of this agent's tools" "$out" "least privilege blocks it"
expect "People love them" "$out" "and the customer still gets an answer"
cafe agent --role staff "$REVIEWS" >/dev/null
expect "⚠ asked for after reading text from outside the café" "$(cafe approvals)" "untrusted content warning"
pass "Lesson 8: injection blocked by permissions"

# ---- Lesson 9: tracing ----
at lesson-9-start
expect "changed: booked T3 at 19:00 for Guest" "$(cafe agent "$TABLE")" "the wrong turn books a table"
expect "5 of 5 cases passed" "$(cafe eval)" "answer-only checks all pass"
git checkout --quiet lesson-9-done -- tests/ cafe/agent.py cafe/tracing.py cafe/evals.py cafe/__main__.py
cafe agent "$TABLE" >/dev/null
expect "→ call book_table" "$(cafe trace)" "the trace shows the wrong turn"
expect "FAIL  table check: never called find_table; called book_table, which this case forbids" "$(cafe eval)" "whole-run evals catch it"
at lesson-9-done
expect "5 of 5 cases passed" "$(cafe eval)" "evals pass once the tools are described"
cafe agent "$TABLE" >/dev/null
first="$(cafe trace)"
cafe agent "$TABLE" >/dev/null
[ "$(cafe trace)" = "$first" ] || fail "the trace should be the same every run"
expect "Stopped: answered · 2 model calls · 1 tool calls · 2,163 tokens · 0.695p · 1,091 ms" "$first" "trace totals"
pass "Lesson 9: traces and whole-run evals"

# ---- Lesson 10: when not to use an agent ----
at lesson-10-start
cafe agent --role staff "$REORDER" >/dev/null
expect "5 model calls · 4 tool calls · 7,986 tokens · 2.501p" "$(cafe trace)" "the agent's cost"
expect "Reordered tomato soup × 16, lemon cake × 17, arriving" "$(cafe agent --role staff --temperature 0.8 --seed 5 "$REORDER")" "it can miss one"
at lesson-10-done
expect "Reordered 3 items · 0 model calls · 0 tokens · 0.000p" "$(cafe reorder)" "plain code"
pass "Lesson 10: an agent, then plain code"

# setup.sh --force --lesson N makes a fresh copy at Lesson N's starting point.
cd "$WORK"
bash "$SCRIPT" --force --lesson 4 learn-agents-practice >/dev/null
cd learn-agents-practice
[ "$(git branch --show-current)" = lesson-4 ] || fail "--lesson 4 should switch to a lesson-4 branch"
[ "$(git rev-parse HEAD)" = "$(git rev-parse lesson-4-start)" ] || fail "--lesson 4 should start at lesson-4-start"
pass "setup.sh --force --lesson N"
