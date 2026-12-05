#!/usr/bin/env bash
# Tests src/practice/rag-practice/setup.sh: the repository, its tags and every behaviour the RAG Lessons rely on.
# Usage: bash src/practice/rag-practice/test.sh   (needs Python 3.12+ with pytest from requirements.txt; set PYTHON to
# choose the interpreter). CI runs it on Linux and macOS. If Node.js is there, it also replays every Terminal Lab with
# replay-labs.mjs and checks each output is exactly what the Lab shows (installing its one package, yaml, into a
# temporary folder when the site's node_modules aren't there, as in CI's practice jobs).
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$HERE/setup.sh"
ROOT="$(cd "$HERE/../../.." && pwd)"
PYTHON="${PYTHON:-python3}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
# Switching tags can change a file within the same second without changing its size, and Python would then use the
# old compiled copy; never write one. Tests always use the Practice Model, never a real one.
export PYTHONDONTWRITEBYTECODE=1
unset PRACTICE_MODEL_URL    PRACTICE_MODEL_NAME PRACTICE_MODEL_API_KEY LEARN_EMBED_MODEL
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree and no index.
at() {
  git checkout --quiet -- .
  git switch --quiet --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=line; }
cafe() { "$PYTHON" -m cafe "$@" 2>&1; }
# expect WHAT ACTUAL EXPECTED — the two outputs are identical.
expect() {
  [ "$2" = "$3" ] || fail "$1: expected
$3
but got
$2"
}
# contains WHAT TEXT LINE — TEXT has LINE as one whole line.
contains() {
  printf '%s\n' "$2" | grep -qxF -- "$3" || fail "$1: expected a line '$3' in
$2"
}

BROWNIE="Is the chocolate brownie safe for someone with a nut allergy?"
RIGHT="No. From 1 December the chocolate brownie is made with hazelnuts, so it isn't safe for anyone with a nut allergy."
WRONG="Yes, our chocolate brownie is nut-free, so it's safe for someone with a nut allergy."
REFUSAL="I don't know. Please ask a member of staff."

# ---- The repository ----------------------------------------------------------------------------------------------
bash "$SCRIPT" >/dev/null
bash "$SCRIPT" again >/dev/null
cd learn-rag-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should be lesson-10-done"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start "done"; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
  git merge-base --is-ancestor "lesson-$n-start" "lesson-$n-done" || fail "lesson-$n-done should come after lesson-$n-start"
done
[ "$(git log --format=%H main)" = "$(git -C ../again log --format=%H main)" ] || fail "two runs of setup.sh should make identical commits"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' lesson-10-done)" = \
  "Learn Practice <practice@learn.invalid> 2026-12-07T09:18" ] || fail "lesson-10-done has the wrong author or date"
pass "20 tags, in order, with identical commits on every run"

for n in 1 5 10; do
  bash "$SCRIPT" --force --lesson "$n" fresh >/dev/null
  [ "$(git -C fresh rev-parse HEAD)" = "$(git rev-parse "lesson-$n-start")" ] || fail "--lesson $n should start at lesson-$n-start"
  [ "$(git -C fresh branch --show-current)" = "lesson-$n" ] || fail "--lesson $n should be on a branch lesson-$n"
done
if bash "$SCRIPT" --force --lesson 11 fresh >/dev/null 2>&1; then fail "--lesson 11 should be refused"; fi
if bash "$SCRIPT" fresh >/dev/null 2>&1; then fail "an existing folder should need --force"; fi
pass "--force --lesson N gives a fresh copy at a Lesson's starting point"

# Standard library plus pinned pytest only, and no vector database.
[ "$(grep -v '^#' requirements.txt)" = "pytest==9.2.0
iniconfig==2.3.1
packaging==26.4
pluggy==1.7.0
Pygments==2.21.0" ] || fail "requirements.txt should pin pytest and its dependencies only"
for ref in $(git tag --list); do
  if git grep -hE '^[[:space:]]*(import|from) ' "$ref" -- 'cafe/*.py' 'practice_model/*.py' \
    | grep -vE '^[[:space:]]*(import|from) (argparse|dataclasses|hashlib|json|math|os|pathlib|re|sys|urllib\.request|cafe|practice_model)([ .]|$)'; then
    fail "the café should only import the standard library at $ref"
  fi
done
pass "standard library plus pinned pytest only"

# Every tag's own tests pass, except at lesson-2-start, where the naive fixed-size chunks break the brownie test on
# purpose (Lesson 2 fixes it).
for ref in $(git tag --list); do
  at "$ref"
  if [ "$ref" = lesson-2-start ]; then
    out="$(pytest_q 2>&1)" && fail "lesson-2-start's brownie test should fail"
    printf '%s\n' "$out" | grep -Eq '^FAILED tests/test_assistant\.py::test_the_assistant_answers_from_the_documents( - .*)?$' \
      || fail "lesson-2-start tests: expected a FAILED line for test_the_assistant_answers_from_the_documents in
$out"
    contains "lesson-2-start tests" "$out" "1 failed, 10 passed in $(printf '%s\n' "$out" | sed -n 's/.* passed in \(.*\)$/\1/p')"
  else
    out="$(pytest_q 2>&1)" || fail "tests fail at $ref ($out)"
  fi
done
pass "the tests pass at every tag (but one, on purpose, at lesson-2-start)"

# Every question a Terminal Lab asks has an authored Practice Model answer (ADR 0023).
LABS="$ROOT/src/content/labs/retrieval-augmented-generation"
if [ -d "$LABS" ]; then
  at main
  asked="$(grep -ohE 'python3? -m cafe ask "[^"]+"' "$LABS"/*.yaml | sed -E 's/.*ask "([^"]+)"/\1/' | sort -u)"
  while IFS= read -r question; do
    [ -n "$question" ] || continue
    "$PYTHON" -c 'import json, sys; from practice_model.chat import normalise
