#!/usr/bin/env bash
# Tests src/practice/llmapp-practice/setup.sh: every exercise the Building with LLMs Lessons rely on must work, with
# the Practice Model's output exactly as the Terminal Labs show it.
# Usage: bash src/practice/llmapp-practice/test.sh   (needs Python 3.12+ with pytest from requirements.txt; set PYTHON
# to choose the interpreter). CI runs it on Linux and macOS. No network is used.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
unset LEARN_MODEL_URL PRACTICE_MODEL_FAULTS
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree (and no response cache).
at() {
  git switch --quiet --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=short "$@"; }
# cafe ARGS… — the assistant's output (standard output and error), without the Practice Model's pauses.
cafe() { PRACTICE_MODEL_DELAY=0 "$PYTHON" -m cafe "$@" 2>&1 || true; }
# slow ARGS… — the same, with the Practice Model's real pauses, for timings.
slow() { "$PYTHON" -m cafe "$@" 2>&1 || true; }
# passed N — the tests pass, and there are exactly N of them.
passed() {
  local out
  out="$(pytest_q)" || fail "tests fail at $(git describe --tags --exact-match 2>/dev/null || git rev-parse --short HEAD)"
  echo "$out" | grep -q "^$1 passed" || fail "expected $1 passing tests, got: $(echo "$out" | tail -n 1)"
}
# same "WANT" "GOT" WHAT — fail unless the output is exactly as expected.
same() { [ "$1" = "$2" ] || fail "$3: expected
$1
got
$2"; }

# ---- the repository ---------------------------------------------------------------------------------------------
bash "$SCRIPT" >/dev/null
cd learn-llmapp-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
done
for n in 2 5 6 7 8; do
  same "$(git rev-parse "lesson-$((n - 1))-done")" "$(git rev-parse "lesson-$n-start")" "lesson-$n-start should be lesson-$((n - 1))-done"
done
# Lessons 3, 4, 9 and 10 start one commit later: a teammate's change.
for n in 3 4 9 10; do
  same "$(git rev-parse "lesson-$((n - 1))-done")" "$(git rev-parse "lesson-$n-start^")" "lesson-$n-start should be one commit after lesson-$((n - 1))-done"
done
same "$(git rev-parse lesson-10-done)" "$(git rev-parse main)" "main should be lesson-10-done"
same 15 "$(git rev-list --count main)" "commits on main"
# The Terminal Labs quote these commit ids, so they must never change by accident.
ids=""
for n in 1 2 3 4 5 6 7 8 9 10; do ids="$ids $(git rev-parse --short "lesson-$n-start") $(git rev-parse --short "lesson-$n-done")"; done
same " 1decdc2 38279b4 38279b4 8663158 a32c337 37b3678 fa587b8 2dc7d55 2dc7d55 21b9e1f 21b9e1f 4f120c4 4f120c4 15e1813 15e1813 a6f0912 b1c770f de5ea32 455a9a4 fffa83f" \
  "$ids" "tag commit ids"
first="$(git rev-list --max-parents=0 main)"
same "Learn Practice <practice@learn.invalid> 2026-12-01T09:01" \
  "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" "first commit's author and date"
pass "tags created, with fixed commit ids, authors and dates"

# --lesson makes a fresh copy at a Lesson's start.
(cd "$WORK" && bash "$SCRIPT" --force --lesson 7 lesson7 >/dev/null && cd lesson7 \
  && [ "$(git branch --show-current)" = lesson-7 ] && [ "$(git rev-parse HEAD)" = "$(git rev-parse lesson-7-start)" ]) \
  || fail "--force --lesson 7 should give a lesson-7 branch at lesson-7-start"
pass "--force --lesson N starts at lesson-N-start"

# The Practice Model and its responses are the same at every tag: only the assistant changes.
for ref in $(git tag --list 'lesson-*'); do
  [ -z "$(git diff --stat lesson-1-start "$ref" -- practice_model model_responses)" ] || fail "the Practice Model changed at $ref"
  at "$ref"
  pytest_q >/dev/null || fail "tests fail at $ref"
done
pass "the tests pass at every tag, and the Practice Model never changes"

# Standard library only: nothing but pytest and its own dependencies, every version pinned.
same "iniconfig==2.3.1 packaging==26.4 pluggy==1.7.0 Pygments==2.21.0 pytest==9.2.0" \
  "$(grep -v '^#' requirements.txt | tr '\n' ' ' | sed 's/ $//')" "requirements.txt"
if git grep -n -E '^\s*(import|from) (openai|anthropic|requests|httpx|tiktoken)' -- '*.py'; then
  fail "only the standard library may be imported"
fi
pass "standard library only, with pytest pinned"

# ---- Lesson 1: Your First Model Call ----------------------------------------------------------------------------
at lesson-1-start
passed 15
same "$(printf '%s\n' "Latte              £3.20   allergens: milk" "Flat white         £3.30   allergens: milk")" \
  "$(cafe menu | head -n 2)" "the menu"
raw="$(PRACTICE_MODEL_DELAY=0 "$PYTHON" -m practice_model "What time do you open?")"
echo "$raw" | grep -q '"id": "pm-1a2d6df3f6"' || fail "the Practice Model's response id changed"
echo "$raw" | grep -q '"content": "It depends on the café! Many cafés open at about 7 or 8 in the morning. Which café do you mean?"' \
  || fail "the Practice Model's first answer changed"
echo "$raw" | grep -q '"total_tokens": 40' || fail "the first answer's usage changed"
short="$(PRACTICE_MODEL_DELAY=0 "$PYTHON" -m practice_model --max-tokens 5 "What time do you open?")"
echo "$short" | grep -q '"content": "It depends on the"' && echo "$short" | grep -q '"finish_reason": "length"' \
  || fail "--max-tokens 5 should stop with finish_reason length"
at lesson-1-done
passed 17
same "It depends on the café! Many cafés open at about 7 or 8 in the morning. Which café do you mean?" \
  "$(cafe ask "What time do you open?")" "Lesson 1's ask"
same "Flapjacks are usually made with butter, so most aren't vegan, but some cafés make a vegan one. It's best to check the label." \
  "$(cafe ask "Is the flapjack vegan?")" "Lesson 1's flapjack guess"
pass "Lesson 1: the first model call"

# ---- Lesson 2: Anatomy of a Prompt -------------------------------------------------------------------------------
at lesson-2-start
same "Yes! We have plain, sesame and cinnamon raisin bagels, toasted with butter or cream cheese." \
  "$(cafe ask "Do you sell bagels?")" "Lesson 2's invented bagels"
at lesson-2-done
passed 19
same "Yes, our flapjack is vegan. It does contain gluten, from the oats." "$(cafe ask "Is the flapjack vegan?")" "Lesson 2's flapjack"
same "Sorry, we don't sell bagels. A warm scone or a cheese toastie might hit the spot instead." \
  "$(cafe ask "Do you sell bagels?")" "Lesson 2's bagels"
cafe ask --show-prompt "Is the flapjack vegan?" | grep -q '^<question>$' || fail "--show-prompt should show the <question> delimiters"
pass "Lesson 2: a clear prompt with the café's information"

# ---- Lesson 3: System Prompts & Examples -------------------------------------------------------------------------
at lesson-3-start
same "This message is an order.   (not a known label)" "$(cafe classify "Two lattes and a scone, please")" "Lesson 3's zero-shot classify"
cafe ask "Write me a poem about Mondays" | grep -q "^Monday morning, grey and slow,$" || fail "Lesson 3 should start by writing the poem"
at lesson-3-done
passed 24
same "order menu-question complaint other" \
  "$(for m in "Two lattes and a scone, please" "Is the toastie gluten-free?" "My latte was cold" "Do you have Wi-Fi?"; do cafe classify "$m"; done | tr '\n' ' ' | sed 's/ $//')" \
  "Lesson 3's few-shot classify"
same "Sorry, I can only help with the Learn Café's menu, allergens, opening hours and orders. Can I help with any of those?" \
  "$(cafe ask "Write me a poem about Mondays")" "Lesson 3's polite refusal"
cafe ask --show-prompt "Is the flapjack vegan?" | grep -q '"role": "system"' || fail "--show-prompt should show the system message"
pass "Lesson 3: a system prompt and few-shot examples"

# ---- Lesson 4: Structured Output ---------------------------------------------------------------------------------
at lesson-4-start
cafe order "Two oat flat whites and a muffin, please" | grep -q "^error: JSONDecodeError: " || fail "Lesson 4 should start with a JSONDecodeError"
at lesson-4-done
passed 27
order="$(printf '%s\n' "2 x Flat white (oat milk)          £6.60" "1 x Blueberry muffin               £2.60" "Total                              £9.20")"
same "$order" "$(cafe order "Two oat flat whites and a muffin, please")" "Lesson 4's order"
same "error: KeyError: 'unicorn frappe'" "$(cafe order "A large unicorn frappe and two scones")" "Lesson 4's unknown item"
pass "Lesson 4: an order from a JSON Schema"

# ---- Lesson 5: Validating What Comes Back ------------------------------------------------------------------------
at lesson-5-done
passed 36
same "$order" "$(cafe order "Two oat flat whites and a muffin, please")" "Lesson 5's good order"
same "$(printf '%s\n' "2 x Scone                          £5.00" "Total                              £5.00" "Sorry, we don't sell: large unicorn frappe")" \
  "$(cafe order "A large unicorn frappe and two scones")" "Lesson 5's repaired order"
cafe order --verbose "A large unicorn frappe and two scones" | grep -q "^  problem: items\[0\].name: 'unicorn frappe' is not on the menu$" \
  || fail "Lesson 5's --verbose should show the problem"
same "Sorry, I couldn't take that order automatically. Please order at the counter." \
  "$(cafe order "Fifty lattes for the office, please")" "Lesson 5's fallback"
pass "Lesson 5: validation, one repair, then a fallback"

# ---- Lesson 6: Tool Calling --------------------------------------------------------------------------------------
at lesson-6-start
same "A flat white is £2.95." "$(cafe ask "How much is a flat white?")" "Lesson 6's guessed price"
at lesson-6-done
passed 41
same "$(printf '%s\n' "A flat white is £3.30." '  tool: menu_price({"item": "flat white"}) -> {"item": "Flat white", "price": "£3.30"}')" \
  "$(cafe ask --trace "How much is a flat white?")" "Lesson 6's tool call"
same "Two flat whites are £6.60 and a blueberry muffin is £2.60, so that's £9.20 altogether." \
  "$(cafe ask "How much are two flat whites and a muffin?")" "Lesson 6's two tool calls"
same "Sorry, we don't sell a unicorn frappe. Our hot chocolate is a lovely treat instead." \
  "$(cafe ask "How much is a unicorn frappe?")" "Lesson 6's tool error"
pass "Lesson 6: the menu_price tool"

# ---- Lesson 7: Streaming Responses -------------------------------------------------------------------------------
at lesson-7-done
passed 45
breakfast="What can I have for breakfast?"
# A macOS CI runner can be many times slower than a computer, so there the times may be late (never early); Linux
# checks them exactly.
timed() {
  if [ "$(uname -s)" = Darwin ]; then
    TIMED_WANT="$1" TIMED_GOT="$2" awk 'BEGIN {
      n = split(ENVIRON["TIMED_WANT"], w, / +/); if (split(ENVIRON["TIMED_GOT"], g, / +/) != n) exit 1
      for (i = 1; i <= n; i++) {
        if (w[i] ~ /^[0-9]+\.[0-9]s[],]?$/ && g[i] ~ /^[0-9]+\.[0-9]s[],]?$/) { if (g[i] + 0 < w[i] - 0.2) exit 1 }
        else if (w[i] != g[i]) exit 1
      }
    }' || fail "$3: expected (or later, on macOS)
