#!/usr/bin/env bash
# Tests src/practice/architecture-practice/setup.sh: every exercise the Software Architecture Styles Lessons rely on must work.
# Usage: bash src/practice/architecture-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt, and curl;
# set PYTHON to choose the interpreter). The café listens on ports 8000 to 8003, so they must be free.
# CI runs it on Linux and macOS.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
LINT_IMPORTS="$(dirname "$(command -v "$PYTHON")")/lint-imports"
[ -x "$LINT_IMPORTS" ] || LINT_IMPORTS="lint-imports"
WORK="$(mktemp -d)"
UP=""
cleanup() {
  stop
  rm -rf "$WORK"
}
trap cleanup EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  [ -f "$WORK/up.log" ] && sed 's/^/    up.log: /' "$WORK/up.log"
  exit 1
}
# stop — stop the café, if it's running, the way Ctrl+C would.
stop() {
  if [ -n "$UP" ]; then
    kill -TERM "$UP" 2>/dev/null || true
    wait "$UP" 2>/dev/null || true
    UP=""
  fi
}
# at REF — check out REF with a clean working tree.
at() {
  stop
  git switch --quiet --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=line "$@"; }
cafe() { "$PYTHON" -m cafe "$@"; }
lint() { "$LINT_IMPORTS" --no-logo --no-cache; }
# up [ARGS…] — start the café in the background with `python -m cafe up`, and wait until it answers on port 8000.
# A busy macOS CI runner can take many seconds to start each of the café's services, so allow 2 minutes, and show
# the café's output if it doesn't start.
up() {
  "$PYTHON" -m cafe up "$@" >"$WORK/up.log" 2>&1 &
  UP=$!
  for _ in $(seq 1200); do
    grep -q "Press Ctrl+C to stop" "$WORK/up.log" 2>/dev/null && return 0
    sleep 0.1
  done
  fail "the café didn't start ($*) within 2 minutes. It printed:
$(cat "$WORK/up.log" 2>/dev/null)"
}
get() { curl -s "http://127.0.0.1:8000$1"; }
send() { curl -s -X "$1" "http://127.0.0.1:8000$2" -H 'Content-Type: application/json' -d "$3"; }
logged() { grep -q -- "$1" "$WORK/up.log"; }

bash "$SCRIPT" >/dev/null
cd learn-architecture-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
done
for t in lesson-5-modules lesson-9-shadow; do
  git rev-parse --verify --quiet "$t" >/dev/null || fail "tag $t is missing"
done
for b in oat-milk forbidden-import rename-kind; do
  git rev-parse --verify --quiet "$b" >/dev/null || fail "branch $b is missing"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags and branches created"

first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-03-02T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Every Lesson's start and end has passing tests; from Lesson 5 on, the import contracts hold too.
for ref in $(git tag --list 'lesson-*'); do
  at "$ref"
  out="$(pytest_q 2>&1)" || fail "tests fail at $ref ($out)"
  if [ -f .importlinter ]; then
    out="$(lint 2>&1)" || fail "lint-imports fails at $ref ($out)"
  fi
done
pass "tests pass at every lesson tag, and lint-imports passes wherever there are contracts"
for ref in lesson-5-done lesson-6-start lesson-7-start lesson-8-start lesson-9-start lesson-10-start; do
  git cat-file -e "$ref:.importlinter" 2>/dev/null || fail "$ref should have import contracts"
done

# Lesson 1: one tangled file does everything, served on port 8000.
at lesson-1-start
[ "$(find cafe -name '*.py' | sort | tr '\n' ' ')" = "cafe/__init__.py cafe/__main__.py cafe/app.py " ] || fail "the tangled app should be one file"
up
get /menu | grep -q '"price": "£3.20"' || fail "lesson-1-start should serve the menu with £ prices"
send POST /orders '{"customer": "C42", "items": ["latte", "croissant"]}' | grep -q '"total": "£5.80", "stamps": 1' || fail "an order should add up"
logged "^cafe     POST /orders 201$" || fail "the café should log each request"
at lesson-1-done
grep -q "load-bearing walls" ARCHITECTURE.md || fail "lesson-1-done should list the load-bearing walls"
pass "the tangled app serves the café, and its parts are written down"

# Lesson 2: the menu cache trades a stale price for fewer database reads.
at lesson-2-done
out="$(cafe bench)"
echo "$out" | grep -q "database reads:    1000$" || fail "bench without a cache should read the database every time ($out)"
echo "$out" | grep -q "saw the new price: 10 of 10$" || fail "bench without a cache should see the new price ($out)"
out="$(cafe bench --cache-menu 60)"
echo "$out" | grep -q "database reads:    1$" || fail "bench with a cache should read the database once ($out)"
echo "$out" | grep -q "saw the new price: 0 of 10$" || fail "bench with a cache should not see the new price ($out)"
grep -q "Correctness" docs/quality-attributes.md || fail "the quality attributes should be ranked"
pass "the menu cache is faster on reads but shows a stale price"