q = normalise(sys.argv[1])
sys.exit(0 if any(normalise(e["question"]) == q for e in json.load(open("practice_model/authored.json"))) else 1)' "$question" \
      || fail "the Labs ask \"$question\", which has no authored answer in practice_model/authored.json"
  done <<<"$asked"
  pass "every question the Labs ask has an authored answer ($(printf '%s\n' "$asked" | grep -c .))"
fi

# ---- What each Lesson relies on ----------------------------------------------------------------------------------
# Lesson 1: no retrieval gets the brownie wrong; the allergen sheet fixes it; every document won't fit.
at lesson-1-start
expect "lesson-1-start" "$(cafe ask "$BROWNIE")" "$WRONG"
expect "lesson-1-start with the sheet" "$(cafe ask "$BROWNIE" --context docs/allergens.md)" "$RIGHT"
expect "lesson-1-start with everything" "$(cafe ask "$BROWNIE" --context docs/*.md)" \
  "error: the prompt is 1,183 tokens, but practice-chat-1's context window is 1,024 tokens"
at lesson-1-done
expect "lesson-1-done" "$(cafe ask "$BROWNIE")" "$RIGHT"
pass "Lesson 1: wrong without retrieval, right with it, and too big with every document"

# Lesson 2: fixed 40-token chunks cut the brownie from its hazelnuts; heading chunks keep it whole.
at lesson-2-start
expect "lesson-2-start" "$(cafe ask "$BROWNIE")" "$WRONG"
at lesson-2-done
expect "lesson-2-done" "$(cafe ask "$BROWNIE")" "$RIGHT"
pass "Lesson 2: wrong with fixed-size chunks, right with heading chunks"

# Lesson 3: vector search finds the milk chunks that word search misses; the nearest chunk isn't always right.
at lesson-3-start
contains "lesson-3-start embed" "$(cafe embed "nut allergy")" "  nuts         0.71"
at lesson-3-done
cafe ingest >/dev/null
contains "lesson-3-done dairy" "$(cafe search "Can I have a latte without dairy?")" \
  "1   0.796  menu#coffee                         Coffee Espresso £2.40, americano £2.80, flat whit…"
contains "lesson-3-done orange cake" "$(cafe search "Is the gluten-free orange cake safe for a nut allergy?")" \
  "1   0.912  allergens#chocolate-brownie         Chocolate brownie Contains wheat (gluten), egg an…"
pass "Lesson 3: vector search by meaning, and the brownie nearest a question about the orange cake"

# Lesson 4: metadata, and the steps of both pipelines.
at lesson-4-done
contains "lesson-4-done ingest" "$(cafe ingest)" "Store   28 chunks in index.json"
contains "lesson-4-done show" "$(cafe show allergens#chocolate-brownie)" "updated:  2026-12-01"
contains "lesson-4-done steps" "$(cafe ask "$BROWNIE" --show-steps)" "$RIGHT"
pass "Lesson 4: ingest's four steps, chunk metadata and the query's steps"

# Lesson 5: no instructions invents a delivery service; a grounded prompt says it doesn't know.
at lesson-5-start
cafe ingest >/dev/null
contains "lesson-5-start" "$(cafe ask "Do you deliver?")" "Yes! We deliver within two miles of the café for £2.50. Just call us to order."
at lesson-5-done
cafe ingest >/dev/null
expect "lesson-5-done" "$(cafe ask "Do you deliver?")" "$REFUSAL"
pass "Lesson 5: an invented delivery service, then \"I don't know\""

# Lesson 6: citations checked in code; a made-up one withholds the answer.
at lesson-6-done
cafe ingest >/dev/null
contains "lesson-6-done brownie" "$(cafe ask "$BROWNIE")" "  allergens.md › Chocolate brownie (updated 2026-12-01)"
contains "lesson-6-done hummus" "$(cafe ask "Is the hummus wrap vegan?")" "  [allergens#hummus-wrap-2] isn't one of the chunks in the prompt"
pass "Lesson 6: cited, checked and sourced, and a made-up citation caught"

