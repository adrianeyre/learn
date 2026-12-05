#!/usr/bin/env bash
# Tests src/practice/llm-practice/setup.sh: the How LLMs Work Practice Repository, and the Practice Model in it.
# Usage: bash src/practice/llm-practice/test.sh   (needs Python 3.12+ with pytest, from requirements.txt; set PYTHON to
# choose the interpreter). CI runs it on Linux and macOS.
#
# It checks the tags, runs the tests at every tag, checks the outputs the Lessons rely on, and then checks every
# Terminal Lab in src/content/labs/how-llms-work/: every prompt a Lab sends to the assistant has an authored
# answer (never the fallback), and every `python -m cafe` command a Lab shows prints exactly what the Lab says.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$HERE/setup.sh"
LABS="$HERE/../../content/labs/how-llms-work"
PYTHON="${PYTHON:-python3}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
at() {
  git switch --quiet --detach "$1"
  git clean --quiet -fdx
}
cafe() { "$PYTHON" -m cafe "$@" 2>&1; }
same() {
  [ "$2" = "$3" ] || fail "$1: expected
$2
but got
$3"
}
lines() { printf '%s\n' "$@"; }

bash "$SCRIPT" >/dev/null
cd learn-llm-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
  git merge-base --is-ancestor "lesson-$n-start" "lesson-$n-done" || fail "lesson-$n-start should come before lesson-$n-done"
  [ "$(git rev-parse "lesson-$n-start")" != "$(git rev-parse "lesson-$n-done")" ] || fail "lesson-$n-done should add something"
done
for n in 2 3 4 5 6 7 8 9 10; do
  previous="$(git rev-parse "lesson-$((n - 1))-done")"
  start="$(git rev-parse "lesson-$n-start")"
  [ "$start" = "$previous" ] || [ "$(git rev-parse "$start^")" = "$previous" ] \
    || fail "lesson-$n-start should be lesson-$((n - 1))-done or the commit after it"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-01T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "tags created in order, with fixed authors and dates"

for ref in $(git tag --list 'lesson-*'); do
  at "$ref"
  "$PYTHON" -m pytest -q -p no:cacheprovider >/dev/null || fail "tests fail at $ref"
done
pass "tests pass at every tag"

# The Practice Model needs nothing but the standard library: only pytest (and what it needs) is pinned.
at main
same "requirements" "$(lines iniconfig==2.3.1 packaging==26.4 pluggy==1.7.0 Pygments==2.21.0 pytest==9.2.0)" "$(grep -v '^#' requirements.txt)"
if grep -rqE '^\s*(import|from) (tiktoken|numpy|openai|anthropic|requests|httpx)' practice_model cafe; then
  fail "the Practice Model and cafe must use only the standard library"
fi
pass "standard library only, with pytest pinned"

# Lesson 1: the assistant answers authored prompts, and is honest about the rest.
at lesson-1-start
same "ask" "A flat white is a double espresso with a little steamed milk, so it tastes stronger than a latte. It's £3.10, and we can make it with oat or soy milk." \
  "$(cafe ask "What's in a flat white?")"
cafe ask "Who won the football last night?" | grep -q "^I'm the Practice Model" || fail "an unknown prompt should get the fallback"
cafe ask --raw "What's in a flat white?" | grep -q '"object": "chat.completion"' || fail "ask --raw should print the API's JSON"
cafe info | grep -q "^Context window: *512 tokens$" || fail "info should show the context window"
[ ! -e IDEAS.md ] || fail "IDEAS.md arrives at lesson-1-done"
at lesson-1-done
[ -f IDEAS.md ] || fail "lesson-1-done should add IDEAS.md"
pass "lesson 1: authored answers, an honest fallback, --raw and the model card"

# Lesson 2: tokens.
at lesson-2-start
same "tokens" "$(lines "[Can][ I][ have][ an][ oat][ flat][ white][?]" "8 tokens, 29 characters, 7 words")" "$(cafe tokens "Can I have an oat flat white?")"
cafe tokens "café" | head -1 | grep -qF "[<C3>][<A9>]" || fail "é should be two byte tokens"
at lesson-2-done
out="$(cafe budget || true)"
echo "$out" | tail -1 | grep -q "^1 of 15 descriptions are over the budget of 8 tokens$" || fail "budget at lesson-2-done ($out)"
pass "lesson 2: tokens, bytes and the token budget"