# Lesson 3: four layers, calls only going down, and a feature that cuts across all of them.
at lesson-3-done
for layer in presentation application domain data; do [ -f "cafe/$layer/__init__.py" ] || fail "layer $layer is missing"; done
[ -z "$(git grep -n '^from cafe\|^import cafe' -- cafe/domain cafe/data)" ] || fail "the domain and data layers should import nothing from the café"
git grep -q "cafe.presentation\|cafe.application" -- cafe/domain cafe/data cafe/application/services.py && fail "a layer imports a layer above it"
stat="$(git diff --stat lesson-3-done oat-milk -- cafe)"
for layer in presentation application domain data; do echo "$stat" | grep -q "cafe/$layer/" || fail "oat-milk should change the $layer layer"; done
at oat-milk
pytest_q >/dev/null || fail "tests should pass on oat-milk"
pass "the layers only call downwards, and oat milk touches every one of them"

# Lesson 4: one process serves every route.
at lesson-4-done
out="$(cafe routes)"
[ "$(echo "$out" | head -n 1)" = "One process, cafe, serves every route:" ] || fail "routes should say one process serves everything ($out)"
echo "$out" | grep -q "POST /orders              ordering, loyalty, supplies" || fail "routes should list POST /orders ($out)"
up
get /health | grep -q '"status": "ok"' || fail "lesson-4-done should be healthy"
pass "one process serves every route"

# Lesson 5: modules with public interfaces, then contracts that catch a reach into another module's insides.
at lesson-5-modules
for m in ordering loyalty supplies; do [ -f "cafe/$m/__init__.py" ] || fail "module $m is missing"; done
[ ! -f .importlinter ] || fail "lesson-5-modules should have no contracts yet"
at lesson-5-done
out="$(lint)" || fail "lint-imports should pass at lesson-5-done ($out)"
echo "$out" | grep -q "Contracts: 3 kept, 0 broken." || fail "three contracts should be kept ($out)"
grep -q "lint-imports" .github/workflows/ci.yml || fail "CI should run lint-imports"
at forbidden-import
pytest_q >/dev/null || fail "tests should still pass on forbidden-import"
out="$(lint)" && fail "lint-imports should fail on forbidden-import"
echo "$out" | grep -q "cafe.ordering is not allowed to import cafe.loyalty.store:" || fail "lint-imports should name the forbidden import ($out)"
echo "$out" | grep -q "Contracts: 2 kept, 1 broken." || fail "one contract should be broken ($out)"
pass "the modules keep to their public interfaces, and lint-imports catches a forbidden import that the tests miss"

# Lesson 6: Loyalty runs in its own process, behind a router.
at lesson-6-done
up
for port in 8000 8001 8002; do curl -s "http://127.0.0.1:$port/health" | grep -q '"status": "ok"' || fail "nothing is answering on port $port"; done
curl -s http://127.0.0.1:8002/health | grep -q '"service": "loyalty"' || fail "port 8002 should be the loyalty service"
send POST /orders '{"customer": "C42", "items": ["latte"]}' | grep -q '"stamps": 1' || fail "an order should get its stamps from the loyalty service"
get /loyalty/C42 | grep -q '"stamps": 1' || fail "the router should reach the loyalty service"
logged "^loyalty  POST /loyalty/C42/stamps 200$" || fail "the cafe service should call the loyalty service"
logged "^router   GET /loyalty/C42 -> loyalty 200$" || fail "the router should send /loyalty/ to the loyalty service"
stop
cafe routes | grep -q "GET  /loyalty/{customer}  loyalty  port 8002" || fail "routes should show loyalty on port 8002"
pass "the café runs as separate processes, and Ordering calls Loyalty over HTTP"

# Lesson 7: with no timeout or fallback, a missing Loyalty fails every order; afterwards orders still go through.
at lesson-7-start
up --down loyalty
out="$(send POST /orders '{"customer": "C42", "items": ["latte"]}')"
[ "$out" = '{"error": "loyalty is unavailable"}' ] || fail "lesson-7-start: an order should fail when loyalty is down ($out)"
at lesson-7-done
up --down loyalty
out="$(send POST /orders '{"customer": "C42", "items": ["latte", "flat_white"]}')"
echo "$out" | grep -q '"stamps": "pending"' || fail "lesson-7-done: the order should be placed with stamps pending ($out)"
logged "^cafe     loyalty refused the connection; trying again in 0.2s$" || fail "the cafe service should retry"
logged "^cafe     loyalty refused the connection; giving up$" || fail "the cafe service should give up after its retries"
"$PYTHON" -m cafe serve loyalty --port 8002 >"$WORK/loyalty.log" 2>&1 &
LOYALTY=$!
for _ in $(seq 50); do curl -s -o /dev/null http://127.0.0.1:8002/health && break; sleep 0.1; done
out="$(cafe send-pending)"
kill -TERM "$LOYALTY" && wait "$LOYALTY" 2>/dev/null || true
[ "$out" = "Order 1: stamps sent. C42 has 2 stamps and 0 free drinks." ] || fail "send-pending should send the stamps ($out)"
stop
up --slow loyalty
out="$(send POST /orders '{"customer": "C42", "items": ["latte"]}')"
echo "$out" | grep -q '"stamps": "pending"' || fail "a slow loyalty service should time out ($out)"
logged "^cafe     loyalty timed out; trying again in 0.2s$" || fail "the cafe service should time out and retry"
sleep 3
get /loyalty/C42 | grep -q '"stamps": 1,' || fail "retries should never add the same order's stamps twice"
pass "a down or slow Loyalty no longer stops an order, and retries never double the stamps"