$1
got
$2"
  else
    same "$@"
  fi
}
timed "[whole answer after 2.0s]" "$(slow ask --timing "$breakfast" | tail -n 1)" "Lesson 7's wait without streaming"
timed "[first words after 0.3s, whole answer after 2.0s]" "$(slow ask --stream --timing "$breakfast" | tail -n 1)" "Lesson 7's wait when streaming"
same "For breakfast we have warm scones [Stopped.]" "$(cafe ask --stream --stop-after 8 "$breakfast")" "Lesson 7's Stop"
same "For breakfast we have [The answer was cut off. Please ask again.]" \
  "$(PRACTICE_MODEL_FAULTS=cut cafe ask --stream "$breakfast")" "Lesson 7's cut-off stream"
pass "Lesson 7: streaming, stopping and a cut-off stream"

# ---- Lesson 8: Errors, Retries & Rate Limits ---------------------------------------------------------------------
open="What time do you open?"
hours="We open at 7:30am Monday to Friday, and at 9am on Saturday and Sunday."
at lesson-8-start
same "error: RateLimitError: rate limit reached" "$(PRACTICE_MODEL_FAULTS=429 cafe ask "$open")" "Lesson 8's unhandled 429"
at lesson-8-done
passed 54
same "$(printf '%s\n' "attempt 1 failed: 429 rate limit reached; waiting 1.0s" "$hours")" \
  "$(PRACTICE_MODEL_FAULTS=429 cafe ask "$open")" "Lesson 8's retry after a 429"
