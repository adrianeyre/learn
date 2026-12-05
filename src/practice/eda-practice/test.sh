#!/usr/bin/env bash
# Tests src/practice/eda-practice/setup.sh: every exercise the Event-Driven Architecture Lessons rely on must work.
# Usage: bash src/practice/eda-practice/test.sh            (needs Python 3.12+ with the packages in requirements.txt;
#        bash src/practice/eda-practice/test.sh --kafka     set PYTHON to choose the interpreter)
# --kafka also runs Lesson 11's café on Kafka with Docker Compose. CI runs it on Linux, and without
# --kafka on macOS.
set -euo pipefail

KAFKA=0
[ "${1:-}" = "--kafka" ] && KAFKA=1
SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
WORK="$(mktemp -d)"
cleanup() {
  if [ "$KAFKA" = 1 ] && [ -d "$WORK/learn-eda-practice" ]; then
    (cd "$WORK/learn-eda-practice" && docker compose down --volumes --rmi local >/dev/null 2>&1 || true)
  fi
  rm -rf "$WORK"
}
trap cleanup EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree (no event store, dashboard or dead letters).
at() {
  git clean --quiet -fdx --exclude=.venv
  git switch --quiet --discard-changes --detach "$1"
}
cafe() { "$PYTHON" -m cafe "$@"; }
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=no "$@"; }

bash "$SCRIPT" >/dev/null
cd learn-eda-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10 11; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-11-done)" ] || fail "main should end at lesson-11-done"
pass "tags created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-02-09T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Every Lesson's starting and finishing point has passing tests.
for ref in $(git tag --list 'lesson-*'); do
  at "$ref"
  pytest_q >/dev/null || fail "tests fail at $ref"
done
pass "tests pass at every lesson-N-start and lesson-N-done tag"

# Lesson 1: with direct calls, loyalty being down fails the whole order; with events, only loyalty fails.
at lesson-1-start
out="$(cafe order latte --customer Ali --break loyalty || true)"
echo "$out" | grep -q "^Sorry: the order failed: loyalty is down$" || fail "lesson-1-start should fail the order ($out)"
grep -q "^from cafe.kitchen" cafe/till.py 2>/dev/null || grep -q "self.kitchen" cafe/till.py || fail "the till should call the kitchen"
at lesson-1-done
cafe order latte --customer Ali --break loyalty >"$WORK/out" || fail "lesson-1-done should not fail the order"
grep -q "^✗ loyalty failed on OrderPlaced: loyalty is down$" "$WORK/out" || fail "only loyalty should fail"
grep -q "^kitchen: making latte for order 1$" "$WORK/out" || fail "the kitchen should still make it"
! grep -q "kitchen\|loyalty\|stock" <(grep import cafe/till.py) || fail "the till should not import the other parts"
pass "a broken part fails the whole order before events, and only itself after"

# Lesson 2: commands have one handler; events any number.
at lesson-2-done
cafe messages | grep -q "^  OrderPlaced     → kitchen, screen, stock, loyalty$" || fail "messages should list OrderPlaced"
[ "$(cafe refund 1 || true)" = "Sorry: nobody handles RefundOrder" ] || fail "RefundOrder should have no handler"
pass "commands go to one handler, events to every subscriber"

# Lesson 3: a work queue shares drinks between baristas.
at lesson-3-done
cafe rush 6 | grep -q "Bea made 6. All done after 9 minutes." || fail "one barista should take 9 minutes"
cafe rush 6 --baristas 2 | grep -q "Bea made 3, Sam made 3. All done after 5 minutes." || fail "two baristas should take 5"
pass "publish/subscribe copies every event; a work queue gives each drink to one barista"

# Lesson 4: thin events need the till; events that carry the order don't.
at lesson-4-start
cafe order latte --break till | grep -q "^✗ kitchen failed on OrderPlaced: till is down" || fail "lesson-4-start kitchen should fail"
at lesson-4-done
cafe order latte --break till | grep -q "^kitchen: making latte for order 1$" || fail "lesson-4-done kitchen should work"
pass "event notification needs the till; event-carried state transfer doesn't"

# Lesson 5: both checkouts refund a sold-out order.
at lesson-5-done
for style in choreography orchestration; do
  out="$(cafe checkout latte croissant --style "$style" --sold-out croissant)"
  echo "$out" | grep -q "payments: refunded £5.80 for order 1" || fail "$style should refund ($out)"
  echo "$out" | grep -q "kitchen: making" && fail "$style should not make a cancelled order"
done
pass "choreography and orchestration both refund a sold-out checkout"

# Lesson 6: points are forgotten between runs, until they're worked out from the event store.
at lesson-6-start
cafe order latte --customer Ali >/dev/null
cafe order latte --customer Ali | grep -q "^loyalty: Ali has 6 points$" || fail "lesson-6-start should forget points"
at lesson-6-done
cafe order latte --customer Ali >/dev/null
cafe order latte --customer Ali | grep -q "^till: order 2 for Ali" || fail "lesson-6-done order ids should carry on"
[ "$(cafe points Ali)" = "Ali has 12 points" ] || fail "points should come from the store"
cafe goodwill Ali 10 "Latte was cold" >/dev/null
[ "$(cafe points Ali)" = "Ali has 22 points" ] || fail "goodwill should add points"
[ "$(wc -l <cafe-events.jsonl | tr -d ' ')" = 5 ] || fail "the store should have 5 events"
pass "the event store remembers, and a correction is a new event"