# Lesson 8: a shared database lets a change in Ordering break Loyalty; then Loyalty owns its data.
at lesson-8-start
git grep -q "FROM menu" -- cafe/loyalty || fail "lesson-8-start: Loyalty should read Ordering's menu table"
at rename-kind
out="$(lint)" || fail "lint-imports should still pass on rename-kind ($out)"
out="$(pytest_q 2>&1)" && fail "tests should fail on rename-kind"
echo "$out" | grep -q "no such column: kind" || fail "rename-kind should fail because Loyalty reads the kind column ($out)"
echo "$out" | grep -q "^FAILED tests/test_modules.py::test_loyalty_gives_a_stamp_per_drink" || fail "Loyalty's own test should fail on rename-kind ($out)"
at lesson-8-done
git grep -q "FROM menu" -- cafe/loyalty && fail "lesson-8-done: Loyalty should not read Ordering's tables"
up
logged "^  moved Loyalty's data to data/loyalty.db: 2 loyalty cards, 3 drinks$" || fail "Loyalty's data should move at start-up"
[ "$(cafe db)" = "$(printf 'data/cafe.db     menu, orders, pending_stamps, recipes, stock\ndata/loyalty.db  drinks, loyalty_cards, stamped_orders')" ] \
  || fail "each service should have its own tables ($(cafe db))"
send PUT /menu/tea '{"name": "Tea", "price": "1.80", "kind": "drink"}' >/dev/null
logged "^loyalty  POST /events 200$" || fail "a menu change should reach Loyalty as an event"
send POST /orders '{"customer": "C42", "items": ["tea"]}' | grep -q '"stamps": 1' || fail "a new drink should earn a stamp"
pass "Loyalty's tables move to its own database, and its copy of the menu is kept in step by events"

# Lesson 9: the strangler fig. Stock runs in shadow and agrees with Supplies, then takes over GET /stock.
at lesson-9-shadow
up
send POST /orders '{"customer": "C42", "items": ["latte", "croissant"]}' >/dev/null
out="$(cafe compare)" || fail "the old and new stock levels should match ($out)"
echo "$out" | grep -q "✓ The old and new stock levels match." || fail "compare should say they match ($out)"
get /stock >/dev/null
logged "^router   GET /stock -> cafe 200$" || fail "in shadow, GET /stock should still go to the cafe service"
at lesson-9-done
[ "$(git diff lesson-9-shadow lesson-9-done --stat -- cafe | tail -n 1)" = " 1 file changed, 1 insertion(+)" ] \
  || fail "taking over GET /stock should be a one-line change ($(git diff lesson-9-shadow lesson-9-done --stat -- cafe))"
up
send POST /orders '{"customer": "C42", "items": ["croissant"]}' >/dev/null
get /stock | grep -q '"croissants": 4' || fail "the new Stock service should count the order"
logged "^router   GET /stock -> stock 200$" || fail "GET /stock should go to the new Stock service"
logged "^router   POST /orders -> cafe 201$" || fail "everything else should stay with the cafe service"
pass "the new Stock service runs in shadow, then takes over one route while the rest stays put"

# Lesson 10: start a new ADR from the template; the finished Lesson has an ADR and two C4 diagrams.
at lesson-10-start
out="$(cafe adr new "Replace Supplies with a strangler fig")"
[ "$out" = "Created docs/adr/0002-replace-supplies-with-a-strangler-fig.md" ] || fail "adr new should create ADR 0002 ($out)"
head -n 1 docs/adr/0002-replace-supplies-with-a-strangler-fig.md | grep -q "^# 0002. Replace Supplies with a strangler fig$" \
  || fail "the new ADR should have its number and title"
at lesson-10-done
out="$(cafe adr list)"
echo "$out" | grep -q "^0002. Split Loyalty into its own service  *Accepted$" || fail "ADR 0002 should be accepted ($out)"
for section in Context Decision Consequences; do grep -q "^## $section$" docs/adr/0002-split-loyalty-into-its-own-service.md || fail "ADR 0002 needs $section"; done
for doc in docs/c4/1-system-context.md docs/c4/2-containers.md; do grep -q '```mermaid' "$doc" || fail "$doc should have a diagram"; done
pass "ADRs start from the template, and the café is drawn at two C4 levels"

echo "All architecture practice repository checks passed."