same "$(printf '%s\n' "attempt 1 failed: 500 the server had an error; waiting 0.3s" \
  "attempt 2 failed: 503 the model is overloaded; waiting 0.7s" "$hours")" \
  "$(PRACTICE_MODEL_FAULTS=500,503 cafe ask "$open")" "Lesson 8's backoff with jitter"
same "$(printf '%s\n' "attempt 1 failed: 500 the server had an error; waiting 0.3s" \
  "attempt 2 failed: 503 the model is overloaded; waiting 0.7s" "attempt 3 failed: 500 the server had an error; giving up" \
  "Sorry, Ask the Café can't answer right now. Please ask at the counter.")" \
  "$(PRACTICE_MODEL_FAULTS=500,503,500 cafe ask "$open")" "Lesson 8's fallback"
same "$(printf '%s\n' "attempt 1 failed: 401 invalid API key (not worth retrying)" \
  "Sorry, Ask the Café can't answer right now. Please ask at the counter.")" \
  "$(PRACTICE_MODEL_FAULTS=401 cafe ask "$open")" "Lesson 8's 401"
same "Sorry, I can't help with that. Please ask at the counter." "$(PRACTICE_MODEL_FAULTS=refusal cafe ask "$open")" "Lesson 8's refusal"
slow ask --timeout 1 "$breakfast" | grep -q "^attempt 1 failed: no answer within 1s; waiting 0.3s$" || fail "Lesson 8's timeout"
pass "Lesson 8: retries with backoff and jitter, a timeout and fallbacks"