# Lesson 7: the dashboard is out of date until the projector runs.
at lesson-7-done
cafe order latte scone >/dev/null
cafe dashboard | grep -q "^Dashboard (no events yet)$" || fail "the dashboard should start empty"
cafe project | grep -q "^projector: applied 2 new events (evt-0001 to evt-0002)$" || fail "project should apply 2"
cafe order tea >/dev/null
cafe dashboard | grep -q "^  orders   1$" || fail "the dashboard should be stale"
cafe project >/dev/null
cafe dashboard | grep -q "^  orders   2$" || fail "the dashboard should catch up"
cafe rebuild | grep -q "^projector: applied 4 new events (evt-0001 to evt-0004)$" || fail "rebuild should replay all"
pass "the read model catches up when the projector runs"

# Lesson 8: duplicates and late events cause trouble, until consumers are idempotent.
at lesson-8-start
[ "$(cafe order latte --deliver twice | grep -c '^kitchen: making latte')" = 2 ] || fail "lesson-8-start should make it twice"
cafe reset >/dev/null
cafe order tea --deliver newest-first | tail -1 | grep -q "^screen: order 1 preparing$" || fail "the screen should go backwards"
git restore --source lesson-8-done -- tests/test_delivery.py
out="$(pytest_q tests/test_delivery.py || true)"
echo "$out" | grep -q "^2 failed" || fail "lesson-8-done's tests should fail at lesson-8-start ($out)"
at lesson-8-done
[ "$(cafe order latte --deliver twice | grep -c '^kitchen: making latte')" = 1 ] || fail "lesson-8-done should make it once"
cafe reset >/dev/null
cafe order tea --deliver newest-first | tail -1 | grep -q "already ready, so a late 'preparing' is ignored" || fail "the screen should ignore it"
pass "duplicates and late events are handled safely at lesson-8-done"

# Lesson 9: a breaking change can't read last week's events, until they're versioned and upcast.
at lesson-9-start~1
CAFE_STORE=data/last-week.jsonl CAFE_DASHBOARD=last-week.json cafe rebuild >/dev/null || fail "last week should rebuild before the change"
at lesson-9-start
out="$(CAFE_STORE=data/last-week.jsonl CAFE_DASHBOARD=last-week.json cafe rebuild 2>&1 || true)"
echo "$out" | grep -q "^ValueError: too many values to unpack (expected 2)" || fail "lesson-9-start should crash ($out)"
at lesson-9-done
CAFE_STORE=data/last-week.jsonl CAFE_DASHBOARD=last-week.json cafe rebuild >/dev/null || fail "lesson-9-done should rebuild"
CAFE_DASHBOARD=last-week.json cafe dashboard | grep -q "^  takings  £16.30$" || fail "last week's takings are wrong"
[ "$(git status --porcelain -- data)" = "" ] || fail "last week's events must never change"
pass "old events crash the new code at lesson-9-start, and are upcast at lesson-9-done"

# Lesson 10: a failed delivery is lost, until it's kept as a dead letter, traced and retried.
at lesson-10-start
cafe order latte --break kitchen | grep -q "^✗ kitchen failed on OrderPlaced: kitchen is down$" || fail "lesson-10-start kitchen should fail"
[ ! -e dead-letters.jsonl ] || fail "lesson-10-start has no dead letters"
at lesson-10-done
cafe order latte --break kitchen >/dev/null
cafe trace 1 | grep -q "✗ kitchen failed: kitchen is down (dead letter)" || fail "trace should show the dead letter"
cafe retry | grep -q "^retry: kitchen handled evt-0001 OrderPlaced$" || fail "retry should work"
cafe trace 1 | grep -q "└─ evt-0002 OrderReady" || fail "trace should show the OrderReady it caused"
[ "$(cafe dead-letters)" = "0 dead letters" ] || fail "no dead letters should be left"
pass "dead letters are kept, traced and retried at lesson-10-done"

# Lesson 11: moving to Kafka doesn't change any part of the café.
[ "$(git diff --name-only lesson-11-start lesson-11-done -- cafe/till.py cafe/kitchen.py cafe/screen.py cafe/stock.py cafe/loyalty.py)" = "" ] \
  || fail "lesson-11-done should not change the café's parts"
pass "the parts of the café are unchanged by the move to Kafka"
if [ "$KAFKA" = 1 ]; then
  at lesson-11-done
  docker compose up --detach --wait --build >/dev/null 2>&1 || fail "docker compose up failed"
  docker compose run --rm till order latte --customer Ali 2>/dev/null | grep -q "^till: order 1 for Ali" || fail "the till should place order 1"
  docker compose run --rm till order tea 2>/dev/null | grep -q "^till: order 2:" || fail "the till should place order 2"
  for _ in $(seq 30); do
    docker compose logs --no-log-prefix kitchen | grep -q "^kitchen: making tea for order 2$" && break
    sleep 1
  done
  docker compose logs --no-log-prefix kitchen | grep -q "^kitchen: making latte for order 1$" || fail "the kitchen should make order 1"
  docker compose logs --no-log-prefix loyalty | grep -q "^loyalty: +6 points for Ali$" || fail "loyalty should add points"
  docker compose logs --no-log-prefix screen | grep -q "^screen: order 2 ready to collect$" || fail "the screen should show order 2"
  pass "the café runs on Kafka with Docker Compose"
fi

# Running again refuses to overwrite, unless --force.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force "$WORK/again" >/dev/null || fail "--force should create the folder"
bash "$SCRIPT" --force "$WORK/again" >/dev/null || fail "--force should recreate the folder"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all EDA practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