# Lessons 3 and 4: next-token prediction and sampling.
at lesson-3-start
cafe next "Our most popular drink is the" | sed -n 2p | grep -q "^  \[ latte\] *50%" || fail "next: latte should be 50%"
same "greedy" "Our most popular drink is the latte." "$(cafe generate "Our most popular drink is the" --temperature 0)"
same "seeded" "$(cafe generate "Try our new" --temperature 1.5 --seed 3)" "$(cafe generate "Try our new" --temperature 1.5 --seed 3)"
at lesson-3-done
same "suggest" "Can I have a ... latte | flat | slice" "$(cafe suggest "Can I have a")"
at lesson-4-done
cafe generate "Can I have a" --task order-reading | head -1 | grep -q "^Task order-reading: temperature 0.0, top-p 1.0$" || fail "generate --task"
pass "lessons 3 and 4: next-token probabilities, greedy and seeded generation, suggestions and settings"

# Lesson 5: the conversation outgrows the window, and only some strategies keep the allergy.
at lesson-5-start
if cafe context >/dev/null; then fail "context with no strategy should be refused"; fi
cafe context --strategy trim | grep -q "nut allergy is no longer in the context window" || fail "trim should lose the allergy"
at lesson-5-done
for strategy in summarise retrieve; do
  cafe context --strategy "$strategy" | tail -1 | grep -q "^Reply: \"As you have a nut allergy" || fail "$strategy should keep the allergy"
done
pass "lesson 5: trimming loses the allergy; summarising and retrieving keep it"

# Lessons 6 and 7: embeddings, then training by counting.
at lesson-6-start
same "cosine" "Cosine similarity: 0.97" "$(cafe embed latte "flat white" | tail -1)"
at lesson-6-done
same "recommend" "With a latte, you might also like: flat white, cappuccino, mocha" "$(cafe recommend latte)"
at lesson-7-done
cafe train | grep -q "gingerbread" && fail "the corpus alone shouldn't know the gingerbread latte"
cafe train --with data/winter-menu.txt | grep -q "\[ gingerbread\]" || fail "training on the winter menu should teach gingerbread"
pass "lessons 6 and 7: cosine similarity, recommendations and training on new text"

# Lesson 8: hallucination, grounding and a check in code.
at lesson-8-start
cafe ask "Is the carrot cake nut-free?" | grep -q "^Yes! Our carrot cake is completely nut-free" || fail "the hallucination"
cafe ask --grounded "Is the carrot cake nut-free?" | grep -q "^No\. The carrot cake contains walnuts" || fail "grounded answer"
cafe ask --grounded --allow-unknown "Is the pistachio slice nut-free?" | grep -q "^I don't know" || fail "allow-unknown answer"
at lesson-8-done
if cafe ask --check "Is the carrot cake nut-free?" >/dev/null; then fail "--check should fail the hallucination"; fi
cafe ask --check --grounded "Is the carrot cake nut-free?" | tail -1 | grep -q "^Check passed" || fail "--check should pass the grounded answer"
pass "lesson 8: a hallucination, grounding, permission to not know, and a check in code"

# Lessons 9 and 10: cost, then prompting and retrieval.
at lesson-9-start
same "cost" "small-hosted      £0.00009     £0.04        £1.10          0.5s" "$(cafe cost --model small-hosted | tail -1)"
at lesson-10-start
cafe ask --docs data/specials.txt "What are today's specials?" | grep -q "^Today's specials are leek and potato soup" || fail "ask --docs"
at lesson-10-done
[ -f APPROACH.md ] && [ -f MODEL-CHOICE.md ] || fail "lesson-10-done should have APPROACH.md and MODEL-CHOICE.md"
pass "lessons 9 and 10: cost estimates, and retrieval with --docs"

# Every Terminal Lab: authored prompts, and `python -m cafe` output exactly as shown.
at main
if [ -d "$LABS" ]; then
  "$PYTHON" "$HERE/check_labs.py" "$LABS" || fail "a Terminal Lab doesn't match the Practice Model"
  pass "every Terminal Lab's prompts are authored, and its python -m cafe output is exact"
fi

# --lesson, re-runs, --force and custom folders.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force --lesson 5 >/dev/null || fail "--force --lesson 5 should work"
[ "$(git -C learn-llm-practice rev-parse HEAD)" = "$(git -C learn-llm-practice rev-parse lesson-5-start)" ] || fail "--lesson 5 should start at lesson-5-start"
if bash "$SCRIPT" --force --lesson 11 >/dev/null 2>&1; then fail "--lesson 11 should be refused"; fi
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "--lesson, re-runs, --force and custom folders work"

echo "✓ all How LLMs Work practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