# ---- Lesson 9: Tokens, Cost & Caching ----------------------------------------------------------------------------
chat_questions="$(printf '%s\n' "Is the flapjack vegan?" "How much is it?" "What time do you open on Saturday?" "And is it gluten-free?")"
at lesson-9-start
cafe ask --usage "Is the flapjack vegan?" | grep -q "^\[1 model call: [0-9]* prompt tokens (0 cached), 18 completion tokens\]$" \
  || fail "Lesson 9's --usage"
before="$(echo "$chat_questions" | PRACTICE_MODEL_DELAY=0 "$PYTHON" -m cafe chat --usage)"
echo "$before" | grep -q "^Our flapjack is £2.20.$" || fail "Lesson 9's chat should know what 'it' is"
same "576 128 192" "$(echo "$before" | sed -n 's/.*prompt tokens (\([0-9]*\) cached).*/\1/p' | tail -n 3 | tr '\n' ' ' | sed 's/ $//')" \
  "Lesson 9's cached tokens before the system prompt is kept first"
at lesson-9-done
passed 60
same "$(printf '%s\n' "'Is' | ' the' | ' flap' | 'jack' | ' vegan' | '?'" "6 tokens")" "$(cafe tokens "Is the flapjack vegan?")" "Lesson 9's tokens"
cafe cost | grep -q "^2,000 questions a day: £" || fail "Lesson 9's cost"
after="$(echo "$chat_questions" | PRACTICE_MODEL_DELAY=0 "$PYTHON" -m cafe chat --usage)"
same "896 448 448" "$(echo "$after" | sed -n 's/.*prompt tokens (\([0-9]*\) cached).*/\1/p' | tail -n 3 | tr '\n' ' ' | sed 's/ $//')" \
  "Lesson 9's cached tokens after the system prompt is kept first"
cafe ask --usage "$open" | grep -q "^\[1 model call: " || fail "Lesson 9's first ask should call the model"
same "$(printf '%s\n' "$hours" "[from the response cache: no model call, 0 tokens]")" "$(cafe ask --usage "$open")" "Lesson 9's response cache"
pass "Lesson 9: usage, cost, prompt caching, trimming and a response cache"

# ---- Lesson 10: Your First Evals ---------------------------------------------------------------------------------
at lesson-10-start
passed 60
[ ! -d evals ] || fail "lesson-10-start should have no evals"
at lesson-10-done
passed 62
cafe evals --prompt v1 | grep -q "^Score: 10/10 (100%)" || fail "the v1 order prompt should score 10/10"
cafe evals --prompt v2 | grep -q "^Score: 7/10 (70%)" || fail "the v2 order prompt should score 7/10"
PRACTICE_MODEL_DELAY=0 "$PYTHON" -m cafe evals --prompt v2 --min-score 1 >/dev/null && fail "--min-score 1 should fail v2"
PRACTICE_MODEL_DELAY=0 "$PYTHON" -m cafe evals --min-score 1 >/dev/null || fail "--min-score 1 should pass the default prompt"
pass "Lesson 10: evals before and after a prompt change"