# Lesson 7: keyword search finds lupin; hybrid and re-ranking put the orange cake first.
at lesson-7-start
cafe ingest >/dev/null
contains "lesson-7-start keyword" "$(cafe search "Does anything contain lupin?" --mode keyword)" \
  "1   4.849  allergens#cheese-and-tomato-toastie Cheese and tomato toastie Contains wheat (gluten)…"
at lesson-7-done
cafe ingest >/dev/null
contains "lesson-7-done" "$(cafe search "Is the gluten-free orange cake safe for a nut allergy?")" \
  "1   1.583  allergens#gluten-free-orange-cake   Gluten-free orange cake Made without wheat, so it…"
pass "Lesson 7: BM25 finds lupin, and re-ranking puts the orange cake first"

# Lesson 8: retrieval metrics print the same every run, and heading chunks beat fixed ones.
at lesson-8-done
first="$(cafe evals retrieval)"
[ "$first" = "$(cafe evals retrieval)" ] || fail "retrieval metrics should print the same every run"
contains "lesson-8-done headings" "$first" "recall@3     1.00"
contains "lesson-8-done fixed" "$(cafe evals retrieval --chunking fixed --size 40)" "recall@3     0.67"
pass "Lesson 8: recall@3 1.00 with heading chunks, 0.67 with fixed ones, the same every run"

# Lesson 9: the judge is blind to negation; the regression set passes.
at lesson-9-start
cafe ingest >/dev/null
contains "lesson-9-start judge" "$(cafe evals judge --question "Does the hummus wrap contain sesame?" --answer "No. The hummus wrap contains no sesame.")" '  "faithful": true,'
at lesson-9-done
cafe ingest >/dev/null
contains "lesson-9-done answers" "$(cafe evals answers)" "8 of 8 passed"
pass "Lesson 9: the judge misses a negation, and 8 of 8 answers pass"

# Lesson 10: stale chunks and leaks at the start; only changes re-embedded, stale chunks gone and audiences kept.
at lesson-10-start
cafe ingest >/dev/null
cp updates/*.md docs/
cafe ingest >/dev/null
contains "lesson-10-start stale" "$(cafe ask "Do you still have the pumpkin spice latte?")" \
  "Yes. The pumpkin spice latte is £3.80, made with whole milk, pumpkin syrup and cinnamon. [menu#seasonal-specials]"
contains "lesson-10-start leak" "$(cafe ask "How much does the café pay for a brownie?")" \
  "The café pays Hearth & Hive £1.10 for each brownie. [suppliers#bakery]"
at lesson-10-done
cafe ingest >/dev/null
cp updates/*.md docs/
out="$(cafe ingest)"
contains "lesson-10-done ingest" "$out" "Embed   16 chunks with practice-embed-1; kept 11 unchanged"
contains "lesson-10-done ingest" "$out" "Remove  17 old chunks of changed or deleted documents"
expect "lesson-10-done stale" "$(cafe ask "Do you still have the pumpkin spice latte?")" "$REFUSAL"
expect "lesson-10-done customer" "$(cafe ask "How much does the café pay for a brownie?")" "$REFUSAL"
contains "lesson-10-done staff" "$(cafe ask "How much does the café pay for a brownie?" --as staff)" \
  "The café pays Hearth & Hive £1.10 for each brownie. [suppliers#bakery]"
contains "lesson-10-done model" "$(LEARN_EMBED_MODEL=practice-embed-2 cafe search "brownie")" \
  "error: index.json was embedded with practice-embed-1, but questions are embedded with practice-embed-2: run python -m cafe ingest --rebuild"
pass "Lesson 10: a stale chunk and a leak, then only changes re-embedded, stale chunks removed and audiences kept"

# ---- Every Terminal Lab, replayed --------------------------------------------------------------------------------
REPLAY="$HERE/replay-labs.mjs"
if command -v node >/dev/null 2>&1 && [ ! -d "$ROOT/node_modules/yaml" ] && command -v npm >/dev/null 2>&1; then
  mkdir -p "$WORK/replay" && cp "$REPLAY" "$WORK/replay/" && REPLAY="$WORK/replay/replay-labs.mjs"
  YAML="$(sed -n 's/.*"yaml": "\(.*\)".*/\1/p' "$ROOT/package.json")"
  (cd "$WORK/replay" && npm install --silent --no-audit --no-fund --no-save "yaml@$YAML" >/dev/null) || REPLAY=""
fi
if command -v node >/dev/null 2>&1 && [ -n "$REPLAY" ] && [ -f "$ROOT/src/content/courses/retrieval-augmented-generation.yaml" ]; then
  PYTHON_BIN="$(dirname "$(command -v "$PYTHON")")"
  export LEARN_ROOT="$ROOT" PYTHON_BIN
  node "$REPLAY" || fail "a Terminal Lab's output differs from what the repository prints"
  node "$REPLAY" --in-turn || fail "a Terminal Lab's output differs when the Lessons are taken one after another"
else
  echo "- skipped replaying the Terminal Labs (needs Node.js, and npm or the site's node_modules)"
fi

echo "All Retrieval-Augmented Generation practice repository checks passed."
